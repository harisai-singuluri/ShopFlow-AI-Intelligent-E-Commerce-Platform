import { ShieldCheck, LockKeyhole, MapPin, ShoppingBag } from "lucide-react";
import type { ReactNode } from "react";

const HIGHLIGHTS = [
  {
    icon: LockKeyhole,
    title: "Private & Secure",
    description:
      "Your profile and saved addresses are protected by encrypted, owner-only access sessions.",
  },
  {
    icon: MapPin,
    title: "Effortless Address Book",
    description:
      "Save home, work, and billing locations and switch your default delivery address anytime.",
  },
  {
    icon: ShieldCheck,
    title: "Always Accurate Details",
    description:
      "Instant inline checks keep your contact info and postal details clean before you save.",
  },
] as const;

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-12">
      {/* Editorial Brand Panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-slate-950 p-10 text-white lg:col-span-5 lg:flex xl:p-14">
        <div className="bg-subtle-grid pointer-events-none absolute inset-0 opacity-60" />
        <div className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-indigo-600/20 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 -bottom-24 h-80 w-80 rounded-full bg-sky-500/12 blur-3xl" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 shadow-lg shadow-indigo-600/30">
            <ShoppingBag className="h-5 w-5 text-white" />
          </div>
          <div>
            <p className="text-base font-semibold tracking-tight text-white">
              ShopFlow
            </p>
            <p className="text-[11px] font-medium uppercase tracking-widest text-indigo-300">
              Customer Account
            </p>
          </div>
        </div>

        <div className="relative z-10 my-12 space-y-8">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-indigo-200">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Everything for your account in one place
            </span>
            <h1 className="text-3xl font-bold leading-tight tracking-tight text-white xl:text-4xl">
              Seamless account management, designed around you.
            </h1>
            <p className="max-w-md text-sm leading-relaxed text-slate-400">
              Keep your profile up to date, organize every shipping and billing
              address, and review your active sign-in session effortlessly.
            </p>
          </div>

          <div className="space-y-3.5">
            {HIGHLIGHTS.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="flex items-start gap-3.5 rounded-xl border border-white/8 bg-white/4 p-4 backdrop-blur-sm"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-500/20 text-indigo-300 ring-1 ring-inset ring-indigo-400/25">
                  <Icon className="h-4.5 w-4.5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
                    {description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs text-slate-500">
          © {new Date().getFullYear()} ShopFlow. All rights reserved.
        </p>
      </div>

      {/* Form Panel */}
      <div className="flex flex-col items-center justify-center bg-slate-50 px-4 py-10 sm:px-8 lg:col-span-7">
        <div className="mb-8 flex items-center gap-2.5 lg:hidden">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <ShoppingBag className="h-4.5 w-4.5" />
          </div>
          <span className="text-base font-semibold tracking-tight text-slate-900">
            ShopFlow
          </span>
        </div>
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}
