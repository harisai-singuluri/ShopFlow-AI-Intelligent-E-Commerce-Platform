"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { addressService } from "@/services/address.service";
import { ApiError } from "@/types/api";
import type { Address, AddressRequest } from "@/types/customer";

export function useAddresses() {
  const { session, customer, setCustomerAddresses, logout } = useAuth();
  const [addresses, setAddresses] = useState<Address[]>(customer?.addresses ?? []);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const syncAddresses = useCallback(
    (nextAddresses: Address[]) => {
      setAddresses(nextAddresses);
      setCustomerAddresses(nextAddresses);
    },
    [setCustomerAddresses],
  );

  const fetchAddresses = useCallback(async () => {
    if (!session) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const data = await addressService.list(
        session.customerId,
        session.accessToken,
        session.mode,
      );
      syncAddresses(data);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        logout();
        return;
      }
      setError(
        err instanceof Error ? err.message : "Failed to load saved addresses.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [session, logout, syncAddresses]);

  useEffect(() => {
    void fetchAddresses();
  }, [fetchAddresses]);

  const createAddress = useCallback(
    async (request: AddressRequest): Promise<Address> => {
      if (!session) throw new Error("Not authenticated");
      const created = await addressService.create(
        session.customerId,
        request,
        session.accessToken,
        session.mode,
      );
      // Refetch so any previously default address demoted server-side stays in sync.
      const refreshed = await addressService.list(
        session.customerId,
        session.accessToken,
        session.mode,
      );
      syncAddresses(refreshed);
      return created;
    },
    [session, syncAddresses],
  );

  const updateAddress = useCallback(
    async (addressId: string, request: AddressRequest): Promise<Address> => {
      if (!session) throw new Error("Not authenticated");
      const updated = await addressService.update(
        session.customerId,
        addressId,
        request,
        session.accessToken,
        session.mode,
      );
      const refreshed = await addressService.list(
        session.customerId,
        session.accessToken,
        session.mode,
      );
      syncAddresses(refreshed);
      return updated;
    },
    [session, syncAddresses],
  );

  const deleteAddress = useCallback(
    async (addressId: string): Promise<void> => {
      if (!session) throw new Error("Not authenticated");
      await addressService.remove(
        session.customerId,
        addressId,
        session.accessToken,
        session.mode,
      );
      setAddresses((prev) => {
        const next = prev.filter((addr) => addr.id !== addressId);
        setCustomerAddresses(next);
        return next;
      });
    },
    [session, setCustomerAddresses],
  );

  const setAsDefault = useCallback(
    async (address: Address): Promise<Address> => {
      return updateAddress(address.id, {
        addressType: address.addressType,
        streetLine1: address.streetLine1,
        streetLine2: address.streetLine2 ?? "",
        city: address.city,
        state: address.state,
        postalCode: address.postalCode,
        country: address.country,
        isDefault: true,
      });
    },
    [updateAddress],
  );

  return {
    addresses,
    isLoading,
    error,
    refresh: fetchAddresses,
    createAddress,
    updateAddress,
    deleteAddress,
    setAsDefault,
  };
}
