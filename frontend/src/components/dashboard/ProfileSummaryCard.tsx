"use client";

import Link from "next/link";
import { ArrowUpRight, Check, Copy, Mail, Phone } from "lucide-react";
import type { Customer } from "@/types/customer";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import { ROUTES } from "@/lib/config";
import {
  formatDate,
  formatFullName,
  getInitials,
  truncateId,
} from "@/lib/utils";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";

const STATUS_VARIANT: Record<Customer["status"], BadgeVariant> = {
  ACTIVE: "emerald",
  INACTIVE: "amber",
  SUSPENDED: "rose",
};

export function ProfileSummaryCard({ customer }: { customer: Customer }) {
  const { copiedKey, copy } = useCopyToClipboard();

  return (
    <Card className="flex h-full flex-col">
      <CardHeader
        title="Account Identity"
        description="Authenticated customer record"
        action={
          <Link
            href={ROUTES.profile}
            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 transition hover:text-indigo-700"
          >
            Edit profile
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        }
      />
      <CardBody className="flex flex-1 flex-col justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-indigo-700 text-lg font-bold text-white shadow-sm shadow-indigo-600/20">
            {getInitials(customer.firstName, customer.lastName)}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate text-base font-semibold text-slate-900">
                {formatFullName(customer.firstName, customer.lastName)}
              </h3>
              <Badge variant={STATUS_VARIANT[customer.status]} dot>
                {customer.status}
              </Badge>
            </div>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
              <span className="font-mono text-[11px] text-slate-600">
                {truncateId(customer.id)}
              </span>
              <button
                type="button"
                onClick={() => void copy(customer.id, "customerId")}
                title="Copy full customer UUID"
                className="rounded p-0.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                {copiedKey === "customerId" ? (
                  <Check className="h-3 w-3 text-emerald-600" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
              </button>
            </p>
          </div>
        </div>

        <div className="space-y-2.5 rounded-xl bg-slate-50 p-3.5 text-xs">
          <div className="flex items-center gap-2.5 text-slate-700">
            <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span className="truncate font-medium">{customer.email}</span>
          </div>
          <div className="flex items-center gap-2.5 text-slate-700">
            <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span className={customer.phoneNumber ? "font-medium" : "italic text-slate-400"}>
              {customer.phoneNumber ?? "No phone number added"}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 pt-3.5 text-[11px] text-slate-500">
          <span>Member since {formatDate(customer.createdAt)}</span>
          <span>Updated {formatDate(customer.updatedAt)}</span>
        </div>
      </CardBody>
    </Card>
  );
}
