"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, Menu, RefreshCw } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useBackendHealth } from "@/hooks/useBackendHealth";
import { Badge } from "@/components/ui/Badge";
import { ROUTES } from "@/lib/config";
import { getInitials } from "@/lib/utils";

const PAGE_TITLES: Record<string, { title: string; section: string }> = {
  [ROUTES.dashboard]: { title: "Overview", section: "Account" },
  [ROUTES.products]: { title: "Product Catalog", section: "Inventory" },
  [ROUTES.profile]: { title: "Customer Profile", section: "Account Settings" },
  [ROUTES.addresses]: { title: "Address Book", section: "Shipping & Billing" },
  [ROUTES.security]: { title: "Security & Sessions", section: "Account Security" },
};

export function Topbar({ onOpenMobile }: { onOpenMobile: () => void }) {
  const pathname = usePathname();
  const { session, customer, logout } = useAuth();
  const { status: healthStatus, checkHealth } = useBackendHealth(
    session?.mode !== "demo",
  );

  const meta = PAGE_TITLES[pathname] ?? {
    title: "Customer Portal",
    section: "ShopFlow",
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobile}
          aria-label="Open navigation menu"
          className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="min-w-0">
          <p className="hidden text-[11px] font-medium text-slate-500 sm:block">
            {meta.section}
          </p>
          <h1 className="truncate text-base font-semibold tracking-tight text-slate-900">
            {meta.title}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3">
        {/* Data Source Mode Indicator */}
        {session?.mode === "demo" ? (
          <Badge variant="amber" dot>
            Preview Mode
          </Badge>
        ) : (
          <button
            type="button"
            onClick={() => void checkHealth()}
            title="Check connection status"
            className="group inline-flex items-center gap-1.5 rounded-full transition"
          >
            <Badge
              variant={
                healthStatus === "up"
                  ? "emerald"
                  : healthStatus === "checking"
                    ? "indigo"
                    : "rose"
              }
              dot
            >
              {healthStatus === "up"
                ? "Connected"
                : healthStatus === "checking"
                  ? "Connecting"
                  : "Offline"}
              <RefreshCw
                className={
                  healthStatus === "checking"
                    ? "h-3 w-3 animate-spin"
                    : "h-3 w-3 opacity-60 transition group-hover:opacity-100"
                }
              />
            </Badge>
          </button>
        )}

        <div className="hidden h-5 w-px bg-slate-200 sm:block" />

        <Link
          href={ROUTES.profile}
          className="hidden items-center gap-2 rounded-lg px-2 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-100 sm:flex"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-50 text-[11px] font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200/80">
            {getInitials(customer?.firstName, customer?.lastName)}
          </span>
          <span className="max-w-[120px] truncate">
            {customer ? customer.firstName : "Account"}
          </span>
        </Link>

        <button
          type="button"
          onClick={logout}
          title="Sign out"
          aria-label="Sign out"
          className="inline-flex h-8.5 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Sign out</span>
        </button>
      </div>
    </header>
  );
}
