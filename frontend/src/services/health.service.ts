import { apiRequest } from "@/lib/api-client";
import { API_ENDPOINTS } from "@/lib/api-endpoints";
import type { ActuatorHealthResponse } from "@/types/api";

export const healthService = {
  async check(): Promise<ActuatorHealthResponse> {
    return apiRequest<ActuatorHealthResponse>(API_ENDPOINTS.health, {
      method: "GET",
      raw: true,
    });
  },
};
