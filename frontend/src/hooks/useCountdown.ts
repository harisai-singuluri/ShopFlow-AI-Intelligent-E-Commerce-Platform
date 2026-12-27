"use client";

import { useEffect, useState } from "react";

/**
 * Returns remaining seconds until `targetEpochMs`, ticking once per second.
 */
export function useCountdown(targetEpochMs: number | null): number {
  const [remainingSeconds, setRemainingSeconds] = useState<number>(() =>
    targetEpochMs ? Math.max(0, Math.floor((targetEpochMs - Date.now()) / 1000)) : 0,
  );

  useEffect(() => {
    if (!targetEpochMs) {
      setRemainingSeconds(0);
      return;
    }

    const update = () => {
      setRemainingSeconds(
        Math.max(0, Math.floor((targetEpochMs - Date.now()) / 1000)),
      );
    };
    update();
    const interval = window.setInterval(update, 1000);
    return () => window.clearInterval(interval);
  }, [targetEpochMs]);

  return remainingSeconds;
}
