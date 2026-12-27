"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  LayoutGrid,
  MapPin,
  Plus,
  RefreshCw,
  Search,
  Table2,
  X,
} from "lucide-react";
import { useAddresses } from "@/hooks/useAddresses";
import { useToast } from "@/components/ui/ToastProvider";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { AddressCard } from "@/components/addresses/AddressCard";
import {
  AddressTable,
  type AddressSortKey,
} from "@/components/addresses/AddressTable";
import { AddressFormModal } from "@/components/addresses/AddressFormModal";
import type { Address, AddressRequest, AddressType } from "@/types/customer";
import { cn } from "@/lib/utils";

type FilterType = "ALL" | AddressType | "DEFAULT";
type ViewMode = "grid" | "table";

const PAGE_SIZE = 6;

export default function AddressesPage() {
  const {
    addresses,
    isLoading,
    error,
    refresh,
    createAddress,
    updateAddress,
    deleteAddress,
    setAsDefault,
  } = useAddresses();
  const toast = useToast();

  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<FilterType>("ALL");
  const [sortBy, setSortBy] = useState<AddressSortKey>("default");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [page, setPage] = useState(1);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [addressToDelete, setAddressToDelete] = useState<Address | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [updatingDefaultId, setUpdatingDefaultId] = useState<string | null>(null);

  const counts = useMemo(
    () => ({
      ALL: addresses.length,
      SHIPPING: addresses.filter((a) => a.addressType === "SHIPPING").length,
      BILLING: addresses.filter((a) => a.addressType === "BILLING").length,
      DEFAULT: addresses.filter((a) => a.isDefault).length,
    }),
    [addresses],
  );

  const filteredAndSorted = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const filtered = addresses.filter((address) => {
      if (filterType === "DEFAULT" && !address.isDefault) return false;
      if (
        (filterType === "SHIPPING" || filterType === "BILLING") &&
        address.addressType !== filterType
      ) {
        return false;
      }
      if (!query) return true;
      return [
        address.streetLine1,
        address.streetLine2 ?? "",
        address.city,
        address.state,
        address.postalCode,
        address.country,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query);
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "default") {
        if (a.isDefault !== b.isDefault) return a.isDefault ? -1 : 1;
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      }
      if (sortBy === "city") {
        return a.city.localeCompare(b.city);
      }
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
  }, [addresses, searchQuery, filterType, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredAndSorted.slice(start, start + PAGE_SIZE);
  }, [filteredAndSorted, safePage]);

  const openCreateModal = () => {
    setEditingAddress(null);
    setIsModalOpen(true);
  };

  const openEditModal = (address: Address) => {
    setEditingAddress(address);
    setIsModalOpen(true);
  };

  const handleSave = async (request: AddressRequest, addressId?: string) => {
    if (addressId) {
      await updateAddress(addressId, request);
      toast.success("Address updated", "Changes saved successfully.");
    } else {
      await createAddress(request);
      toast.success("Address added", "New location saved to your address book.");
    }
  };

  const handleConfirmDelete = async () => {
    if (!addressToDelete) return;
    setIsDeleting(true);
    try {
      await deleteAddress(addressToDelete.id);
      toast.success("Address deleted", "Removed from your address book.");
      setAddressToDelete(null);
    } catch (err) {
      toast.error(
        "Delete failed",
        err instanceof Error ? err.message : "Could not delete address.",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSetDefault = async (address: Address) => {
    setUpdatingDefaultId(address.id);
    try {
      await setAsDefault(address);
      toast.success(
        "Default address updated",
        `${address.streetLine1}, ${address.city} is now your default.`,
      );
    } catch (err) {
      toast.error(
        "Could not update default",
        err instanceof Error ? err.message : undefined,
      );
    } finally {
      setUpdatingDefaultId(null);
    }
  };

  const hasActiveFilters = searchQuery.trim().length > 0 || filterType !== "ALL";

  return (
    <div className="animate-fade-in space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Address Book
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Create, edit, search, and set default shipping or billing addresses.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            onClick={() => void refresh()}
            disabled={isLoading}
            aria-label="Refresh addresses"
          >
            <RefreshCw className={cn("h-4 w-4", isLoading && "animate-spin")} />
            <span className="hidden sm:inline">Refresh</span>
          </Button>
          <Button onClick={openCreateModal}>
            <Plus className="h-4 w-4" />
            Add Address
          </Button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          {/* Search Input */}
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search street, city, postal code…"
              className="block w-full rounded-lg border border-slate-200 bg-slate-50/70 py-2 pr-8 pl-9 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setPage(1);
                }}
                aria-label="Clear search"
                className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-slate-400 hover:bg-slate-200/60 hover:text-slate-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Filter Chips */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { key: "ALL", label: "All" },
                { key: "SHIPPING", label: "Shipping" },
                { key: "BILLING", label: "Billing" },
                { key: "DEFAULT", label: "Default" },
              ] as const
            ).map(({ key, label }) => {
              const active = filterType === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setFilterType(key);
                    setPage(1);
                  }}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition",
                    active
                      ? "bg-slate-900 text-white shadow-xs"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900",
                  )}
                >
                  {label}
                  <span
                    className={cn(
                      "rounded-md px-1.5 py-0.5 text-[10px] tabular-nums",
                      active
                        ? "bg-white/20 text-white"
                        : "bg-white text-slate-500",
                    )}
                  >
                    {counts[key]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Sort + View Toggle */}
        <div className="flex items-center justify-between gap-2.5 lg:justify-end">
          <select
            aria-label="Sort addresses"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as AddressSortKey)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-slate-300 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
          >
            <option value="default">Sort: Default first</option>
            <option value="updated">Sort: Recently updated</option>
            <option value="city">Sort: City (A–Z)</option>
          </select>

          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="Card grid view"
              className={cn(
                "rounded-md p-1.5 transition",
                viewMode === "grid"
                  ? "bg-white text-indigo-600 shadow-xs"
                  : "text-slate-500 hover:text-slate-700",
              )}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              aria-label="Table view"
              className={cn(
                "rounded-md p-1.5 transition",
                viewMode === "table"
                  ? "bg-white text-indigo-600 shadow-xs"
                  : "text-slate-500 hover:text-slate-700",
              )}
            >
              <Table2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Content Area */}
      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-48 rounded-2xl" />
          ))}
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50/70 px-6 py-12 text-center">
          <AlertCircle className="h-8 w-8 text-rose-600" />
          <h3 className="mt-3 text-sm font-semibold text-slate-900">
            Could not load addresses
          </h3>
          <p className="mt-1 max-w-md text-xs text-slate-600">{error}</p>
          <Button onClick={() => void refresh()} size="sm" className="mt-4">
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </Button>
        </div>
      ) : addresses.length === 0 ? (
        <EmptyState
          icon={<MapPin className="h-6 w-6" />}
          title="Your address book is empty"
          description="Add your first shipping or billing address. It will automatically be set as your default."
          action={
            <Button onClick={openCreateModal}>
              <Plus className="h-4 w-4" />
              Add First Address
            </Button>
          }
        />
      ) : filteredAndSorted.length === 0 ? (
        <EmptyState
          icon={<Search className="h-6 w-6" />}
          title="No addresses match your filters"
          description="Try clearing your search term or switching back to the All filter."
          action={
            hasActiveFilters ? (
              <Button
                variant="outline"
                onClick={() => {
                  setSearchQuery("");
                  setFilterType("ALL");
                  setPage(1);
                }}
              >
                Reset Filters
              </Button>
            ) : undefined
          }
        />
      ) : viewMode === "grid" ? (
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {paginated.map((address) => (
              <AddressCard
                key={address.id}
                address={address}
                onEdit={openEditModal}
                onDelete={setAddressToDelete}
                onSetDefault={(addr) => void handleSetDefault(addr)}
                isUpdatingDefault={updatingDefaultId === address.id}
              />
            ))}
          </div>
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <span className="px-2 text-xs font-medium text-slate-600 tabular-nums">
                Page {safePage} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
              </Button>
            </div>
          )}
        </div>
      ) : (
        <AddressTable
          addresses={paginated}
          sortBy={sortBy}
          onSortChange={setSortBy}
          page={safePage}
          pageSize={PAGE_SIZE}
          totalItems={filteredAndSorted.length}
          onPageChange={setPage}
          onEdit={openEditModal}
          onDelete={setAddressToDelete}
          onSetDefault={(addr) => void handleSetDefault(addr)}
          updatingDefaultId={updatingDefaultId}
        />
      )}

      {/* Create / Edit Modal */}
      <AddressFormModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        editingAddress={editingAddress}
        hasExistingAddresses={addresses.length > 0}
        onSubmit={handleSave}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(addressToDelete)}
        onClose={() => setAddressToDelete(null)}
        onConfirm={handleConfirmDelete}
        isLoading={isDeleting}
        title="Delete address?"
        confirmLabel="Delete Address"
        description={
          addressToDelete
            ? `Are you sure you want to permanently remove "${addressToDelete.streetLine1}, ${addressToDelete.city}" from your saved addresses?`
            : ""
        }
      />
    </div>
  );
}
