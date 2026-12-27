import Link from "next/link";
import { ArrowLeft, ShoppingBag } from "lucide-react";
import type { ReactNode } from "react";
import { ROUTES } from "@/lib/config";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-12">
      {/* Left: Editorial product showcase */}
      <div className="relative hidden overflow-hidden bg-neutral-100 lg:col-span-6 lg:block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/products/desk-mat.jpg"
          alt="Curated workspace essentials from ShopFlow"
          className="h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/80 via-neutral-950/20 to-neutral-950/10" />

        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-10">
          <Link
            href={ROUTES.shop}
            className="inline-flex items-center gap-2.5 text-neutral-900 transition hover:opacity-80"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-950 text-white">
              <ShoppingBag className="h-4.5 w-4.5" />
            </span>
            <span className="text-base font-semibold tracking-tight">
              ShopFlow
            </span>
          </Link>

          <Link
            href={ROUTES.shop}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3.5 py-1.5 text-xs font-medium text-neutral-800 shadow-xs backdrop-blur-xs transition hover:bg-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to store
          </Link>
        </div>

        <div className="absolute inset-x-0 bottom-0 p-10 text-white">
          <p className="max-w-md text-2xl font-semibold leading-snug tracking-tight">
            Thoughtfully made essentials for your desk and daily carry.
          </p>
          <p className="mt-3 text-xs text-white/75">
            © {new Date().getFullYear()} ShopFlow
          </p>
        </div>
      </div>

      {/* Right: Clean white auth surface */}
      <div className="flex min-h-screen flex-col justify-between bg-white px-6 py-8 sm:px-12 lg:col-span-6 lg:px-16">
        <div className="flex items-center justify-between lg:hidden">
          <Link href={ROUTES.shop} className="inline-flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-neutral-950 text-white">
              <ShoppingBag className="h-4 w-4" />
            </span>
            <span className="text-sm font-semibold tracking-tight text-neutral-900">
              ShopFlow
            </span>
          </Link>
          <Link
            href={ROUTES.shop}
            className="text-xs font-medium text-neutral-600 hover:text-neutral-900"
          >
            Back to store
          </Link>
        </div>

        <div className="mx-auto my-auto w-full max-w-sm py-10">{children}</div>

        <div className="flex items-center justify-between text-xs text-neutral-400">
          <span>ShopFlow Account</span>
          <Link href={ROUTES.shop} className="transition hover:text-neutral-700">
            Browse catalog
          </Link>
        </div>
      </div>
    </div>
  );
}
