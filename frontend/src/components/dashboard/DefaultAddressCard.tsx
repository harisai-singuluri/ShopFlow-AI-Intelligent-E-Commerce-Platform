import Link from "next/link";
import { ArrowUpRight, MapPin, Star } from "lucide-react";
import type { Address } from "@/types/customer";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ROUTES } from "@/lib/config";
import { formatAddressMultiline, formatDate } from "@/lib/utils";

export function DefaultAddressCard({ address }: { address: Address | null }) {
  return (
    <Card className="flex h-full flex-col">
      <CardHeader
        title="Default Address"
        description="Primary delivery location"
        action={
          <Link
            href={ROUTES.addresses}
            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 transition hover:text-indigo-700"
          >
            Manage all
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        }
      />
      <CardBody className="flex flex-1 flex-col justify-between">
        {address ? (
          <>
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="indigo">
                  <Star className="h-3 w-3 fill-indigo-600 text-indigo-600" />
                  Default
                </Badge>
                <Badge
                  variant={
                    address.addressType === "SHIPPING" ? "sky" : "violet"
                  }
                >
                  {address.addressType}
                </Badge>
              </div>
              <address className="not-italic leading-relaxed text-slate-700">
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
            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 text-[11px] text-slate-500">
              <span>
                {address.city}, {address.country}
              </span>
              <span>Updated {formatDate(address.updatedAt)}</span>
            </div>
          </>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center py-6 text-center">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
              <MapPin className="h-5 w-5" />
            </div>
            <p className="text-sm font-semibold text-slate-900">
              No default address yet
            </p>
            <p className="mt-1 max-w-xs text-xs text-slate-500">
              Your first saved address is automatically set as your default.
            </p>
            <Link href={ROUTES.addresses} className="mt-4">
              <Button size="sm">Add Address</Button>
            </Link>
          </div>
        )}
      </CardBody>
    </Card>
  );
}
