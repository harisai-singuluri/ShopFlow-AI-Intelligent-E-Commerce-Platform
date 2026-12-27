import type { Role } from "@/types/customer";

/**
 * Mirrors `com.shopflow.auth.dto.LoginRequest`.
 */
export interface CustomerLoginRequest {
  email: string;
  password: string;
}

/**
 * Mirrors `com.shopflow.auth.dto.TokenResponse`.
 */
export interface CustomerLoginResponse {
  accessToken: string;
  tokenType: string;
  expiresInSeconds: number;
}

/**
 * Mirrors `com.shopflow.auth.dto.AuthenticatedUserResponse`.
 */
export interface AuthenticatedUser {
  customerId: string;
  email: string;
  role: Role;
}

/**
 * Decoded display-only claims issued by `com.shopflow.security.JwtTokenProvider`.
 * Note: Signature verification is always performed by the Spring Boot backend.
 */
export interface JwtClaims {
  iss?: string;
  sub?: string;
  email?: string;
  role?: Role;
  iat?: number;
  exp?: number;
}

/**
 * Explicitly distinguishes real backend API sessions from the opt-in
 * local Preview Mode. Preview Mode is never activated silently.
 */
export type DataMode = "live" | "demo";

export interface AuthSession {
  accessToken: string;
  tokenType: string;
  expiresInSeconds: number;
  expiresAt: number; // epoch milliseconds
  customerId: string;
  email: string;
  role?: Role;
  mode: DataMode;
}
