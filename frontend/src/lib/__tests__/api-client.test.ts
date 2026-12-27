import { afterEach, describe, expect, it, vi } from "vitest";
import { apiRequest } from "@/lib/api-client";
import { ApiError } from "@/types/api";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("apiRequest", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("unwraps ApiResponse envelope and attaches Bearer token", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      jsonResponse({
        success: true,
        message: "OK",
        data: { id: "cust-1" },
        timestamp: "2026-01-01T00:00:00Z",
      }),
    );

    const result = await apiRequest<{ id: string }>("/api/v1/customers/cust-1", {
      method: "GET",
      token: "jwt-token-123",
    });

    expect(result).toEqual({ id: "cust-1" });
    const [, init] = fetchSpy.mock.calls[0]!;
    const headers = init?.headers as Headers;
    expect(headers.get("Authorization")).toBe("Bearer jwt-token-123");
  });

  it("parses VALIDATION_ERROR fieldErrors into ApiError", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      jsonResponse(
        {
          success: false,
          message: "Phone number format is invalid",
          error: {
            code: "VALIDATION_ERROR",
            details: { phoneNumber: "Phone number format is invalid" },
          },
          timestamp: "2026-01-01T00:00:00Z",
        },
        400,
      ),
    );

    await expect(
      apiRequest("/api/v1/customers/cust-1", { method: "PUT", body: {} }),
    ).rejects.toMatchObject({
      name: "ApiError",
      status: 400,
      code: "VALIDATION_ERROR",
      fieldErrors: { phoneNumber: "Phone number format is invalid" },
    });
  });

  it("turns network rejections into a typed NETWORK_ERROR ApiError", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("Failed"));

    try {
      await apiRequest("/actuator/health", { raw: true });
      expect.unreachable("Should have thrown ApiError");
    } catch (error) {
      expect(error).toBeInstanceOf(ApiError);
      const apiError = error as ApiError;
      expect(apiError.isNetworkError).toBe(true);
      expect(apiError.code).toBe("NETWORK_ERROR");
      expect(apiError.status).toBe(0);
    }
  });

  it("returns raw payload when raw=true", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      jsonResponse({ status: "UP" }),
    );

    const health = await apiRequest<{ status: string }>("/actuator/health", {
      raw: true,
    });
    expect(health).toEqual({ status: "UP" });
  });
});
