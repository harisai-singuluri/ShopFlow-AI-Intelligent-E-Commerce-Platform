"use client";

import { AlertCircle, Calendar, Check, Copy, Info, RefreshCw, Shield } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";
import { formatDateTime, formatFullName, getInitials } from "@/lib/utils";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { ProfileEditForm } from "@/components/profile/ProfileEditForm";
import type { AccountStatus } from "@/types/customer";

const STATUS_BADGE: Record<AccountStatus, BadgeVariant> = {
  ACTIVE: "emerald",
  INACTIVE: "amber",
  SUSPENDED: "rose",
};

export default function ProfilePage() {
  const { customer, isLoadingCustomer, customerError, refreshCustomer } = useAuth();
  const { copiedKey, copy } = useCopyToClipboard();

  if (isLoadingCustomer && !customer) {
    return (
      <div className="grid gap-6 lg:grid-cols-12">
        <Skeleton className="h-72 rounded-2xl lg:col-span-4" />
        <Skeleton className="h-96 rounded-2xl lg:col-span-8" />
      </div>
    );
  }

  if (customerError && !customer) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50/70 px-6 py-14 text-center">
        <AlertCircle className="h-8 w-8 text-rose-600" />
        <h2 className="mt-3 text-base font-semibold text-slate-900">
          Unable to load profile
        </h2>
        <p className="mt-1 max-w-md text-xs text-slate-600">{customerError}</p>
        <Button onClick={() => void refreshCustomer()} className="mt-5">
          <RefreshCw className="h-4 w-4" />
          Retry
        </Button>
      </div>
    );
  }

  if (!customer) {
    return null;
  }

  return (
    <div className="animate-fade-in space-y-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-slate-900">
          Customer Profile
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Inspect your account metadata and update your personal contact details.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Summary Column */}
        <div className="space-y-6 lg:col-span-4">
          <Card>
            <CardBody className="flex flex-col items-center text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-600 to-indigo-700 text-2xl font-bold text-white shadow-md shadow-indigo-600/20">
                {getInitials(customer.firstName, customer.lastName)}
              </div>
              <h3 className="mt-4 text-lg font-semibold text-slate-900">
                {formatFullName(customer.firstName, customer.lastName)}
              </h3>
              <p className="mt-0.5 text-sm text-slate-500">{customer.email}</p>
              <div className="mt-3">
                <Badge variant={STATUS_BADGE[customer.status]} dot>
                  {customer.status}
                </Badge>
              </div>

              <div className="mt-6 w-full space-y-3 border-t border-slate-100 pt-5 text-left text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500">Customer UUID</span>
                  <button
                    type="button"
                    onClick={() => void copy(customer.id, "uuid")}
                    className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 font-mono text-[11px] font-medium text-slate-700 transition hover:bg-slate-200/80"
                  >
                    {customer.id.slice(0, 8)}…
                    {copiedKey === "uuid" ? (
                      <Check className="h-3 w-3 text-emerald-600" />
                    ) : (
                      <Copy className="h-3 w-3 text-slate-400" />
                    )}
                  </button>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-slate-500">
                    <Calendar className="h-3.5 w-3.5" />
                    Created
                  </span>
                  <span className="font-medium text-slate-700 tabular-nums">
                    {formatDateTime(customer.createdAt)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-slate-500">
                    <Shield className="h-3.5 w-3.5" />
                    Last updated
                  </span>
                  <span className="font-medium text-slate-700 tabular-nums">
                    {formatDateTime(customer.updatedAt)}
                  </span>
                </div>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Account Privacy" />
            <CardBody className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-600">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
              <p>
                Your profile details are visible only to you while signed in.
                Need to update your email address or close your account? Reach
                out to ShopFlow support.
              </p>
            </CardBody>
          </Card>
        </div>

        {/* Form Column */}
        <div className="lg:col-span-8">
          <ProfileEditForm customer={customer} />
        </div>
      </div>
    </div>
  );
}
