/**
 * Centralized REST endpoint builders for the customer service.
 * Keeps route paths consistent across all service modules.
 */
export const API_ENDPOINTS = {
  health: "/actuator/health",
  auth: {
    login: "/api/v1/auth/login",
    me: "/api/v1/auth/me",
  },
  customers: {
    register: "/api/v1/customers/register",
    byId: (customerId: string) => `/api/v1/customers/${customerId}`,
    addresses: (customerId: string) =>
      `/api/v1/customers/${customerId}/addresses`,
    addressById: (customerId: string, addressId: string) =>
      `/api/v1/customers/${customerId}/addresses/${addressId}`,
  },
  products: {
    base: "/api/v1/products",
    byId: (productId: string) => `/api/v1/products/${productId}`,
  },
} as const;
