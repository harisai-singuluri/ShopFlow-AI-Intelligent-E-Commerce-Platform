"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AlertCircle, Building2, Star, Truck } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { validateAddressForm, type FieldErrors } from "@/lib/validation";
import { ApiError } from "@/types/api";
import type { Address, AddressRequest, AddressType } from "@/types/customer";
import { cn } from "@/lib/utils";

type AddressField =
  | "streetLine1"
  | "streetLine2"
  | "city"
  | "state"
  | "postalCode"
  | "country";

interface AddressFormModalProps {
  open: boolean;
  onClose: () => void;
  editingAddress: Address | null;
  hasExistingAddresses: boolean;
  onSubmit: (request: AddressRequest, addressId?: string) => Promise<void>;
}

export function AddressFormModal({
  open,
  onClose,
  editingAddress,
  hasExistingAddresses,
  onSubmit,
}: AddressFormModalProps) {
  const [addressType, setAddressType] = useState<AddressType>("SHIPPING");
  const [streetLine1, setStreetLine1] = useState("");
  const [streetLine2, setStreetLine2] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [country, setCountry] = useState("");
  const [isDefault, setIsDefault] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<AddressField>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setFieldErrors({});
    setFormError(null);
    if (editingAddress) {
      setAddressType(editingAddress.addressType);
      setStreetLine1(editingAddress.streetLine1);
      setStreetLine2(editingAddress.streetLine2 ?? "");
      setCity(editingAddress.city);
      setState(editingAddress.state);
      setPostalCode(editingAddress.postalCode);
      setCountry(editingAddress.country);
      setIsDefault(editingAddress.isDefault);
    } else {
      setAddressType("SHIPPING");
      setStreetLine1("");
      setStreetLine2("");
      setCity("");
      setState("");
      setPostalCode("");
      setCountry("India");
      setIsDefault(!hasExistingAddresses);
    }
  }, [open, editingAddress, hasExistingAddresses]);

  const clearError = (field: AddressField) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const request: AddressRequest = {
      addressType,
      streetLine1,
      streetLine2,
      city,
      state,
      postalCode,
      country,
      isDefault,
    };

    const errors = validateAddressForm(request);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(request, editingAddress?.id);
      onClose();
    } catch (err) {
      if (err instanceof ApiError) {
        if (Object.keys(err.fieldErrors).length > 0) {
          setFieldErrors(err.fieldErrors as FieldErrors<AddressField>);
        }
        setFormError(err.message);
      } else {
        setFormError("Unable to save address. Please try again.");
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
      title={editingAddress ? "Edit Address" : "Add New Address"}
      description={
        editingAddress
          ? "Update the details for this saved location. Leave Street line 2 blank to remove it."
          : "Save a new shipping or billing location to your account."
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {formError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs text-rose-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <span>{formError}</span>
          </div>
        )}

        {/* Address Type Segmented Control */}
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-slate-700">Address Type</p>
          <div className="grid grid-cols-2 gap-3">
            {(
              [
                {
                  value: "SHIPPING",
                  label: "Shipping",
                  desc: "Delivery & fulfillment",
                  Icon: Truck,
                },
                {
                  value: "BILLING",
                  label: "Billing",
                  desc: "Invoicing & payments",
                  Icon: Building2,
                },
              ] as const
            ).map(({ value, label, desc, Icon }) => {
              const selected = addressType === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setAddressType(value)}
                  className={cn(
                    "flex items-center gap-3 rounded-xl border p-3 text-left transition-all",
                    selected
                      ? "border-indigo-500 bg-indigo-50/70 ring-1 ring-indigo-500"
                      : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50",
                  )}
                >
                  <span
                    className={cn(
                      "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                      selected
                        ? "bg-indigo-600 text-white"
                        : "bg-slate-100 text-slate-500",
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div>
                    <p
                      className={cn(
                        "text-sm font-semibold",
                        selected ? "text-indigo-950" : "text-slate-900",
                      )}
                    >
                      {label}
                    </p>
                    <p className="text-[11px] text-slate-500">{desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <Input
          name="streetLine1"
          label="Street line 1"
          placeholder="100 Feet Road, Indiranagar"
          required
          value={streetLine1}
          onChange={(e) => {
            setStreetLine1(e.target.value);
            clearError("streetLine1");
          }}
          error={fieldErrors.streetLine1}
        />

        <Input
          name="streetLine2"
          label="Street line 2"
          placeholder="Apartment, suite, landmark (optional)"
          value={streetLine2}
          onChange={(e) => {
            setStreetLine2(e.target.value);
            clearError("streetLine2");
          }}
          error={fieldErrors.streetLine2}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            name="city"
            label="City"
            placeholder="Bengaluru"
            required
            value={city}
            onChange={(e) => {
              setCity(e.target.value);
              clearError("city");
            }}
            error={fieldErrors.city}
          />
          <Input
            name="state"
            label="State / Province"
            placeholder="Karnataka"
            required
            value={state}
            onChange={(e) => {
              setState(e.target.value);
              clearError("state");
            }}
            error={fieldErrors.state}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            name="postalCode"
            label="Postal code"
            placeholder="560038"
            required
            value={postalCode}
            onChange={(e) => {
              setPostalCode(e.target.value);
              clearError("postalCode");
            }}
            error={fieldErrors.postalCode}
          />
          <Input
            name="country"
            label="Country"
            placeholder="India"
            required
            value={country}
            onChange={(e) => {
              setCountry(e.target.value);
              clearError("country");
            }}
            error={fieldErrors.country}
          />
        </div>

        {/* Default Address Toggle */}
        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 transition hover:border-slate-300">
          <input
            type="checkbox"
            checked={isDefault}
            onChange={(e) => setIsDefault(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          <div>
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-900">
              <Star
                className={cn(
                  "h-3.5 w-3.5",
                  isDefault
                    ? "fill-indigo-600 text-indigo-600"
                    : "text-slate-400",
                )}
              />
              Set as default address
            </span>
            <p className="mt-0.5 text-xs text-slate-500">
              Only one address can be your default at a time. Selecting this
              replaces your previous default.
            </p>
          </div>
        </label>

        <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            {editingAddress ? "Save Changes" : "Add Address"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
