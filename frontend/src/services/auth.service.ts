import { apiRequest } from "@/lib/api-client";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import { demoStore } from "@/lib/mock-store";
import type {
  AuthenticatedUser,
  CustomerLoginRequest,
  CustomerLoginResponse,
  DataMode,
} from "@/types/auth";
import type { Customer, CustomerRegistrationRequest } from "@/types/customer";

export const authService = {
  async login(
    request: CustomerLoginRequest,
    mode: DataMode = "live",
  ): Promise<CustomerLoginResponse> {
    if (mode === "demo") {
      return demoStore.login(request.email, request.password);
    }
    return apiRequest<CustomerLoginResponse>(API_ENDPOINTS.auth.login, {
      method: "POST",
      body: {
        email: request.email.trim(),
        password: request.password,
      },
    });
  },

  async loginDemo(): Promise<CustomerLoginResponse> {
    return demoStore.loginDemoAccount();
  },

  async me(token: string, mode: DataMode = "live"): Promise<AuthenticatedUser> {
    if (mode === "demo") {
      return demoStore.getCurrentUser();
    }
    return apiRequest<AuthenticatedUser>(API_ENDPOINTS.auth.me, {
      method: "GET",
      token,
    });
  },

  async register(
    request: CustomerRegistrationRequest,
    mode: DataMode = "live",
  ): Promise<Customer> {
    const payload: CustomerRegistrationRequest = {
      email: request.email.trim(),
      password: request.password,
      firstName: request.firstName.trim(),
      lastName: request.lastName.trim(),
      phoneNumber: request.phoneNumber?.trim() || undefined,
    };

    if (mode === "demo") {
      return demoStore.register(payload);
    }

    return apiRequest<Customer>(API_ENDPOINTS.customers.register, {
      method: "POST",
      body: payload,
    });
  },
};
