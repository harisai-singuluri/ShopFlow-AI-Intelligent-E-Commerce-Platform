/**
 * Mirrors `com.shopflow.customer.dto.CustomerLoginRequest`.
 */
export interface CustomerLoginRequest {
  email: string;
  password: string;
}

/**
 * Mirrors `com.shopflow.customer.dto.CustomerLoginResponse`.
 */
export interface CustomerLoginResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
}

/**
 * Decoded display-only claims issued by `com.shopflow.security.JwtTokenService`.
 * Note: Signature verification is always performed by the Spring Boot backend.
 */
export interface JwtClaims {
  iss?: string;
  sub?: string;
  email?: string;
  iat?: number;
  exp?: number;
}

/**
 * Explicitly distinguishes real Spring Boot API sessions from the opt-in
 * local Demo Preview mode. Demo mode is never activated silently.
 */
export type DataMode = "live" | "demo";

export interface AuthSession {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  expiresAt: number; // epoch milliseconds
  customerId: string;
  email: string;
  mode: DataMode;
}
