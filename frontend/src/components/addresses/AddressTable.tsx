"use client";

import { ArrowUpDown, ChevronLeft, ChevronRight, Pencil, Star, Trash2 } from "lucide-react";
import type { Address } from "@/types/customer";
import { Badge } from "@/components/ui/Badge";
import { formatDate } from "@/lib/utils";

export type AddressSortKey = "default" | "updated" | "city";

interface AddressTableProps {
  addresses: Address[];
  sortBy: AddressSortKey;
  onSortChange: (key: AddressSortKey) => void;
  page: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  onEdit: (address: Address) => void;
  onDelete: (address: Address) => void;
  onSetDefault: (address: Address) => void;
  updatingDefaultId: string | null;
}

export function AddressTable({
  addresses,
  sortBy,
  onSortChange,
  page,
  pageSize,
  totalItems,
  onPageChange,
  onEdit,
  onDelete,
  onSetDefault,
  updatingDefaultId,
}: AddressTableProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const start = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(totalItems, page * pageSize);

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-6 py-3">Address</th>
              <th className="px-4 py-3">
                <button
                  type="button"
                  onClick={() => onSortChange("city")}
                  className="inline-flex items-center gap-1 uppercase transition hover:text-slate-800"
                >
                  City / Postal
                  <ArrowUpDown
                    className={
                      sortBy === "city"
                        ? "h-3 w-3 text-indigo-600"
                        : "h-3 w-3 opacity-50"
                    }
                  />
                </button>
              </th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">
                <button
                  type="button"
                  onClick={() => onSortChange("default")}
                  className="inline-flex items-center gap-1 uppercase transition hover:text-slate-800"
                >
                  Priority
                  <ArrowUpDown
                    className={
                      sortBy === "default"
                        ? "h-3 w-3 text-indigo-600"
                        : "h-3 w-3 opacity-50"
                    }
                  />
                </button>
              </th>
              <th className="px-4 py-3">
                <button
                  type="button"
                  onClick={() => onSortChange("updated")}
                  className="inline-flex items-center gap-1 uppercase transition hover:text-slate-800"
                >
                  Updated
                  <ArrowUpDown
                    className={
                      sortBy === "updated"
                        ? "h-3 w-3 text-indigo-600"
                        : "h-3 w-3 opacity-50"
                    }
                  />
                </button>
              </th>
              <th className="px-6 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {addresses.map((address) => (
              <tr
                key={address.id}
                className="transition-colors hover:bg-slate-50/70"
              >
                <td className="px-6 py-4">
                  <p className="font-medium text-slate-900">
                    {address.streetLine1}
                  </p>
                  {address.streetLine2 && (
                    <p className="text-xs text-slate-500">
                      {address.streetLine2}
                    </p>
                  )}
                </td>
                <td className="px-4 py-4 text-slate-600">
                  <p>
                    {address.city}, {address.state}
                  </p>
                  <p className="text-xs text-slate-400">
                    {address.postalCode} · {address.country}
                  </p>
                </td>
                <td className="px-4 py-4">
                  <Badge
                    variant={
                      address.addressType === "SHIPPING" ? "sky" : "violet"
                    }
                  >
                    {address.addressType}
                  </Badge>
                </td>
                <td className="px-4 py-4">
                  {address.isDefault ? (
                    <Badge variant="indigo">
                      <Star className="h-3 w-3 fill-indigo-600 text-indigo-600" />
                      Default
                    </Badge>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSetDefault(address)}
                      disabled={updatingDefaultId === address.id}
                      className="text-xs font-medium text-slate-500 transition hover:text-indigo-600 disabled:opacity-50"
                    >
                      {updatingDefaultId === address.id
                        ? "Updating…"
                        : "Make default"}
                    </button>
                  )}
                </td>
                <td className="px-4 py-4 text-xs text-slate-500 tabular-nums">
                  {formatDate(address.updatedAt)}
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => onEdit(address)}
                      aria-label="Edit address"
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-indigo-600"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(address)}
                      aria-label="Delete address"
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/40 px-6 py-3 text-xs text-slate-500">
        <span>
          Showing <span className="font-semibold text-slate-700">{start}</span>–
          <span className="font-semibold text-slate-700">{end}</span> of{" "}
          <span className="font-semibold text-slate-700">{totalItems}</span>{" "}
          addresses
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            aria-label="Previous page"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="px-2 font-medium text-slate-700 tabular-nums">
            {page} / {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            aria-label="Next page"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
