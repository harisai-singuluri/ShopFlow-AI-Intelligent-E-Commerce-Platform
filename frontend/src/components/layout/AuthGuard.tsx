"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Loader2, ShoppingBag } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { ROUTES } from "@/lib/config";

/**
 * Protects portal routes in the browser. Redirects unauthenticated visitors to
 * `/login` once client session hydration finishes.
 *
 * Security note: True authorization is enforced server-side by Spring Security
 * (`SecurityConfig` + owner check in `CustomerController`).
 */
export function AuthGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { session, isHydrated } = useAuth();

  useEffect(() => {
    if (isHydrated && !session) {
      router.replace(ROUTES.login);
    }
  }, [isHydrated, session, router]);

  if (!isHydrated || !session) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md shadow-indigo-600/20">
          <ShoppingBag className="h-6 w-6" />
        </div>
        <div className="mt-4 flex items-center gap-2 text-sm font-medium text-slate-600">
          <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
          <span>{isHydrated ? "Redirecting to sign in…" : "Loading ShopFlow…"}</span>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
