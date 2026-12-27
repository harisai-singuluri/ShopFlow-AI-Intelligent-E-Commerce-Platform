"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  PackageOpen,
  RefreshCw,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useProducts } from "@/hooks/useProducts";
import { ROUTES } from "@/lib/config";
import { cn, getStockLevel } from "@/lib/utils";
import type { DataMode } from "@/types/auth";
import { StorefrontHeader } from "@/components/products/StorefrontHeader";
import { StorefrontProductCard } from "@/components/products/StorefrontProductCard";
import { getProductCategory } from "@/components/products/ProductArtwork";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { SPRING_SNAPPY } from "@/components/ui/MotionPrimitives";
import { EmptyState } from "@/components/ui/EmptyState";

type StockFilter = "all" | "in_stock" | "low_stock" | "out_of_stock";

const PAGE_SIZE = 12;

export default function ShopPage() {
  const { session } = useAuth();
  const [explicitPreview, setExplicitPreview] = useState(false);
  const activeMode: DataMode =
    session?.mode === "demo" || explicitPreview ? "demo" : "live";

  const [page, setPage] = useState(0);
  const [sort, setSort] = useState("createdAt,desc");
  const [searchQuery, setSearchQuery] = useState("");
  const [stockFilter, setStockFilter] = useState<StockFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");

  const { products, totalElements, totalPages, isLoading, error, refresh } =
    useProducts({
      mode: activeMode,
      page,
      size: PAGE_SIZE,
      sort,
    });

  const categories = useMemo(() => {
    const unique = new Set<string>();
    for (const item of products) {
      unique.add(getProductCategory(item.sku, item.name));
    }
    return ["All", ...Array.from(unique).sort()];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      if (stockFilter !== "all" && getStockLevel(product.availableQuantity) !== stockFilter) {
        return false;
      }
      if (
        categoryFilter !== "All" &&
        getProductCategory(product.sku, product.name) !== categoryFilter
      ) {
        return false;
      }
      if (!query) return true;
      return `${product.name} ${product.sku} ${product.description ?? ""}`
        .toLowerCase()
        .includes(query);
    });
  }, [products, searchQuery, stockFilter, categoryFilter]);

  const hasFilters =
    searchQuery.trim().length > 0 ||
    stockFilter !== "all" ||
    categoryFilter !== "All";

  const clearFilters = () => {
    setSearchQuery("");
    setStockFilter("all");
    setCategoryFilter("All");
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <StorefrontHeader />

      {activeMode === "demo" && (
        <div className="border-b border-amber-200/80 bg-amber-50/90 px-4 py-2 text-center text-xs text-amber-900">
          <span className="font-semibold">Catalog Preview:</span> Browsing
          sample inventory stored locally in your browser.
          {session?.mode !== "demo" && (
            <button
              type="button"
              onClick={() => setExplicitPreview(false)}
              className="ml-2 font-semibold underline hover:text-amber-950"
            >
              Switch to live catalog
            </button>
          )}
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Hero Banner */}
        <section className="relative overflow-hidden rounded-3xl bg-neutral-950 px-6 py-10 text-white sm:px-10 sm:py-12">
          <div className="relative z-10 flex flex-col justify-between gap-10 lg:flex-row lg:items-center">
            <div className="max-w-xl space-y-4">
              <p className="text-xs font-medium uppercase tracking-widest text-neutral-400">
                ShopFlow Essentials
              </p>
              <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                Thoughtful gear for focused work and everyday life.
              </h1>
              <p className="max-w-lg text-sm leading-relaxed text-slate-300 sm:text-base">
                Browse live inventory, compare specs and stock availability, and
                keep your delivery details ready in your ShopFlow account.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a href="#catalog">
                  <Button size="lg">
                    Explore catalog
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </a>
                {session ? (
                  <Link href={ROUTES.products}>
                    <Button
                      variant="outline"
                      size="lg"
                      className="border-white/15 bg-white/8 text-white hover:border-white/25 hover:bg-white/15 hover:text-white"
                    >
                      Manage inventory
                    </Button>
                  </Link>
                ) : (
                  <Link href={ROUTES.login}>
                    <Button
                      variant="outline"
                      size="lg"
                      className="border-white/15 bg-white/8 text-white hover:border-white/25 hover:bg-white/15 hover:text-white"
                    >
                      Sign in to account
                    </Button>
                  </Link>
                )}
              </div>
            </div>

            {/* Featured Studio Preview Trio */}
            <div className="hidden shrink-0 items-center gap-3 lg:flex">
              {[
                { src: "/images/products/headphones.jpg", alt: "Wireless headphones" },
                { src: "/images/products/keyboard.jpg", alt: "Mechanical keyboard" },
                { src: "/images/products/monitor.jpg", alt: "4K reference monitor" },
              ].map((item, idx) => (
                <div
                  key={item.src}
                  className={cn(
                    "overflow-hidden rounded-2xl border border-white/15 bg-slate-100 shadow-2xl shadow-black/40 transition-transform duration-300 hover:-translate-y-1",
                    idx === 1 ? "h-48 w-40 -mt-5" : "h-40 w-32 mt-4 opacity-90",
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.src}
                    alt={item.alt}
                    className="h-full w-full object-cover object-center"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Catalog Toolbar */}
        <section id="catalog" className="mt-8 space-y-5 scroll-mt-24">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900">
                All Products
              </h2>
              <p className="mt-0.5 text-sm text-slate-500">
                {isLoading
                  ? "Loading catalog…"
                  : `${filteredProducts.length} of ${totalElements} items shown`}
              </p>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <div className="relative sm:w-72">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products or SKU…"
                  className="block w-full rounded-xl border border-slate-200 bg-white py-2 pr-8 pl-9 text-sm text-slate-900 placeholder:text-slate-400 shadow-2xs transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <select
                aria-label="Sort products"
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(0);
                }}
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-2xs transition hover:border-slate-300 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
              >
                <option value="createdAt,desc">Newest first</option>
                <option value="price,asc">Price: Low to High</option>
                <option value="price,desc">Price: High to Low</option>
                <option value="name,asc">Name: A to Z</option>
                <option value="availableQuantity,desc">Most in stock</option>
              </select>
            </div>
          </div>

          {/* Filter Pills */}
          {!error && products.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {categories.map((cat) => {
                  const selected = categoryFilter === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategoryFilter(cat)}
                      className={cn(
                        "relative rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                        selected
                          ? "text-white"
                          : "border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900",
                      )}
                    >
                      {selected && (
                        <motion.span
                          layoutId="shop-category-active"
                          transition={SPRING_SNAPPY}
                          className="absolute inset-0 rounded-full bg-slate-900 shadow-xs"
                          aria-hidden="true"
                        />
                      )}
                      <span className="relative z-10">{cat}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { value: "all", label: "All stock" },
                    { value: "in_stock", label: "In stock" },
                    { value: "low_stock", label: "Low stock" },
                    { value: "out_of_stock", label: "Out of stock" },
                  ] as const
                ).map(({ value, label }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setStockFilter(value)}
                    className={cn(
                      "rounded-lg px-2.5 py-1 text-xs font-medium transition",
                      stockFilter === value
                        ? "bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-200"
                        : "text-slate-500 hover:bg-slate-100 hover:text-slate-800",
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Product Grid */}
          {isLoading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-3"
                >
                  <Skeleton className="aspect-[4/3] w-full rounded-xl" />
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-6 w-24" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-slate-200 bg-white px-6 py-16 text-center shadow-xs">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
                <AlertCircle className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-slate-900">
                Catalog is currently unavailable
              </h3>
              <p className="mt-1.5 max-w-md text-sm text-slate-500">{error}</p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <Button variant="outline" onClick={() => void refresh()}>
                  <RefreshCw className="h-4 w-4" />
                  Try again
                </Button>
                <Button onClick={() => setExplicitPreview(true)}>
                  <Sparkles className="h-4 w-4" />
                  Browse sample catalog
                </Button>
              </div>
            </div>
          ) : products.length === 0 ? (
            <EmptyState
              icon={<PackageOpen className="h-6 w-6" />}
              title="No products published yet"
              description="Once items are added to the catalog, they will appear here for browsing."
              action={
                session ? (
                  <Link href={ROUTES.products}>
                    <Button>Add first product</Button>
                  </Link>
                ) : (
                  <Button onClick={() => setExplicitPreview(true)}>
                    Browse sample catalog
                  </Button>
                )
              }
            />
          ) : filteredProducts.length === 0 ? (
            <EmptyState
              icon={<Search className="h-6 w-6" />}
              title="No matching products"
              description="Try adjusting your search keywords, category, or availability filter."
              action={
                hasFilters ? (
                  <Button variant="outline" onClick={clearFilters}>
                    Clear filters
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredProducts.map((product) => (
                <StorefrontProductCard
                  key={product.id}
                  product={product}
                  preview={activeMode === "demo" && session?.mode !== "demo"}
                />
              ))}
            </div>
          )}

          {/* Pagination */}
          {!isLoading && !error && totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 0}
                onClick={() => {
                  setPage((p) => Math.max(0, p - 1));
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>
              <span className="px-3 text-xs font-medium text-slate-600 tabular-nums">
                Page {page + 1} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page + 1 >= totalPages}
                onClick={() => {
                  setPage((p) => p + 1);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </section>
      </main>

      <footer className="mt-16 border-t border-slate-200/80 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} ShopFlow. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link href={ROUTES.shop} className="hover:text-slate-900">
              Catalog
            </Link>
            <Link href={ROUTES.dashboard} className="hover:text-slate-900">
              Account
            </Link>
            <Link href={ROUTES.addresses} className="hover:text-slate-900">
              Addresses
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
