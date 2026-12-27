import type {
  AddressRequest,
  CustomerRegistrationRequest,
  CustomerUpdateRequest,
} from "@/types/customer";
import type { CustomerLoginRequest } from "@/types/auth";
import type { ProductRequest } from "@/types/product";

export type FieldErrors<T extends string = string> = Partial<Record<T, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/**
 * Exact regex from `CustomerRegistrationRequest` and `CustomerUpdateRequest`.
 */
const PHONE_PATTERN = /^$|^[+0-9\-\s()]{7,20}$/;

export function validateLoginForm(
  values: CustomerLoginRequest,
): FieldErrors<"email" | "password"> {
  const errors: FieldErrors<"email" | "password"> = {};
  const email = values.email.trim();

  if (!email) {
    errors.email = "Email is required";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Email must be valid";
  } else if (email.length > 255) {
    errors.email = "Email must not exceed 255 characters";
  }

  if (!values.password) {
    errors.password = "Password is required";
  } else if (values.password.length > 128) {
    errors.password = "Password must not exceed 128 characters";
  }

  return errors;
}

export function validateRegistrationForm(
  values: CustomerRegistrationRequest,
): FieldErrors<"email" | "password" | "firstName" | "lastName" | "phoneNumber"> {
  const errors: FieldErrors<
    "email" | "password" | "firstName" | "lastName" | "phoneNumber"
  > = {};
  const email = values.email.trim();
  const firstName = values.firstName.trim();
  const lastName = values.lastName.trim();
  const phone = values.phoneNumber?.trim() ?? "";

  if (!email) {
    errors.email = "Email is required";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Email must be a valid email address";
  } else if (email.length > 255) {
    errors.email = "Email must not exceed 255 characters";
  }

  if (!values.password) {
    errors.password = "Password is required";
  } else if (values.password.length < 8 || values.password.length > 128) {
    errors.password = "Password must be between 8 and 128 characters";
  }

  if (!firstName) {
    errors.firstName = "First name is required";
  } else if (firstName.length > 100) {
    errors.firstName = "First name must not exceed 100 characters";
  }

  if (!lastName) {
    errors.lastName = "Last name is required";
  } else if (lastName.length > 100) {
    errors.lastName = "Last name must not exceed 100 characters";
  }

  if (phone && !PHONE_PATTERN.test(phone)) {
    errors.phoneNumber = "Phone number format is invalid";
  }

  return errors;
}

export function validateProfileUpdateForm(
  values: CustomerUpdateRequest,
): FieldErrors<"firstName" | "lastName" | "phoneNumber"> {
  const errors: FieldErrors<"firstName" | "lastName" | "phoneNumber"> = {};
  const firstName = values.firstName.trim();
  const lastName = values.lastName.trim();
  const phone = values.phoneNumber?.trim() ?? "";

  if (!firstName) {
    errors.firstName = "First name is required";
  } else if (firstName.length > 100) {
    errors.firstName = "First name must not exceed 100 characters";
  }

  if (!lastName) {
    errors.lastName = "Last name is required";
  } else if (lastName.length > 100) {
    errors.lastName = "Last name must not exceed 100 characters";
  }

  if (phone && !PHONE_PATTERN.test(phone)) {
    errors.phoneNumber = "Phone number format is invalid";
  }

  return errors;
}

export function validateAddressForm(
  values: AddressRequest,
): FieldErrors<
  "streetLine1" | "streetLine2" | "city" | "state" | "postalCode" | "country"
> {
  const errors: FieldErrors<
    "streetLine1" | "streetLine2" | "city" | "state" | "postalCode" | "country"
  > = {};

  if (!values.streetLine1.trim()) {
    errors.streetLine1 = "Street line 1 is required";
  } else if (values.streetLine1.trim().length > 255) {
    errors.streetLine1 = "Street line 1 must not exceed 255 characters";
  }

  if (values.streetLine2 && values.streetLine2.trim().length > 255) {
    errors.streetLine2 = "Street line 2 must not exceed 255 characters";
  }

  if (!values.city.trim()) {
    errors.city = "City is required";
  } else if (values.city.trim().length > 100) {
    errors.city = "City must not exceed 100 characters";
  }

  if (!values.state.trim()) {
    errors.state = "State is required";
  } else if (values.state.trim().length > 100) {
    errors.state = "State must not exceed 100 characters";
  }

  if (!values.postalCode.trim()) {
    errors.postalCode = "Postal code is required";
  } else if (values.postalCode.trim().length > 20) {
    errors.postalCode = "Postal code must not exceed 20 characters";
  }

  if (!values.country.trim()) {
    errors.country = "Country is required";
  } else if (values.country.trim().length > 100) {
    errors.country = "Country must not exceed 100 characters";
  }

  return errors;
}

export interface PasswordStrength {
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
  colorClass: string;
}

export function evaluatePasswordStrength(password: string): PasswordStrength {
  if (!password) {
    return { score: 0, label: "", colorClass: "bg-slate-200" };
  }
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password) && /[^A-Za-z0-9]/.test(password)) score += 1;

  const map: Record<number, PasswordStrength> = {
    1: { score: 1, label: "Weak", colorClass: "bg-rose-500" },
    2: { score: 2, label: "Fair", colorClass: "bg-amber-500" },
    3: { score: 3, label: "Good", colorClass: "bg-indigo-500" },
    4: { score: 4, label: "Strong", colorClass: "bg-emerald-500" },
  };
  return map[Math.max(1, score)] ?? { score: 1, label: "Weak", colorClass: "bg-rose-500" };
}

export type ProductFormField =
  | "sku"
  | "name"
  | "description"
  | "price"
  | "availableQuantity";

export function validateProductForm(
  values: Omit<ProductRequest, "price" | "availableQuantity"> & {
    price: string | number;
    availableQuantity: string | number;
  },
): FieldErrors<ProductFormField> {
  const errors: FieldErrors<ProductFormField> = {};
  const sku = values.sku.trim();
  const name = values.name.trim();
  const description = values.description ?? "";

  if (!sku) {
    errors.sku = "SKU is required";
  } else if (sku.length > 64) {
    errors.sku = "SKU must not exceed 64 characters";
  }

  if (!name) {
    errors.name = "Product name is required";
  } else if (name.length > 255) {
    errors.name = "Product name must not exceed 255 characters";
  }

  if (description.length > 4000) {
    errors.description = "Description must not exceed 4000 characters";
  }

  const rawPrice = String(values.price).trim();
  const priceNumber = Number(rawPrice);
  if (rawPrice === "" || Number.isNaN(priceNumber)) {
    errors.price = "Price is required";
  } else if (priceNumber < 0) {
    errors.price = "Price must be zero or greater";
  } else if (!/^\d{1,10}(\.\d{1,2})?$/.test(rawPrice)) {
    errors.price = "Up to 10 digits and 2 decimal places";
  }

  const rawQty = String(values.availableQuantity).trim();
  const qtyNumber = Number(rawQty);
  if (rawQty === "" || Number.isNaN(qtyNumber) || !Number.isInteger(qtyNumber)) {
    errors.availableQuantity = "Enter a whole number";
  } else if (qtyNumber < 0) {
    errors.availableQuantity = "Quantity must be zero or greater";
  }

  return errors;
}
