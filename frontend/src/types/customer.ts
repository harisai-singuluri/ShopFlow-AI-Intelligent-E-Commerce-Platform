/**
 * Mirrors `com.shopflow.customer.model.AccountStatus`.
 */
export type AccountStatus = "ACTIVE" | "INACTIVE" | "SUSPENDED";

/**
 * Mirrors `com.shopflow.customer.model.Role`.
 */
export type Role = "ROLE_CUSTOMER" | "ROLE_ADMIN";

/**
 * Mirrors `com.shopflow.customer.model.AddressType`.
 */
export type AddressType = "SHIPPING" | "BILLING";

/**
 * Mirrors `com.shopflow.customer.dto.AddressResponse`.
 */
export interface Address {
  id: string;
  addressType: AddressType;
  streetLine1: string;
  streetLine2: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * Mirrors `com.shopflow.customer.dto.CustomerResponse`.
 */
export interface Customer {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber: string | null;
  status: AccountStatus;
  role: Role;
  addresses: Address[];
  createdAt: string;
  updatedAt: string;
}

/**
 * Mirrors `com.shopflow.customer.dto.CustomerRegistrationRequest`.
 */
export interface CustomerRegistrationRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
}

/**
 * Mirrors `com.shopflow.customer.dto.CustomerUpdateRequest`.
 */
export interface CustomerUpdateRequest {
  firstName: string;
  lastName: string;
  phoneNumber?: string;
}

/**
 * Mirrors `com.shopflow.customer.dto.AddressRequest`.
 * Note: On PUT, `streetLine1`, `city`, `state`, `postalCode`, and `country` are required.
 * Omitting or sending blank `streetLine2` clears it on the backend.
 * Omitting `addressType` or `isDefault` preserves their existing values on update.
 */
export interface AddressRequest {
  addressType?: AddressType;
  streetLine1: string;
  streetLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault?: boolean;
}
