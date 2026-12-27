import { beforeEach, describe, expect, it } from "vitest";
import { validateProductForm } from "@/lib/validation";
import { formatCurrency, getStockLevel } from "@/lib/utils";
import { demoProductsStore } from "@/lib/demo-products";

describe("validateProductForm", () => {
  it("requires sku, name, price, and quantity", () => {
    const errors = validateProductForm({
      sku: "  ",
      name: "",
      price: "",
      availableQuantity: "",
    });
    expect(errors.sku).toBe("SKU is required");
    expect(errors.name).toBe("Product name is required");
    expect(errors.price).toBe("Price is required");
    expect(errors.availableQuantity).toBe("Enter a whole number");
  });

  it("rejects more than 2 decimals or negative values", () => {
    const badPrice = validateProductForm({
      sku: "ABC-1",
      name: "Item",
      price: "12.999",
      availableQuantity: "5",
    });
    expect(badPrice.price).toBe("Up to 10 digits and 2 decimal places");

    const badQty = validateProductForm({
      sku: "ABC-1",
      name: "Item",
      price: "12.50",
      availableQuantity: "2.5",
    });
    expect(badQty.availableQuantity).toBe("Enter a whole number");
  });

  it("accepts a valid product payload", () => {
    const errors = validateProductForm({
      sku: "AUD-100",
      name: "Reference Headphones",
      description: "Clean acoustic profile.",
      price: "299.99",
      availableQuantity: "12",
    });
    expect(Object.keys(errors)).toHaveLength(0);
  });
});

describe("product formatting helpers", () => {
  it("formats USD currency with 2 decimal places", () => {
    expect(formatCurrency(149.5)).toBe("$149.50");
    expect(formatCurrency(0)).toBe("$0.00");
  });

  it("classifies stock thresholds", () => {
    expect(getStockLevel(0)).toBe("out_of_stock");
    expect(getStockLevel(5)).toBe("low_stock");
    expect(getStockLevel(6)).toBe("in_stock");
  });
});

describe("demoProductsStore", () => {
  beforeEach(() => {
    demoProductsStore.reset();
  });

  it("returns paginated Spring-shaped results", async () => {
    const page = await demoProductsStore.list({ page: 0, size: 5, sort: "price,asc" });
    expect(page.content).toHaveLength(5);
    expect(page.totalElements).toBe(12);
    expect(page.totalPages).toBe(3);
    expect(page.first).toBe(true);
    expect(page.last).toBe(false);
    expect(page.content[0]!.price).toBeLessThanOrEqual(page.content[1]!.price);
  });
});
