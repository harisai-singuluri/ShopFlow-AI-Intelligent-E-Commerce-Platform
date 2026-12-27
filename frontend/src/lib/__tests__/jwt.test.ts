import { describe, expect, it } from "vitest";
import { decodeJwtClaims, isJwtExpired } from "@/lib/jwt";

function encodeBase64Url(value: object): string {
  return Buffer.from(JSON.stringify(value))
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

describe("decodeJwtClaims", () => {
  it("decodes valid base64url JWT payload claims", () => {
    const header = encodeBase64Url({ alg: "HS256", typ: "JWT" });
    const payload = encodeBase64Url({
      iss: "shopflow",
      sub: "11111111-2222-3333-4444-555555555555",
      email: "priya@example.com",
      role: "ROLE_CUSTOMER",
      iat: 1700000000,
      exp: 1700000900,
    });
    const claims = decodeJwtClaims(`${header}.${payload}.signature`);
    expect(claims?.iss).toBe("shopflow");
    expect(claims?.sub).toBe("11111111-2222-3333-4444-555555555555");
    expect(claims?.email).toBe("priya@example.com");
    expect(claims?.role).toBe("ROLE_CUSTOMER");
    expect(claims?.exp).toBe(1700000900);
  });

  it("returns null for malformed tokens", () => {
    expect(decodeJwtClaims("not-a-jwt")).toBeNull();
    expect(decodeJwtClaims("a.!!!invalid!!!.c")).toBeNull();
  });
});

describe("isJwtExpired", () => {
  it("respects the expiry buffer", () => {
    expect(isJwtExpired(Date.now() - 1000)).toBe(true);
    expect(isJwtExpired(Date.now() + 2000, 5000)).toBe(true);
    expect(isJwtExpired(Date.now() + 60_000, 5000)).toBe(false);
  });
});
