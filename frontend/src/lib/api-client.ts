import { APP_CONFIG } from "@/lib/config";
import { ApiError, type ApiResponse } from "@/types/api";

export interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  token?: string | null;
  raw?: boolean;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function extractFieldErrors(details: unknown): Record<string, string> {
  if (!isRecord(details)) {
    return {};
  }
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(details)) {
    if (typeof value === "string") {
      result[key] = value;
    }
  }
  return result;
}

/**
 * Centralized HTTP client targeting the ShopFlow Spring Boot REST API.
 * - Automatically attaches `Authorization: Bearer <token>` when provided.
 * - Unwraps `ApiResponse<T>` envelopes.
 * - Converts network errors and HTTP error envelopes into typed `ApiError` instances.
 */
export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { body, token, raw = false, headers, ...rest } = options;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${APP_CONFIG.apiBaseUrl}${normalizedPath}`;

  const requestHeaders = new Headers(headers);
  if (body !== undefined && !requestHeaders.has("Content-Type")) {
    requestHeaders.set("Content-Type", "application/json");
  }
  if (!requestHeaders.has("Accept")) {
    requestHeaders.set("Accept", "application/json");
  }
  if (token) {
    requestHeaders.set("Authorization", `Bearer ${token}`);
  }

  let response: Response;
  try {
    response = await fetch(url, {
      ...rest,
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });
  } catch {
    throw new ApiError({
      message:
        "We couldn't reach the ShopFlow service right now. Please check your connection and try again, or try the interactive preview.",
      status: 0,
      code: "NETWORK_ERROR",
      isNetworkError: true,
    });
  }

  const contentType = response.headers.get("content-type") ?? "";
  const hasJson = contentType.includes("application/json");
  let payload: unknown = null;

  if (hasJson) {
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    if (isRecord(payload) && typeof payload.message === "string") {
      const errorObj = isRecord(payload.error) ? payload.error : null;
      const code =
        errorObj && typeof errorObj.code === "string"
          ? errorObj.code
          : `HTTP_${response.status}`;
      const fieldErrors = errorObj
        ? extractFieldErrors(errorObj.details)
        : {};

      throw new ApiError({
        message: payload.message,
        status: response.status,
        code,
        fieldErrors,
      });
    }

    const fallbackMessage =
      response.status === 401
        ? "Your session has expired or you are not authorized. Please sign in again."
        : response.status === 403
          ? "You do not have permission to access another customer's data."
          : response.status === 502 || response.status === 503 || response.status === 504
            ? "The ShopFlow service is temporarily unavailable. Please try again shortly."
            : `Request failed with status ${response.status}.`;

    throw new ApiError({
      message: fallbackMessage,
      status: response.status,
      code: `HTTP_${response.status}`,
      isNetworkError: response.status === 502 || response.status === 503 || response.status === 504,
    });
  }

  if (raw) {
    return payload as T;
  }

  const envelope = payload as ApiResponse<T> | null;
  if (!envelope || typeof envelope.success !== "boolean") {
    throw new ApiError({
      message: "Received an unexpected response format from the server.",
      status: response.status,
      code: "INVALID_RESPONSE",
    });
  }

  if (!envelope.success) {
    throw new ApiError({
      message: envelope.message || "Request was rejected by the server.",
      status: response.status,
      code: envelope.error?.code ?? "API_ERROR",
      fieldErrors: extractFieldErrors(envelope.error?.details),
    });
  }

  return envelope.data as T;
}
