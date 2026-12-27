"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AlertCircle, Check, Mail, Phone, RotateCcw, Save, UserRound } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { customerService } from "@/services/customer.service";
import { validateProfileUpdateForm, type FieldErrors } from "@/lib/validation";
import { ApiError } from "@/types/api";
import type { Customer } from "@/types/customer";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/ToastProvider";

type ProfileField = "firstName" | "lastName" | "phoneNumber";

export function ProfileEditForm({ customer }: { customer: Customer }) {
  const { session, setCustomer } = useAuth();
  const toast = useToast();

  const [firstName, setFirstName] = useState(customer.firstName);
  const [lastName, setLastName] = useState(customer.lastName);
  const [phoneNumber, setPhoneNumber] = useState(customer.phoneNumber ?? "");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<ProfileField>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setFirstName(customer.firstName);
    setLastName(customer.lastName);
    setPhoneNumber(customer.phoneNumber ?? "");
  }, [customer]);

  const isDirty =
    firstName.trim() !== customer.firstName ||
    lastName.trim() !== customer.lastName ||
    phoneNumber.trim() !== (customer.phoneNumber ?? "");

  const clearError = (field: ProfileField) => {
    setSavedNotice(false);
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleReset = () => {
    setFirstName(customer.firstName);
    setLastName(customer.lastName);
    setPhoneNumber(customer.phoneNumber ?? "");
    setFieldErrors({});
    setFormError(null);
    setSavedNotice(false);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!session) return;

    setFormError(null);
    setSavedNotice(false);

    const payload = {
      firstName,
      lastName,
      phoneNumber: phoneNumber.trim(),
    };

    const errors = validateProfileUpdateForm(payload);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setIsSaving(true);
    try {
      const updated = await customerService.update(
        session.customerId,
        payload,
        session.accessToken,
        session.mode,
      );
      setCustomer(updated);
      setSavedNotice(true);
      toast.success("Profile updated", "Your customer details have been saved.");
    } catch (err) {
      if (err instanceof ApiError) {
        if (Object.keys(err.fieldErrors).length > 0) {
          setFieldErrors(err.fieldErrors as FieldErrors<ProfileField>);
        }
        setFormError(err.message);
      } else {
        setFormError("Unable to update profile. Please try again.");
      }
      toast.error("Update failed", err instanceof Error ? err.message : undefined);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader
        title="Personal Information"
        description="Update the name and phone number associated with your account."
      />
      <CardBody>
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

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              name="firstName"
              label="First name"
              required
              value={firstName}
              onChange={(e) => {
                setFirstName(e.target.value);
                clearError("firstName");
              }}
              error={fieldErrors.firstName}
              leftIcon={<UserRound className="h-4 w-4" />}
            />
            <Input
              name="lastName"
              label="Last name"
              required
              value={lastName}
              onChange={(e) => {
                setLastName(e.target.value);
                clearError("lastName");
              }}
              error={fieldErrors.lastName}
              leftIcon={<UserRound className="h-4 w-4" />}
            />
          </div>

          <Input
            name="phoneNumber"
            type="tel"
            label="Phone number"
            placeholder="+91-9845012345"
            value={phoneNumber}
            onChange={(e) => {
              setPhoneNumber(e.target.value);
              clearError("phoneNumber");
            }}
            error={fieldErrors.phoneNumber}
            hint="Optional. Clearing this field removes your saved phone number."
            leftIcon={<Phone className="h-4 w-4" />}
          />

          <Input
            name="email"
            type="email"
            label="Email address"
            value={customer.email}
            disabled
            hint="Your sign-in email cannot be changed here. Contact support if you need to update it."
            leftIcon={<Mail className="h-4 w-4" />}
          />

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <div className="text-xs text-slate-500">
              {savedNotice ? (
                <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
                  <Check className="h-3.5 w-3.5" />
                  All changes saved
                </span>
              ) : isDirty ? (
                <span className="font-medium text-amber-700">
                  You have unsaved changes
                </span>
              ) : (
                <span>No pending changes</span>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              <Button
                variant="outline"
                onClick={handleReset}
                disabled={!isDirty || isSaving}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </Button>
              <Button type="submit" isLoading={isSaving} disabled={!isDirty}>
                <Save className="h-3.5 w-3.5" />
                Save Changes
              </Button>
            </div>
          </div>
        </form>
      </CardBody>
    </Card>
  );
}
