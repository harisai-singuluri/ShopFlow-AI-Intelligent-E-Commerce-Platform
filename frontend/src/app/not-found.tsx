import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ROUTES } from "@/lib/config";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100">
        <Compass className="h-7 w-7" />
      </div>
      <p className="font-mono text-xs font-semibold uppercase tracking-widest text-indigo-600">
        404 · Not Found
      </p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
        This page does not exist
      </h1>
      <p className="mt-2 max-w-sm text-sm text-slate-500">
        The page you requested isn&apos;t available in your ShopFlow account.
      </p>
      <Link href={ROUTES.dashboard} className="mt-6">
        <Button>
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Button>
      </Link>
    </div>
  );
}
