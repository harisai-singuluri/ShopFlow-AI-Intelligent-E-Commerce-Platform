import type { Address } from "@/types/customer";

/**
 * Joins truthy CSS class names without bringing in an extra dependency.
 */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function getInitials(firstName?: string, lastName?: string): string {
  const f = firstName?.trim().charAt(0) ?? "";
  const l = lastName?.trim().charAt(0) ?? "";
  return (f + l).toUpperCase() || "SF";
}

export function formatFullName(firstName: string, lastName: string): string {
  return `${firstName} ${lastName}`.trim();
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "—";
  }
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "—";
  }
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function formatDurationSeconds(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function formatAddressSingleLine(address: Address): string {
  const parts = [
    address.streetLine1,
    address.streetLine2,
    address.city,
    `${address.state} ${address.postalCode}`.trim(),
    address.country,
  ].filter((part): part is string => Boolean(part && part.trim()));
  return parts.join(", ");
}

export function formatAddressMultiline(address: Address): string[] {
  const lines = [address.streetLine1];
  if (address.streetLine2?.trim()) {
    lines.push(address.streetLine2);
  }
  lines.push(`${address.city}, ${address.state} ${address.postalCode}`.trim());
  lines.push(address.country);
  return lines;
}

export function truncateId(id: string, head = 8, tail = 4): string {
  if (id.length <= head + tail + 3) {
    return id;
  }
  return `${id.slice(0, head)}…${id.slice(-tail)}`;
}

export function formatCurrency(amount: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export type StockLevel = "in_stock" | "low_stock" | "out_of_stock";

export const LOW_STOCK_THRESHOLD = 5;

export function getStockLevel(quantity: number): StockLevel {
  if (quantity <= 0) return "out_of_stock";
  if (quantity <= LOW_STOCK_THRESHOLD) return "low_stock";
  return "in_stock";
}
