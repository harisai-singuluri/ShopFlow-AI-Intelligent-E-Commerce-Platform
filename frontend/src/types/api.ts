/**
 * Mirrors `com.shopflow.common.dto.ApiResponse<T>` from the Spring Boot backend.
 */
export interface ApiErrorDetails {
  code: string;
  details?: Record<string, string> | string | null;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  error?: ApiErrorDetails;
  timestamp: string;
}

/**
 * Response shape returned by Spring Boot Actuator `GET /actuator/health`.
 */
export interface ActuatorHealthResponse {
  status: "UP" | "DOWN" | "OUT_OF_SERVICE" | "UNKNOWN";
  components?: Record<string, { status: string }>;
}

/**
 * Normalized client-side error carrying HTTP status, backend error code,
 * and optional field-level validation errors from `MethodArgumentNotValidException`.
 */
export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly fieldErrors: Record<string, string>;
  public readonly isNetworkError: boolean;

  constructor(params: {
    message: string;
    status: number;
    code: string;
    fieldErrors?: Record<string, string>;
    isNetworkError?: boolean;
  }) {
    super(params.message);
    this.name = "ApiError";
    this.status = params.status;
    this.code = params.code;
    this.fieldErrors = params.fieldErrors ?? {};
    this.isNetworkError = params.isNetworkError ?? false;
  }
}
