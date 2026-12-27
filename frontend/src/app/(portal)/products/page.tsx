"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  LayoutGrid,
  Package,
  PackageCheck,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Table2,
  Trash2,
  Wallet,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useProducts } from "@/hooks/useProducts";
import { useToast } from "@/components/ui/ToastProvider";
import { ROUTES } from "@/lib/config";
import { cn, formatCurrency, formatDate, getStockLevel } from "@/lib/utils";
import type { Product, ProductRequest } from "@/types/product";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { StatCard } from "@/components/dashboard/StatCard";
import { ProductArtwork } from "@/components/products/ProductArtwork";
import { StockBadge } from "@/components/products/StockBadge";
import { ProductFormModal } from "@/components/products/ProductFormModal";

type StockFilter = "all" | "in_stock" | "low_stock" | "out_of_stock";
type ViewMode = "table" | "grid";

const PAGE_SIZE = 10;

export default function ProductsManagementPage() {
  const { session } = useAuth();
  const toast = useToast();
  const mode = session?.mode === "demo" ? "demo" : "live";

  const [page, setPage] = useState(0);
  const [sort, setSort] = useState("createdAt,desc");
  const [searchQuery, setSearchQuery] = useState("");
  const [stockFilter, setStockFilter] = useState<StockFilter>("all");
  const [viewMode, setViewMode] = useState<ViewMode>("table");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const {
    products,
    totalElements,
    totalPages,
    isLoading,
    error,
    refresh,
    createProduct,
    updateProduct,
    deleteProduct,
  } = useProducts({
    mode,
    token: session?.accessToken,
    page,
    size: PAGE_SIZE,
    sort,
  });

  const stats = useMemo(() => {
    let inStock = 0;
    let lowStock = 0;
    let inventoryValue = 0;
    for (const p of products) {
      const level = getStockLevel(p.availableQuantity);
      if (level === "in_stock") inStock += 1;
      if (level === "low_stock") lowStock += 1;
      inventoryValue += p.price * p.availableQuantity;
    }
    return { inStock, lowStock, inventoryValue };
  }, [products]);

  const filtered = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (stockFilter !== "all" && getStockLevel(p.availableQuantity) !== stockFilter) {
        return false;
      }
      if (!query) return true;
      return `${p.name} ${p.sku} ${p.description ?? ""}`
        .toLowerCase()
        .includes(query);
    });
  }, [products, searchQuery, stockFilter]);

  const handleSave = async (request: ProductRequest, productId?: string) => {
    if (productId) {
      await updateProduct(productId, request);
      toast.success("Product updated", `${request.name} has been saved.`);
    } else {
      await createProduct(request);
      toast.success("Product added", `${request.name} is now in the catalog.`);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingProduct) return;
    setIsDeleting(true);
    try {
      await deleteProduct(deletingProduct.id);
      toast.success("Product deleted", `Removed ${deletingProduct.sku}.`);
      setDeletingProduct(null);
    } catch (err) {
      toast.error(
        "Delete failed",
        err instanceof Error ? err.message : "Could not delete product.",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Product Catalog
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Create, edit, price, and track stock across your ShopFlow inventory.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link href={ROUTES.shop}>
            <Button variant="outline">
              <ExternalLink className="h-3.5 w-3.5" />
              View Storefront
            </Button>
          </Link>
          <Button
            variant="outline"
            onClick={() => void refresh()}
            disabled={isLoading}
            aria-label="Refresh products"
          >
            <RefreshCw className={cn("h-4 w-4", isLoading && "animate-spin")} />
          </Button>
          <Button
            onClick={() => {
              setEditingProduct(null);
              setModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Add Product
          </Button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Products"
          value={totalElements}
          hint="Items listed in catalog"
          icon={<Package className="h-5 w-5" />}
          accent="indigo"
        />
        <StatCard
          label="In Stock"
          value={stats.inStock}
          hint="Healthy availability on page"
          icon={<PackageCheck className="h-5 w-5" />}
          accent="emerald"
        />
        <StatCard
          label="Low Stock"
          value={stats.lowStock}
          hint="5 or fewer units left"
          icon={<AlertTriangle className="h-5 w-5" />}
          accent="amber"
        />
        <StatCard
          label="Page Stock Value"
          value={formatCurrency(stats.inventoryValue)}
          hint="Retail value of listed units"
          icon={<Wallet className="h-5 w-5" />}
          accent="sky"
        />
      </div>

      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name or SKU…"
              className="block w-full rounded-lg border border-slate-200 bg-slate-50/70 py-2 pr-8 pl-9 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-slate-400 hover:bg-slate-200/60 hover:text-slate-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { key: "all", label: "All" },
                { key: "in_stock", label: "In stock" },
                { key: "low_stock", label: "Low stock" },
                { key: "out_of_stock", label: "Out of stock" },
              ] as const
            ).map(({ key, label }) => (
              <button
                key={key}
                type="button"
                onClick={() => setStockFilter(key)}
                className={cn(
                  "rounded-lg px-2.5 py-1.5 text-xs font-medium transition",
                  stockFilter === key
                    ? "bg-slate-900 text-white shadow-xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900",
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2.5 lg:justify-end">
          <select
            aria-label="Sort products"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(0);
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-slate-300 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
          >
            <option value="createdAt,desc">Newest first</option>
            <option value="price,asc">Price: Low to High</option>
            <option value="price,desc">Price: High to Low</option>
            <option value="name,asc">Name: A to Z</option>
            <option value="availableQuantity,asc">Lowest stock first</option>
          </select>

          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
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
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
              className={cn(
                "rounded-md p-1.5 transition",
                viewMode === "grid"
                  ? "bg-white text-indigo-600 shadow-xs"
                  : "text-slate-500 hover:text-slate-700",
              )}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <Skeleton className="h-80 rounded-2xl" />
      ) : error ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50/70 px-6 py-14 text-center">
          <AlertCircle className="h-8 w-8 text-rose-600" />
          <h3 className="mt-3 text-sm font-semibold text-slate-900">
            Could not load products
          </h3>
          <p className="mt-1 max-w-md text-xs text-slate-600">{error}</p>
          <Button onClick={() => void refresh()} size="sm" className="mt-4">
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </Button>
        </div>
      ) : products.length === 0 ? (
        <EmptyState
          icon={<Package className="h-6 w-6" />}
          title="No products in your catalog yet"
          description="Add your first product to make it available in the ShopFlow storefront."
          action={
            <Button
              onClick={() => {
                setEditingProduct(null);
                setModalOpen(true);
              }}
            >
              <Plus className="h-4 w-4" />
              Add First Product
            </Button>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Search className="h-6 w-6" />}
          title="No products match your filters"
          description="Clear the search term or choose another availability filter."
          action={
            <Button
              variant="outline"
              onClick={() => {
                setSearchQuery("");
                setStockFilter("all");
              }}
            >
              Reset Filters
            </Button>
          }
        />
      ) : viewMode === "table" ? (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3">Product</th>
                  <th className="px-3 py-3">SKU</th>
                  <th className="px-3 py-3">Price</th>
                  <th className="px-3 py-3">Stock</th>
                  <th className="hidden px-3 py-3 2xl:table-cell">Updated</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((product) => (
                  <tr
                    key={product.id}
                    className="group transition-colors hover:bg-slate-50/70"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <ProductArtwork
                          sku={product.sku}
                          name={product.name}
                          size="thumb"
                        />
                        <div className="min-w-0 max-w-[210px] xl:max-w-xs">
                          <Link
                            href={ROUTES.productDetail(product.id)}
                            className="block truncate font-semibold text-slate-900 transition hover:text-indigo-600"
                          >
                            {product.name}
                          </Link>
                          {product.description && (
                            <p className="truncate text-xs text-slate-500">
                              {product.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3.5 font-mono text-xs text-slate-600">
                      {product.sku}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3.5 font-semibold text-slate-900 tabular-nums">
                      {formatCurrency(product.price)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3.5">
                      <StockBadge quantity={product.availableQuantity} showCount />
                    </td>
                    <td className="hidden whitespace-nowrap px-3 py-3.5 text-xs text-slate-500 tabular-nums 2xl:table-cell">
                      {formatDate(product.updatedAt)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingProduct(product);
                            setModalOpen(true);
                          }}
                          aria-label={`Edit ${product.name}`}
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-indigo-600"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingProduct(product)}
                          aria-label={`Delete ${product.name}`}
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

          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/40 px-6 py-3 text-xs text-slate-500">
              <span>
                Page <strong className="text-slate-700">{page + 1}</strong> of{" "}
                <strong className="text-slate-700">{totalPages}</strong> ·{" "}
                {totalElements} total items
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={page <= 0}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  disabled={page + 1 >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((product) => (
            <div
              key={product.id}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-xs transition hover:border-slate-300 hover:shadow-md"
            >
              <div>
                <div className="relative">
                  <ProductArtwork sku={product.sku} name={product.name} size="card" />
                  <div className="absolute top-3 right-3">
                    <StockBadge quantity={product.availableQuantity} />
                  </div>
                </div>
                <div className="px-1 pt-3.5">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    {product.sku}
                  </p>
                  <Link
                    href={ROUTES.productDetail(product.id)}
                    className="mt-1 line-clamp-1 text-sm font-semibold text-slate-900 hover:text-indigo-600"
                  >
                    {product.name}
                  </Link>
                  <p className="mt-1 text-lg font-bold text-slate-900 tabular-nums">
                    {formatCurrency(product.price)}
                  </p>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 px-1 pt-3 text-xs">
                <span className="text-slate-500 tabular-nums">
                  {product.availableQuantity} in stock
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProduct(product);
                      setModalOpen(true);
                    }}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-600"
                    aria-label={`Edit ${product.name}`}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingProduct(product)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    aria-label={`Delete ${product.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ProductFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        editingProduct={editingProduct}
        onSubmit={handleSave}
      />

      <ConfirmDialog
        open={Boolean(deletingProduct)}
        onClose={() => setDeletingProduct(null)}
        onConfirm={handleConfirmDelete}
        isLoading={isDeleting}
        title="Delete product?"
        confirmLabel="Delete Product"
        description={
          deletingProduct
            ? `Are you sure you want to remove "${deletingProduct.name}" (${deletingProduct.sku}) from the catalog? This cannot be undone.`
            : ""
        }
      />
    </div>
  );
}
