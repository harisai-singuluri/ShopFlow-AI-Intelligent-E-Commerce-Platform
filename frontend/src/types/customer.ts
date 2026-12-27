export type AccountStatus = "ACTIVE" | "INACTIVE" | "SUSPENDED";

export type Role = "ROLE_CUSTOMER" | "ROLE_ADMIN";

export type AddressType = "SHIPPING" | "BILLING";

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

export interface CustomerRegistrationRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
}

export interface CustomerUpdateRequest {
  firstName: string;
  lastName: string;
  phoneNumber?: string;
}

// On PUT, omitting/blanking streetLine2 clears it; omitted addressType or isDefault preserves existing values.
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
