import { apiRequest } from "@/lib/api-client";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import { demoStore } from "@/lib/mock-store";
import type { DataMode } from "@/types/auth";
import type { Customer, CustomerUpdateRequest } from "@/types/customer";

export const customerService = {
  async getById(
    customerId: string,
    token: string,
    mode: DataMode,
  ): Promise<Customer> {
    if (mode === "demo") {
      return demoStore.getCustomer(customerId);
    }
    return apiRequest<Customer>(API_ENDPOINTS.customers.byId(customerId), {
      method: "GET",
      token,
    });
  },

  async update(
    customerId: string,
    request: CustomerUpdateRequest,
    token: string,
    mode: DataMode,
  ): Promise<Customer> {
    const payload: CustomerUpdateRequest = {
      firstName: request.firstName.trim(),
      lastName: request.lastName.trim(),
      phoneNumber: request.phoneNumber?.trim() ?? "",
    };

    if (mode === "demo") {
      return demoStore.updateCustomer(customerId, payload);
    }
    return apiRequest<Customer>(API_ENDPOINTS.customers.byId(customerId), {
      method: "PUT",
      token,
      body: payload,
    });
  },
};
