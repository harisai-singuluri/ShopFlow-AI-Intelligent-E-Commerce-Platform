"use client";

import { useCallback, useEffect, useState } from "react";
import { healthService } from "@/services/health.service";

export type HealthStatus = "checking" | "up" | "offline";

export function useBackendHealth(enabled = true) {
  const [status, setStatus] = useState<HealthStatus>(enabled ? "checking" : "offline");
  const [lastChecked, setLastChecked] = useState<Date | null>(null);

  const checkHealth = useCallback(async () => {
    setStatus("checking");
    try {
      const response = await healthService.check();
      setStatus(response?.status === "UP" ? "up" : "offline");
    } catch {
      setStatus("offline");
    } finally {
      setLastChecked(new Date());
    }
  }, []);

  useEffect(() => {
    if (!enabled) {
      return;
    }
    void checkHealth();
  }, [enabled, checkHealth]);

  return { status, lastChecked, checkHealth };
}
