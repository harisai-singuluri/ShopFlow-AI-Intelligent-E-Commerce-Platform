import Link from "next/link";
import { ArrowRight, MapPin, Star } from "lucide-react";
import type { Address } from "@/types/customer";
import { Card, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { ROUTES } from "@/lib/config";
import { formatDate } from "@/lib/utils";

export function RecentAddressesTable({ addresses }: { addresses: Address[] }) {
  const sorted = [...addresses]
    .sort((a, b) => {
      if (a.isDefault !== b.isDefault) return a.isDefault ? -1 : 1;
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    })
    .slice(0, 5);

  return (
    <Card className="overflow-hidden">
      <CardHeader
        title="Saved Addresses"
        description={`Showing ${sorted.length} of ${addresses.length} saved locations`}
        action={
          <Link
            href={ROUTES.addresses}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 transition hover:text-indigo-700"
          >
            Open Address Book
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        }
      />
      {sorted.length === 0 ? (
        <div className="p-6">
          <EmptyState
            icon={<MapPin className="h-5 w-5" />}
            title="No addresses saved yet"
            description="Add a shipping or billing address to populate your ShopFlow address book."
            action={
              <Link href={ROUTES.addresses}>
                <Button size="sm">Add First Address</Button>
              </Link>
            }
          />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-6 py-3">Street Address</th>
                <th className="px-4 py-3">City / Region</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-6 py-3 text-right">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sorted.map((address) => (
                <tr
                  key={address.id}
                  className="transition-colors hover:bg-slate-50/70"
                >
                  <td className="px-6 py-3.5">
                    <p className="font-medium text-slate-900">
                      {address.streetLine1}
                    </p>
                    {address.streetLine2 && (
                      <p className="text-xs text-slate-500">
                        {address.streetLine2}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-slate-600">
                    <p>
                      {address.city}, {address.state}
                    </p>
                    <p className="text-xs text-slate-400">
                      {address.postalCode} · {address.country}
                    </p>
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge
                      variant={
                        address.addressType === "SHIPPING" ? "sky" : "violet"
                      }
                    >
                      {address.addressType}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5">
                    {address.isDefault ? (
                      <Badge variant="indigo">
                        <Star className="h-3 w-3 fill-indigo-600 text-indigo-600" />
                        Default
                      </Badge>
                    ) : (
                      <span className="text-xs text-slate-400">Secondary</span>
                    )}
                  </td>
                  <td className="px-6 py-3.5 text-right text-xs text-slate-500 tabular-nums">
                    {formatDate(address.updatedAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
