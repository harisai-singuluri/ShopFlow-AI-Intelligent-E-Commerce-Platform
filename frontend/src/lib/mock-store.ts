import { APP_CONFIG } from "@/lib/config";
import { ApiError } from "@/types/api";
import type {
  Address,
  AddressRequest,
  Customer,
  CustomerRegistrationRequest,
  CustomerUpdateRequest,
} from "@/types/customer";
import type { CustomerLoginResponse } from "@/types/auth";

/**
 * Isolated localStorage-backed Demo Preview store.
 *
 * IMPORTANT: This is ONLY invoked when the user explicitly opts into
 * "Demo Preview Mode" (never silently as a fallback for a failing live API).
 * It faithfully reproduces the backend's exact invariants, including:
 * - Case-insensitive email uniqueness (`uq_customers_email_lower`)
 * - Single default address per customer (`uq_addresses_single_default_per_customer`)
 * - PUT address update semantics (blank streetLine2 clears; null type/default preserved)
 * - 15-minute JWT-shaped display token (clearly marked `demo` issuer)
 */

interface DemoRecord {
  customer: Customer;
  password: string;
}

const DEMO_CUSTOMER_ID = "7f3c9d12-4a8b-4e61-9c2d-8841a0b5e210";
const DEMO_EMAIL = "priya.nair@shopflow.demo";
const DEMO_PASSWORD = "DemoUser@2026";
const DEMO_TTL_SECONDS = 900;

export const DEMO_CREDENTIALS = {
  email: DEMO_EMAIL,
  password: DEMO_PASSWORD,
} as const;

function createSeedDb(): DemoRecord[] {
  const now = new Date();
  const daysAgo = (days: number) =>
    new Date(now.getTime() - days * 86_400_000).toISOString();

  const seedCustomer: Customer = {
    id: DEMO_CUSTOMER_ID,
    email: DEMO_EMAIL,
    firstName: "Priya",
    lastName: "Nair",
    phoneNumber: "+91-9845012345",
    status: "ACTIVE",
    role: "ROLE_CUSTOMER",
    createdAt: daysAgo(42),
    updatedAt: daysAgo(2),
    addresses: [
      {
        id: "a1f92c10-6b4e-4d1a-8c3e-100000000001",
        addressType: "SHIPPING",
        streetLine1: "100 Feet Road, Indiranagar",
        streetLine2: "Apartment 4B, Horizon Residency",
        city: "Bengaluru",
        state: "Karnataka",
        postalCode: "560038",
        country: "India",
        isDefault: true,
        createdAt: daysAgo(40),
        updatedAt: daysAgo(3),
      },
      {
        id: "a1f92c10-6b4e-4d1a-8c3e-100000000002",
        addressType: "BILLING",
        streetLine1: "MG Road, Suite 12",
        streetLine2: "Prestige Meridian Tower",
        city: "Bengaluru",
        state: "Karnataka",
        postalCode: "560001",
        country: "India",
        isDefault: false,
        createdAt: daysAgo(28),
        updatedAt: daysAgo(12),
      },
      {
        id: "a1f92c10-6b4e-4d1a-8c3e-100000000003",
        addressType: "SHIPPING",
        streetLine1: "42 Park Avenue, Bandra West",
        streetLine2: null,
        city: "Mumbai",
        state: "Maharashtra",
        postalCode: "400050",
        country: "India",
        isDefault: false,
        createdAt: daysAgo(19),
        updatedAt: daysAgo(19),
      },
      {
        id: "a1f92c10-6b4e-4d1a-8c3e-100000000004",
        addressType: "SHIPPING",
        streetLine1: "14 Anna Salai, Teynampet",
        streetLine2: "Floor 3",
        city: "Chennai",
        state: "Tamil Nadu",
        postalCode: "600018",
        country: "India",
        isDefault: false,
        createdAt: daysAgo(11),
        updatedAt: daysAgo(5),
      },
      {
        id: "a1f92c10-6b4e-4d1a-8c3e-100000000005",
        addressType: "BILLING",
        streetLine1: "Plot 27, Jubilee Hills",
        streetLine2: "Road No. 36",
        city: "Hyderabad",
        state: "Telangana",
        postalCode: "500033",
        country: "India",
        isDefault: false,
        createdAt: daysAgo(7),
        updatedAt: daysAgo(7),
      },
    ],
  };

  return [{ customer: seedCustomer, password: DEMO_PASSWORD }];
}

function readDb(): DemoRecord[] {
  if (typeof window === "undefined") {
    return createSeedDb();
  }
  const raw = window.localStorage.getItem(APP_CONFIG.storageKeys.demoDb);
  if (!raw) {
    const seed = createSeedDb();
    window.localStorage.setItem(APP_CONFIG.storageKeys.demoDb, JSON.stringify(seed));
    return seed;
  }
  try {
    const parsed = JSON.parse(raw) as DemoRecord[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : createSeedDb();
  } catch {
    const seed = createSeedDb();
    window.localStorage.setItem(APP_CONFIG.storageKeys.demoDb, JSON.stringify(seed));
    return seed;
  }
}

function writeDb(records: DemoRecord[]): void {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(APP_CONFIG.storageKeys.demoDb, JSON.stringify(records));
  }
}

function toBase64Url(value: string): string {
  return btoa(value).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function issueDemoToken(
  customerId: string,
  email: string,
  role: Customer["role"] = "ROLE_CUSTOMER",
): CustomerLoginResponse {
  const issuedAt = Math.floor(Date.now() / 1000);
  const expiresAt = issuedAt + DEMO_TTL_SECONDS;
  const header = toBase64Url(JSON.stringify({ alg: "HS256", typ: "JWT", mode: "DEMO" }));
  const payload = toBase64Url(
    JSON.stringify({
      iss: "shopflow-demo-preview",
      sub: customerId,
      email,
      role,
      iat: issuedAt,
      exp: expiresAt,
    }),
  );
  return {
    accessToken: `${header}.${payload}.demo-preview-unsigned`,
    tokenType: "Bearer",
    expiresInSeconds: DEMO_TTL_SECONDS,
  };
}

function delay(ms = 220): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function generateId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function normalizeOptional(value?: string): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export const demoStore = {
  async loginDemoAccount(): Promise<CustomerLoginResponse> {
    await delay(200);
    const db = readDb();
    const record = db[0] ?? createSeedDb()[0]!;
    return issueDemoToken(record.customer.id, record.customer.email, record.customer.role);
  },

  async getCurrentUser() {
    await delay(120);
    const db = readDb();
    const record = db[0] ?? createSeedDb()[0]!;
    return {
      customerId: record.customer.id,
      email: record.customer.email,
      role: record.customer.role,
    };
  },

  async login(email: string, password: string): Promise<CustomerLoginResponse> {
    await delay();
    const normalized = email.trim().toLowerCase();
    const db = readDb();
    const match = db.find((r) => r.customer.email.toLowerCase() === normalized);
    if (!match || match.password !== password) {
      throw new ApiError({
        message: "Invalid email or password",
        status: 401,
        code: "INVALID_CREDENTIALS",
      });
    }
    return issueDemoToken(match.customer.id, match.customer.email, match.customer.role);
  },

  async register(request: CustomerRegistrationRequest): Promise<Customer> {
    await delay();
    const normalizedEmail = request.email.trim().toLowerCase();
    const db = readDb();
    if (db.some((r) => r.customer.email.toLowerCase() === normalizedEmail)) {
      throw new ApiError({
        message: "An account with these details already exists",
        status: 409,
        code: "CUSTOMER_ALREADY_EXISTS",
      });
    }
    const now = new Date().toISOString();
    const customer: Customer = {
      id: generateId(),
      email: normalizedEmail,
      firstName: request.firstName.trim(),
      lastName: request.lastName.trim(),
      phoneNumber: normalizeOptional(request.phoneNumber),
      status: "ACTIVE",
      role: "ROLE_CUSTOMER",
      addresses: [],
      createdAt: now,
      updatedAt: now,
    };
    db.push({ customer, password: request.password });
    writeDb(db);
    return structuredClone(customer);
  },

  async getCustomer(customerId: string): Promise<Customer> {
    await delay(180);
    const db = readDb();
    const record = db.find((r) => r.customer.id === customerId);
    if (!record) {
      throw new ApiError({
        message: `Customer not found with id: ${customerId}`,
        status: 404,
        code: "RESOURCE_NOT_FOUND",
      });
    }
    return structuredClone(record.customer);
  },

  async updateCustomer(
    customerId: string,
    request: CustomerUpdateRequest,
  ): Promise<Customer> {
    await delay(260);
    const db = readDb();
    const record = db.find((r) => r.customer.id === customerId);
    if (!record) {
      throw new ApiError({
        message: `Customer not found with id: ${customerId}`,
        status: 404,
        code: "RESOURCE_NOT_FOUND",
      });
    }
    record.customer.firstName = request.firstName.trim();
    record.customer.lastName = request.lastName.trim();
    record.customer.phoneNumber = normalizeOptional(request.phoneNumber);
    record.customer.updatedAt = new Date().toISOString();
    writeDb(db);
    return structuredClone(record.customer);
  },

  async getAddresses(customerId: string): Promise<Address[]> {
    await delay(180);
    const customer = await this.getCustomer(customerId);
    return customer.addresses;
  },

  async addAddress(
    customerId: string,
    request: AddressRequest,
  ): Promise<Address> {
    await delay(260);
    const db = readDb();
    const record = db.find((r) => r.customer.id === customerId);
    if (!record) {
      throw new ApiError({
        message: `Customer not found with id: ${customerId}`,
        status: 404,
        code: "RESOURCE_NOT_FOUND",
      });
    }
    const existing = record.customer.addresses;
    let makeDefault = request.isDefault === true;
    if (existing.length === 0 && request.isDefault === undefined) {
      makeDefault = true;
    }
    if (makeDefault) {
      for (const addr of existing) {
        addr.isDefault = false;
      }
    }
    const now = new Date().toISOString();
    const address: Address = {
      id: generateId(),
      addressType: request.addressType ?? "SHIPPING",
      streetLine1: request.streetLine1.trim(),
      streetLine2: normalizeOptional(request.streetLine2),
      city: request.city.trim(),
      state: request.state.trim(),
      postalCode: request.postalCode.trim(),
      country: request.country.trim(),
      isDefault: makeDefault,
      createdAt: now,
      updatedAt: now,
    };
    existing.push(address);
    record.customer.updatedAt = now;
    writeDb(db);
    return structuredClone(address);
  },

  async updateAddress(
    customerId: string,
    addressId: string,
    request: AddressRequest,
  ): Promise<Address> {
    await delay(260);
    const db = readDb();
    const record = db.find((r) => r.customer.id === customerId);
    if (!record) {
      throw new ApiError({
        message: `Customer not found with id: ${customerId}`,
        status: 404,
        code: "RESOURCE_NOT_FOUND",
      });
    }
    const target = record.customer.addresses.find((a) => a.id === addressId);
    if (!target) {
      throw new ApiError({
        message: `Address not found with id: ${addressId} for customer: ${customerId}`,
        status: 404,
        code: "RESOURCE_NOT_FOUND",
      });
    }
    if (request.isDefault === true) {
      for (const addr of record.customer.addresses) {
        if (addr.id !== addressId) {
          addr.isDefault = false;
        }
      }
      target.isDefault = true;
    } else if (request.isDefault === false) {
      target.isDefault = false;
    }
    if (request.addressType !== undefined) {
      target.addressType = request.addressType;
    }
    target.streetLine1 = request.streetLine1.trim();
    target.streetLine2 = normalizeOptional(request.streetLine2);
    target.city = request.city.trim();
    target.state = request.state.trim();
    target.postalCode = request.postalCode.trim();
    target.country = request.country.trim();
    target.updatedAt = new Date().toISOString();
    writeDb(db);
    return structuredClone(target);
  },

  async deleteAddress(customerId: string, addressId: string): Promise<void> {
    await delay(220);
    const db = readDb();
    const record = db.find((r) => r.customer.id === customerId);
    if (!record) {
      throw new ApiError({
        message: `Customer not found with id: ${customerId}`,
        status: 404,
        code: "RESOURCE_NOT_FOUND",
      });
    }
    const index = record.customer.addresses.findIndex((a) => a.id === addressId);
    if (index === -1) {
      throw new ApiError({
        message: `Address not found with id: ${addressId} for customer: ${customerId}`,
        status: 404,
        code: "RESOURCE_NOT_FOUND",
      });
    }
    record.customer.addresses.splice(index, 1);
    writeDb(db);
  },

  resetDemoData(): void {
    writeDb(createSeedDb());
  },
};
