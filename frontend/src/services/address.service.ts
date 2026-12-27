import { apiRequest } from "@/lib/api-client";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import { demoStore } from "@/lib/mock-store";
import type { DataMode } from "@/types/auth";
import type { Address, AddressRequest } from "@/types/customer";

function sanitizeAddressPayload(request: AddressRequest): AddressRequest {
  return {
    ...(request.addressType !== undefined
      ? { addressType: request.addressType }
      : {}),
    streetLine1: request.streetLine1.trim(),
    streetLine2: request.streetLine2?.trim() ?? "",
    city: request.city.trim(),
    state: request.state.trim(),
    postalCode: request.postalCode.trim(),
    country: request.country.trim(),
    ...(request.isDefault !== undefined
      ? { isDefault: request.isDefault }
      : {}),
  };
}

export const addressService = {
  async list(
    customerId: string,
    token: string,
    mode: DataMode,
  ): Promise<Address[]> {
    if (mode === "demo") {
      return demoStore.getAddresses(customerId);
    }
    return apiRequest<Address[]>(
      API_ENDPOINTS.customers.addresses(customerId),
      {
        method: "GET",
        token,
      },
    );
  },

  async create(
    customerId: string,
    request: AddressRequest,
    token: string,
    mode: DataMode,
  ): Promise<Address> {
    const payload = sanitizeAddressPayload(request);
    if (mode === "demo") {
      return demoStore.addAddress(customerId, payload);
    }
    return apiRequest<Address>(API_ENDPOINTS.customers.addresses(customerId), {
      method: "POST",
      token,
      body: payload,
    });
  },

  async update(
    customerId: string,
    addressId: string,
    request: AddressRequest,
    token: string,
    mode: DataMode,
  ): Promise<Address> {
    const payload = sanitizeAddressPayload(request);
    if (mode === "demo") {
      return demoStore.updateAddress(customerId, addressId, payload);
    }
    return apiRequest<Address>(
      API_ENDPOINTS.customers.addressById(customerId, addressId),
      {
        method: "PUT",
        token,
        body: payload,
      },
    );
  },

  async remove(
    customerId: string,
    addressId: string,
    token: string,
    mode: DataMode,
  ): Promise<void> {
    if (mode === "demo") {
      return demoStore.deleteAddress(customerId, addressId);
    }
    await apiRequest<null>(
      API_ENDPOINTS.customers.addressById(customerId, addressId),
      {
        method: "DELETE",
        token,
      },
    );
  },
};
