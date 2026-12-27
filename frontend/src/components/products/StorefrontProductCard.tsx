"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import type { Product } from "@/types/product";
import { ROUTES } from "@/lib/config";
import { formatCurrency } from "@/lib/utils";
import { ProductArtwork } from "@/components/products/ProductArtwork";
import { StockBadge } from "@/components/products/StockBadge";

export function StorefrontProductCard({
  product,
  preview = false,
}: {
  product: Product;
  preview?: boolean;
}) {
  const href = preview
    ? `${ROUTES.productDetail(product.id)}?preview=1`
    : ROUTES.productDetail(product.id);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -3 }}
    >
    <Link
      href={href}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-3 shadow-xs transition-colors transition-shadow duration-200 hover:border-slate-300 hover:shadow-lg hover:shadow-slate-900/6"
    >
      <div className="relative">
        <ProductArtwork sku={product.sku} name={product.name} size="card" />
        <div className="absolute top-3 right-3">
          <StockBadge quantity={product.availableQuantity} />
        </div>
      </div>

      <div className="flex flex-1 flex-col px-1.5 pt-4 pb-1.5">
        <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-slate-400">
          {product.sku}
        </p>
        <h3 className="mt-1 line-clamp-2 text-[15px] font-semibold leading-snug text-slate-900 transition-colors group-hover:text-indigo-700">
          {product.name}
        </h3>
        {product.description && (
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
            {product.description}
          </p>
        )}

        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <div>
            <p className="text-lg font-bold tracking-tight text-slate-900 tabular-nums">
              {formatCurrency(product.price)}
            </p>
            <p className="text-[11px] text-slate-400 tabular-nums">
              {product.availableQuantity > 0
                ? `${product.availableQuantity} available`
                : "Currently unavailable"}
            </p>
          </div>
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition-colors group-hover:bg-indigo-600 group-hover:text-white">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </Link>
    </motion.div>
  );
}
