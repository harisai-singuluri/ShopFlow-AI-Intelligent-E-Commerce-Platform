"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { addressService } from "@/services/address.service";
import { ApiError } from "@/types/api";
import type { Address, AddressRequest } from "@/types/customer";

/**
 * Encapsulates CRUD operations and state synchronization for the authenticated
 * customer's saved addresses (`GET/POST/PUT/DELETE /api/v1/customers/{id}/addresses`).
 */
export function useAddresses() {
  const { session, customer, setCustomer, logout } = useAuth();
  const [addresses, setAddresses] = useState<Address[]>(customer?.addresses ?? []);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const syncIntoCustomer = useCallback(
    (nextAddresses: Address[]) => {
      setAddresses(nextAddresses);
      if (customer) {
        setCustomer({ ...customer, addresses: nextAddresses });
      }
    },
    [customer, setCustomer],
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
      setAddresses(data);
      setCustomer(
        customer ? { ...customer, addresses: data } : null,
      );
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
    // Intentionally omit `customer` to avoid refetch loops when syncing addresses.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, logout, setCustomer]);

  useEffect(() => {
    void fetchAddresses();
  }, [fetchAddresses]);

  const createAddress = useCallback(
    async (request: AddressRequest): Promise<Address> => {
      if (!session) {
        throw new Error("Not authenticated");
      }
      const created = await addressService.create(
        session.customerId,
        request,
        session.accessToken,
        session.mode,
      );
      // Refetch so any previous default demoted by the backend stays accurate.
      const refreshed = await addressService.list(
        session.customerId,
        session.accessToken,
        session.mode,
      );
      syncIntoCustomer(refreshed);
      return created;
    },
    [session, syncIntoCustomer],
  );

  const updateAddress = useCallback(
    async (addressId: string, request: AddressRequest): Promise<Address> => {
      if (!session) {
        throw new Error("Not authenticated");
      }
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
      syncIntoCustomer(refreshed);
      return updated;
    },
    [session, syncIntoCustomer],
  );

  const deleteAddress = useCallback(
    async (addressId: string): Promise<void> => {
      if (!session) {
        throw new Error("Not authenticated");
      }
      await addressService.remove(
        session.customerId,
        addressId,
        session.accessToken,
        session.mode,
      );
      const next = addresses.filter((addr) => addr.id !== addressId);
      syncIntoCustomer(next);
    },
    [session, addresses, syncIntoCustomer],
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
