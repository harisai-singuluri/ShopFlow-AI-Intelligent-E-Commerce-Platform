"use client";

import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Clock,
  MapPin,
  Package,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCountdown } from "@/hooks/useCountdown";
import { ROUTES } from "@/lib/config";
import { formatDurationSeconds } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { StatCard } from "@/components/dashboard/StatCard";
import { ProfileSummaryCard } from "@/components/dashboard/ProfileSummaryCard";
import { DefaultAddressCard } from "@/components/dashboard/DefaultAddressCard";
import { RecentAddressesTable } from "@/components/dashboard/RecentAddressesTable";

export default function DashboardPage() {
  const { session, customer, isLoadingCustomer, customerError, refreshCustomer } =
    useAuth();
  const remainingSeconds = useCountdown(session?.expiresAt ?? null);

  if (isLoadingCustomer && !customer) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-20 w-full rounded-2xl" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-64 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (customerError && !customer) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50/70 px-6 py-14 text-center">
        <AlertCircle className="h-8 w-8 text-rose-600" />
        <h2 className="mt-3 text-base font-semibold text-slate-900">
          Could not load your customer profile
        </h2>
        <p className="mt-1 max-w-md text-xs text-slate-600">{customerError}</p>
        <Button onClick={() => void refreshCustomer()} className="mt-5">
          <RefreshCw className="h-4 w-4" />
          Retry Request
        </Button>
      </div>
    );
  }

  if (!customer) {
    return null;
  }

  const addresses = customer.addresses ?? [];
  const defaultAddress = addresses.find((a) => a.isDefault) ?? null;
  const shippingCount = addresses.filter((a) => a.addressType === "SHIPPING").length;
  const billingCount = addresses.filter((a) => a.addressType === "BILLING").length;

  const profileFieldsCompleted = [
    customer.firstName,
    customer.lastName,
    customer.email,
    customer.phoneNumber,
    addresses.length > 0 ? "address" : null,
  ].filter(Boolean).length;
  const profileCompletionPct = Math.round((profileFieldsCompleted / 5) * 100);

  return (
    <div className="animate-fade-in space-y-6">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-slate-950 px-6 py-6 text-white shadow-sm sm:px-8 sm:py-7">
        <div className="bg-subtle-grid pointer-events-none absolute inset-0 opacity-50" />
        <div className="pointer-events-none absolute -top-16 -right-16 h-56 w-56 rounded-full bg-indigo-600/25 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-medium text-indigo-200">
              <Sparkles className="h-3 w-3" />
              Account Overview
            </div>
            <h2 className="text-2xl font-bold tracking-tight">
              Welcome back, {customer.firstName}
            </h2>
            <p className="max-w-xl text-sm text-slate-400">
              Review your profile details, manage your shipping and billing
              addresses, and keep track of your active sign-in session.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2.5 sm:flex-nowrap">
            <Link href={ROUTES.addresses}>
              <Button size="md">
                <Plus className="h-4 w-4" />
                Manage Addresses
              </Button>
            </Link>
            <Link href={ROUTES.profile}>
              <Button
                variant="outline"
                size="md"
                className="border-white/15 bg-white/5 text-white hover:border-white/25 hover:bg-white/10 hover:text-white"
              >
                Edit Profile
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Profile Completion"
          value={`${profileCompletionPct}%`}
          hint={`${profileFieldsCompleted} of 5 customer details provided`}
          icon={<UserCheck className="h-5 w-5" />}
          accent="indigo"
        />
        <StatCard
          label="Saved Addresses"
          value={addresses.length}
          hint={`${shippingCount} shipping · ${billingCount} billing`}
          icon={<MapPin className="h-5 w-5" />}
          accent="sky"
        />
        <StatCard
          label="Account Status"
          value={customer.status}
          hint={
            defaultAddress
              ? `Default: ${defaultAddress.city}, ${defaultAddress.state}`
              : "No default address assigned"
          }
          icon={<ShieldCheck className="h-5 w-5" />}
          accent="emerald"
        />
        <StatCard
          label="Session Remaining"
          value={formatDurationSeconds(remainingSeconds)}
          hint={
            session?.mode === "demo"
              ? "Preview session countdown"
              : "Time left before signing in again"
          }
          icon={<Clock className="h-5 w-5" />}
          accent="amber"
        />
      </div>

      {/* Identity + Default Address Spotlight */}
      <div className="grid gap-6 lg:grid-cols-2">
        <ProfileSummaryCard customer={customer} />
        <DefaultAddressCard address={defaultAddress} />
      </div>

      {/* Quick Actions Strip */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            href: ROUTES.shop,
            title: "Browse storefront",
            description: "Explore live catalog and stock",
            icon: Package,
          },
          {
            href: ROUTES.products,
            title: "Manage products",
            description: "Add, price, or restock items",
            icon: Plus,
          },
          {
            href: ROUTES.profile,
            title: "Update profile details",
            description: "Edit your name or phone number",
            icon: UserCheck,
          },
          {
            href: ROUTES.addresses,
            title: "Delivery addresses",
            description: "Pick your default location",
            icon: MapPin,
          },
        ].map(({ href, title, description, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="group flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs transition-all duration-150 hover:border-indigo-200 hover:bg-indigo-50/30 hover:shadow-sm"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600 transition-colors group-hover:bg-indigo-600 group-hover:text-white">
              <Icon className="h-4.5 w-4.5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-slate-900">{title}</p>
              <p className="truncate text-xs text-slate-500">{description}</p>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-indigo-600" />
          </Link>
        ))}
      </div>

      {/* Recent Addresses Preview Table */}
      <RecentAddressesTable addresses={addresses} />
    </div>
  );
}
