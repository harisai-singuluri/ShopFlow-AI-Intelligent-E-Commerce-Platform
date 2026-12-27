"use client";

import { useCallback, useState } from "react";

export function useCopyToClipboard(resetAfterMs = 1800) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copy = useCallback(
    async (value: string, key = "default") => {
      try {
        await navigator.clipboard.writeText(value);
        setCopiedKey(key);
        window.setTimeout(() => {
          setCopiedKey((current) => (current === key ? null : current));
        }, resetAfterMs);
        return true;
      } catch {
        return false;
      }
    },
    [resetAfterMs],
  );

  return { copiedKey, copy };
}
