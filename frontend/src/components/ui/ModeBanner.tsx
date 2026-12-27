"use client";

import { FlaskConical, RotateCcw } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/ui/ToastProvider";

/**
 * Always-visible transparency banner whenever Demo Preview Mode is active.
 * Ensures local mock state can never be confused with live Spring Boot API data.
 */
export function ModeBanner() {
  const { session, resetDemoWorkspace } = useAuth();
  const toast = useToast();
  const [isResetting, setIsResetting] = useState(false);

  if (session?.mode !== "demo") {
    return null;
  }

  const handleReset = async () => {
    setIsResetting(true);
    try {
      await resetDemoWorkspace();
      toast.info("Sample data restored", "Reset profile and 5 sample addresses.");
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200/80 bg-amber-50/90 px-4 py-2 text-xs text-amber-900 sm:px-6 lg:px-8">
      <div className="flex items-center gap-2">
        <span className="flex h-5 w-5 items-center justify-center rounded-md bg-amber-200/70 text-amber-800">
          <FlaskConical className="h-3.5 w-3.5" />
        </span>
        <p>
          <span className="font-semibold">Preview Mode:</span> You are exploring
          a sample account stored locally in your browser. Changes here do not
          affect any live account.
        </p>
      </div>
      <button
        type="button"
        onClick={handleReset}
        disabled={isResetting}
        className="inline-flex items-center gap-1 rounded-md border border-amber-300/80 bg-white/80 px-2.5 py-1 text-[11px] font-medium text-amber-900 transition hover:bg-white disabled:opacity-60"
      >
        <RotateCcw className="h-3 w-3" />
        {isResetting ? "Resetting…" : "Reset sample data"}
      </button>
    </div>
  );
}
