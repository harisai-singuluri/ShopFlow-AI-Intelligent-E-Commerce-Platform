import type { JwtClaims } from "@/types/auth";

/**
 * Decodes a base64url-encoded JWT payload for client-side display (such as
 * reading the `sub` UUID and `exp` timestamp issued by `JwtTokenService`).
 *
 * Security note: This does NOT verify the HMAC-SHA256 signature. All access
 * control and signature verification remain enforced by Spring Security on the backend.
 */
export function decodeJwtClaims(token: string): JwtClaims | null {
  try {
    const segments = token.split(".");
    const payloadSegment = segments[1];
    if (!payloadSegment) {
      return null;
    }

    const base64 = payloadSegment.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      "=",
    );
    const decoded = atob(padded);
    const json = JSON.parse(decoded) as unknown;

    if (!json || typeof json !== "object") {
      return null;
    }

    return json as JwtClaims;
  } catch {
    return null;
  }
}

export function isJwtExpired(expiresAtMs: number, bufferMs = 5_000): boolean {
  return Date.now() >= expiresAtMs - bufferMs;
}
