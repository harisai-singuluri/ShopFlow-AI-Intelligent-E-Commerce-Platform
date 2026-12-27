import { Badge } from "@/components/ui/Badge";
import { getStockLevel } from "@/lib/utils";

export function StockBadge({
  quantity,
  showCount = false,
}: {
  quantity: number;
  showCount?: boolean;
}) {
  const level = getStockLevel(quantity);

  if (level === "out_of_stock") {
    return (
      <Badge variant="rose" dot>
        Out of stock
      </Badge>
    );
  }

  if (level === "low_stock") {
    return (
      <Badge variant="amber" dot>
        {showCount ? `Only ${quantity} left` : "Low stock"}
      </Badge>
    );
  }

  return (
    <Badge variant="emerald" dot>
      {showCount ? `In stock (${quantity})` : "In stock"}
    </Badge>
  );
}
