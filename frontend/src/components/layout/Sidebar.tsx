"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Clock,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  MapPin,
  Package,
  ShieldCheck,
  ShoppingBag,
  Store,
  UserRound,
  X,
} from "lucide-react";
import { cn, formatFullName, getInitials } from "@/lib/utils";
import { ROUTES } from "@/lib/config";
import { useAuth } from "@/context/AuthContext";
import { UPCOMING_FEATURES } from "@/constants/api-contract";
import { EASE_SMOOTH, SPRING_SNAPPY } from "@/components/ui/MotionPrimitives";

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS = [
  {
    href: ROUTES.dashboard,
    label: "Overview",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    href: ROUTES.products,
    label: "Product Catalog",
    icon: Package,
    exact: false,
  },
  {
    href: ROUTES.profile,
    label: "Customer Profile",
    icon: UserRound,
    exact: false,
  },
  {
    href: ROUTES.addresses,
    label: "Address Book",
    icon: MapPin,
    exact: false,
  },
  {
    href: ROUTES.security,
    label: "Security & Sessions",
    icon: ShieldCheck,
    exact: false,
  },
] as const;

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const pathname = usePathname();
  const { customer, session, logout } = useAuth();

  const displayName = customer
    ? formatFullName(customer.firstName, customer.lastName)
    : session?.email ?? "Customer";
  const initials = getInitials(customer?.firstName, customer?.lastName);

  const isActive = (href: string, exact: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  const content = (
    <div className="flex h-full flex-col bg-slate-950 text-slate-300">
      {/* Brand Header */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/8 px-5">
        <Link
          href={ROUTES.dashboard}
          onClick={onCloseMobile}
          className="flex items-center gap-2.5"
        >
          <div className="flex h-8.5 w-8.5 items-center justify-center rounded-lg bg-white text-slate-950">
            <ShoppingBag className="h-4.5 w-4.5" />
          </div>
          <div>
            <p className="text-sm font-semibold leading-none tracking-tight text-white">
              ShopFlow
            </p>
            <p className="mt-1 text-[10px] font-medium uppercase tracking-wider text-slate-400">
              Account
            </p>
          </div>
        </Link>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Primary Navigation */}
      <div className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        <div>
          <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
            Account
          </p>
          <nav aria-label="Primary navigation" className="space-y-1">
            {NAV_ITEMS.map(({ href, label, icon: Icon, exact }) => {
              const active = isActive(href, exact);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={onCloseMobile}
                  className={cn(
                    "group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150",
                    active
                      ? "text-white"
                      : "text-slate-400 hover:bg-white/5 hover:text-slate-100",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="sidebar-active-indicator"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 rounded-lg bg-white/10"
                      aria-hidden="true"
                    />
                  )}
                  <Icon
                    className={cn(
                      "relative z-10 h-4.5 w-4.5 shrink-0 transition-colors",
                      active
                        ? "text-white"
                        : "text-slate-500 group-hover:text-slate-300",
                    )}
                  />
                  <span className="relative z-10">{label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div>
          <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
            Storefront
          </p>
          <Link
            href={ROUTES.shop}
            onClick={onCloseMobile}
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/6 hover:text-white"
          >
            <Store className="h-4.5 w-4.5 text-indigo-400" />
            <span>Browse Store</span>
            <ExternalLink className="ml-auto h-3.5 w-3.5 text-slate-500" />
          </Link>
        </div>

        {/* Planned future sections */}
        <div>
          <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
            Coming Soon
          </p>
          <div className="space-y-1 px-1">
            {UPCOMING_FEATURES.map((feature) => (
              <div
                key={feature.name}
                title={feature.description}
                className="flex cursor-default items-center justify-between rounded-lg px-2.5 py-2 text-xs text-slate-500"
              >
                <span className="truncate">{feature.name}</span>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-white/5 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                  <Clock className="h-2.5 w-2.5" />
                  Soon
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Account Footer */}
      <div className="shrink-0 border-t border-white/8 p-3">
        <div className="flex items-center gap-3 rounded-xl bg-white/4 p-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-500/25 text-xs font-semibold text-indigo-200 ring-1 ring-inset ring-indigo-400/30">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-white">
              {displayName}
            </p>
            <p className="truncate text-[11px] text-slate-400">
              {customer?.email ?? session?.email}
            </p>
          </div>
          <button
            type="button"
            onClick={logout}
            title="Sign out"
            aria-label="Sign out"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-rose-300"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block">
        {content}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-slate-900/50 backdrop-blur-[2px]"
              onClick={onCloseMobile}
              aria-hidden="true"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.28, ease: EASE_SMOOTH }}
              className="relative z-10 w-72 max-w-[85vw] shadow-2xl"
            >
              {content}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
