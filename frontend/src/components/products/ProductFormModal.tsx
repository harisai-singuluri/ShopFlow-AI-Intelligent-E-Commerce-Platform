"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AlertCircle } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import {
  validateProductForm,
  type FieldErrors,
  type ProductFormField,
} from "@/lib/validation";
import { ApiError } from "@/types/api";
import type { Product, ProductRequest } from "@/types/product";

interface ProductFormModalProps {
  open: boolean;
  onClose: () => void;
  editingProduct: Product | null;
  onSubmit: (request: ProductRequest, productId?: string) => Promise<void>;
}

export function ProductFormModal({
  open,
  onClose,
  editingProduct,
  onSubmit,
}: ProductFormModalProps) {
  const [sku, setSku] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [availableQuantity, setAvailableQuantity] = useState("0");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<ProductFormField>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setFieldErrors({});
    setFormError(null);
    if (editingProduct) {
      setSku(editingProduct.sku);
      setName(editingProduct.name);
      setDescription(editingProduct.description ?? "");
      setPrice(editingProduct.price.toFixed(2));
      setAvailableQuantity(String(editingProduct.availableQuantity));
    } else {
      setSku("");
      setName("");
      setDescription("");
      setPrice("");
      setAvailableQuantity("10");
    }
  }, [open, editingProduct]);

  const clearError = (field: ProductFormField) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const errors = validateProductForm({
      sku,
      name,
      description,
      price,
      availableQuantity,
    });
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(
        {
          sku: sku.trim().toUpperCase(),
          name: name.trim(),
          description: description.trim() || undefined,
          price: Number(price),
          availableQuantity: Math.trunc(Number(availableQuantity)),
        },
        editingProduct?.id,
      );
      onClose();
    } catch (err) {
      if (err instanceof ApiError) {
        if (Object.keys(err.fieldErrors).length > 0) {
          setFieldErrors(err.fieldErrors as FieldErrors<ProductFormField>);
        }
        setFormError(err.message);
      } else {
        setFormError("Unable to save product. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={editingProduct ? "Edit Product" : "Add Product"}
      description={
        editingProduct
          ? "Update catalog details, pricing, and stock quantity."
          : "Create a new item in the ShopFlow product catalog."
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {formError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs text-rose-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <span>{formError}</span>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            name="sku"
            label="SKU"
            placeholder="AUD-WH1000-BLK"
            required
            value={sku}
            onChange={(e) => {
              setSku(e.target.value.toUpperCase());
              clearError("sku");
            }}
            error={fieldErrors.sku}
            hint="Unique identifier, saved uppercase"
            className="font-mono uppercase"
          />
          <Input
            name="price"
            type="number"
            step="0.01"
            min="0"
            label="Price (USD)"
            placeholder="149.99"
            required
            value={price}
            onChange={(e) => {
              setPrice(e.target.value);
              clearError("price");
            }}
            error={fieldErrors.price}
          />
        </div>

        <Input
          name="name"
          label="Product name"
          placeholder="Studio Wireless Headphones"
          required
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            clearError("name");
          }}
          error={fieldErrors.name}
        />

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="product-description"
              className="block text-xs font-medium text-slate-700"
            >
              Description
            </label>
            <span className="text-[11px] text-slate-400 tabular-nums">
              {description.length} / 4000
            </span>
          </div>
          <textarea
            id="product-description"
            rows={4}
            placeholder="Highlight key materials, dimensions, and features..."
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              clearError("description");
            }}
            className="block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition hover:border-slate-300 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
          />
          {fieldErrors.description && (
            <p className="text-xs font-medium text-rose-600">
              {fieldErrors.description}
            </p>
          )}
        </div>

        <Input
          name="availableQuantity"
          type="number"
          step="1"
          min="0"
          label="Available quantity"
          required
          value={availableQuantity}
          onChange={(e) => {
            setAvailableQuantity(e.target.value);
            clearError("availableQuantity");
          }}
          error={fieldErrors.availableQuantity}
          hint="Items with 5 or fewer units display a Low Stock badge"
        />

        <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            {editingProduct ? "Save Changes" : "Create Product"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
