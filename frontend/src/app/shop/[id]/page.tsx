"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Clock,
  Copy,
  Package,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { productService } from "@/services/product.service";
import { ROUTES } from "@/lib/config";
import { formatCurrency, formatDate } from "@/lib/utils";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";
import type { Product } from "@/types/product";
import { StorefrontHeader } from "@/components/products/StorefrontHeader";
import { ProductArtwork } from "@/components/products/ProductArtwork";
import { StockBadge } from "@/components/products/StockBadge";
import { StorefrontProductCard } from "@/components/products/StorefrontProductCard";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";

function ProductDetailContent() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const productId = params?.id;
  const previewParam = searchParams.get("preview") === "1";
  const { session } = useAuth();
  const mode = session?.mode === "demo" || previewParam ? "demo" : "live";
  const { copiedKey, copy } = useCopyToClipboard();

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [resolvedMode, setResolvedMode] = useState(mode);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!productId) return;
    let active = true;

    async function load() {
      setIsLoading(true);
      setError(null);
      try {
        const data = await productService.getById(productId, mode);
        if (!active) return;
        setProduct(data);
        setResolvedMode(mode);
        const page = await productService.list({ page: 0, size: 5 }, mode);
        if (active) {
          setRelated(page.content.filter((item) => item.id !== productId).slice(0, 4));
        }
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Product not found.");
      } finally {
        if (active) setIsLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [productId, mode]);

  const loadSampleProduct = async () => {
    if (!productId) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await productService.getById(productId, "demo");
      setProduct(data);
      setResolvedMode("demo");
      const page = await productService.list({ page: 0, size: 5 }, "demo");
      setRelated(page.content.filter((item) => item.id !== productId).slice(0, 4));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Product not found.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <StorefrontHeader />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center gap-2 text-xs text-slate-500">
          <Link
            href={ROUTES.shop}
            className="inline-flex items-center gap-1 font-medium text-slate-600 transition hover:text-indigo-600"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to catalog
          </Link>
          {product && (
            <>
              <span>/</span>
              <span className="truncate text-slate-400">{product.name}</span>
            </>
          )}
        </div>

        {isLoading ? (
          <div className="grid gap-8 lg:grid-cols-12">
            <Skeleton className="aspect-square rounded-3xl lg:col-span-6" />
            <div className="space-y-4 lg:col-span-6">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-10 w-3/4" />
              <Skeleton className="h-8 w-36" />
              <Skeleton className="h-28 w-full" />
            </div>
          </div>
        ) : error || !product ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-slate-200 bg-white px-6 py-16 text-center shadow-xs">
            <AlertCircle className="h-8 w-8 text-rose-600" />
            <h1 className="mt-3 text-lg font-semibold text-slate-900">
              We couldn&apos;t load this product
            </h1>
            <p className="mt-1 max-w-md text-sm text-slate-500">
              {error ?? "This item may have been removed from the catalog."}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href={ROUTES.shop}>
                <Button variant="outline">Back to catalog</Button>
              </Link>
              {resolvedMode !== "demo" && (
                <Button onClick={() => void loadSampleProduct()}>
                  View sample item
                </Button>
              )}
            </div>
          </div>
        ) : (
          <>
            <div className="grid gap-8 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-8 lg:grid-cols-12 lg:gap-12">
              {/* Visual Panel */}
              <div className="lg:col-span-6">
                <ProductArtwork sku={product.sku} name={product.name} size="hero" />
              </div>

              {/* Product Details */}
              <div className="flex flex-col justify-between lg:col-span-6">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <StockBadge quantity={product.availableQuantity} showCount />
                    <button
                      type="button"
                      onClick={() => void copy(product.sku, "sku")}
                      className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-[11px] font-medium text-slate-600 transition hover:bg-slate-200/70"
                    >
                      {product.sku}
                      {copiedKey === "sku" ? (
                        <Check className="h-3 w-3 text-emerald-600" />
                      ) : (
                        <Copy className="h-3 w-3 text-slate-400" />
                      )}
                    </button>
                  </div>

                  <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                    {product.name}
                  </h1>

                  <p className="mt-4 text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
                    {formatCurrency(product.price)}
                  </p>

                  <p className="mt-5 text-sm leading-relaxed text-slate-600">
                    {product.description ??
                      "No detailed description has been added for this item yet."}
                  </p>

                  {/* Purchase Action — Honest Coming Soon */}
                  <div className="mt-8 space-y-3">
                    <Button size="lg" disabled className="w-full justify-center">
                      <ShoppingBag className="h-4 w-4" />
                      Add to Bag — Ordering Coming Soon
                    </Button>
                    <p className="text-center text-xs text-slate-500">
                      Cart and checkout are on our roadmap. You can keep your{" "}
                      <Link
                        href={ROUTES.addresses}
                        className="font-medium text-indigo-600 hover:underline"
                      >
                        shipping addresses
                      </Link>{" "}
                      ready in your account.
                    </p>
                  </div>
                </div>

                <div className="mt-8 grid gap-3 border-t border-slate-100 pt-6 sm:grid-cols-3">
                  <div className="flex items-start gap-2.5 text-xs">
                    <Package className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                    <div>
                      <p className="font-semibold text-slate-800">Inventory</p>
                      <p className="text-slate-500 tabular-nums">
                        {product.availableQuantity} units
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5 text-xs">
                    <Truck className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                    <div>
                      <p className="font-semibold text-slate-800">Delivery</p>
                      <p className="text-slate-500">Saved addresses ready</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5 text-xs">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                    <div>
                      <p className="font-semibold text-slate-800">Updated</p>
                      <p className="text-slate-500 tabular-nums">
                        {formatDate(product.updatedAt)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {related.length > 0 && (
              <section className="mt-14">
                <div className="mb-5 flex items-center justify-between">
                  <h2 className="text-lg font-bold tracking-tight text-slate-900">
                    More in the catalog
                  </h2>
                  <Link
                    href={ROUTES.shop}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                  >
                    View all
                  </Link>
                </div>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {related.map((item) => (
                    <StorefrontProductCard
                      key={item.id}
                      product={item}
                      preview={resolvedMode === "demo" && session?.mode !== "demo"}
                    />
                  ))}
                </div>
              </section>
            )}

            <p className="mt-8 flex items-center justify-center gap-1.5 text-xs text-slate-400">
              <Clock className="h-3.5 w-3.5" />
              Listed {formatDate(product.createdAt)}
            </p>
          </>
        )}
      </main>
    </div>
  );
}

export default function ProductDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50">
          <StorefrontHeader />
          <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <Skeleton className="h-96 rounded-3xl" />
          </main>
        </div>
      }
    >
      <ProductDetailContent />
    </Suspense>
  );
}
