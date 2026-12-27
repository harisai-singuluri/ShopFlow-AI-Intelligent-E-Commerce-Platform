import type { Role } from "@/types/customer";

export interface CustomerLoginRequest {
  email: string;
  password: string;
}

export interface CustomerLoginResponse {
  accessToken: string;
  tokenType: string;
  expiresInSeconds: number;
}

export interface AuthenticatedUser {
  customerId: string;
  email: string;
  role: Role;
}

// Decoded client-side for display only; signature checks stay on the backend.
export interface JwtClaims {
  iss?: string;
  sub?: string;
  email?: string;
  role?: Role;
  iat?: number;
  exp?: number;
}

export type DataMode = "live" | "demo";

export interface AuthSession {
  accessToken: string;
  tokenType: string;
  expiresInSeconds: number;
  expiresAt: number;
  customerId: string;
  email: string;
  role?: Role;
  mode: DataMode;
}
