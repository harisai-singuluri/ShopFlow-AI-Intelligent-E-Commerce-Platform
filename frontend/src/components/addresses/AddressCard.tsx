"use client";

import { Check, Copy, Pencil, Star, Trash2 } from "lucide-react";
import type { Address } from "@/types/customer";
import { Badge } from "@/components/ui/Badge";
import { cn, formatAddressMultiline, formatAddressSingleLine, formatDate } from "@/lib/utils";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";

interface AddressCardProps {
  address: Address;
  onEdit: (address: Address) => void;
  onDelete: (address: Address) => void;
  onSetDefault: (address: Address) => void;
  isUpdatingDefault: boolean;
}

export function AddressCard({
  address,
  onEdit,
  onDelete,
  onSetDefault,
  isUpdatingDefault,
}: AddressCardProps) {
  const { copiedKey, copy } = useCopyToClipboard();

  return (
    <div
      className={cn(
        "group relative flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-xs transition-all duration-150 hover:shadow-md hover:shadow-slate-900/5",
        address.isDefault
          ? "border-indigo-200 ring-1 ring-inset ring-indigo-100"
          : "border-slate-200/80 hover:border-slate-300",
      )}
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant={address.addressType === "SHIPPING" ? "sky" : "violet"}>
              {address.addressType}
            </Badge>
            {address.isDefault && (
              <Badge variant="indigo">
                <Star className="h-3 w-3 fill-indigo-600 text-indigo-600" />
                Default
              </Badge>
            )}
          </div>
          <span className="font-mono text-[10px] text-slate-400">
            #{address.id.slice(0, 6)}
          </span>
        </div>

        <address className="mt-4 not-italic leading-relaxed">
          {formatAddressMultiline(address).map((line, index) => (
            <p
              key={index}
              className={
                index === 0
                  ? "text-sm font-semibold text-slate-900"
                  : "text-sm text-slate-600"
              }
            >
              {line}
            </p>
          ))}
        </address>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3.5">
        <span className="text-[11px] text-slate-400 tabular-nums">
          Updated {formatDate(address.updatedAt)}
        </span>

        <div className="flex items-center gap-1">
          {!address.isDefault && (
            <button
              type="button"
              onClick={() => onSetDefault(address)}
              disabled={isUpdatingDefault}
              title="Set as default address"
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-indigo-600 transition hover:bg-indigo-50 disabled:opacity-50"
            >
              <Star className="h-3.5 w-3.5" />
              Set default
            </button>
          )}
          <button
            type="button"
            onClick={() => void copy(formatAddressSingleLine(address), address.id)}
            title="Copy formatted address"
            aria-label="Copy formatted address"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            {copiedKey === address.id ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
          </button>
          <button
            type="button"
            onClick={() => onEdit(address)}
            title="Edit address"
            aria-label="Edit address"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-indigo-600"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(address)}
            title="Delete address"
            aria-label="Delete address"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
