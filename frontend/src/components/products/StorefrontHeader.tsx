"use client";

import Link from "next/link";
import { ArrowRight, ShoppingBag, UserRound } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { ROUTES } from "@/lib/config";
import { getInitials } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

export function StorefrontHeader() {
  const { session, customer, isHydrated } = useAuth();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-7">
          <Link href={ROUTES.shop} className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-950 text-white shadow-xs">
              <ShoppingBag className="h-4.5 w-4.5" />
            </span>
            <div>
              <p className="text-sm font-bold leading-none tracking-tight text-slate-900">
                ShopFlow
              </p>
              <p className="mt-0.5 text-[10px] font-medium uppercase tracking-widest text-slate-500">
                Store
              </p>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            <Link
              href={ROUTES.shop}
              className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-900"
            >
              Catalog
            </Link>
            {isHydrated && session && (
              <>
                <Link
                  href={ROUTES.products}
                  className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                >
                  Manage Inventory
                </Link>
                <Link
                  href={ROUTES.dashboard}
                  className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                >
                  My Account
                </Link>
              </>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          {isHydrated && session ? (
            <Link href={ROUTES.dashboard}>
              <Button variant="outline" size="sm">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-50 text-[10px] font-bold text-indigo-700">
                  {getInitials(customer?.firstName, customer?.lastName)}
                </span>
                <span>{customer ? customer.firstName : "Account"}</span>
                <ArrowRight className="h-3 w-3" />
              </Button>
            </Link>
          ) : (
            <>
              <Link href={ROUTES.login}>
                <Button variant="ghost" size="sm">
                  <UserRound className="h-3.5 w-3.5" />
                  Sign in
                </Button>
              </Link>
              <Link href={ROUTES.register} className="hidden sm:block">
                <Button size="sm">Create account</Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
