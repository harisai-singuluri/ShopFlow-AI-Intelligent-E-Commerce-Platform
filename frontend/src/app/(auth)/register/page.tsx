"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  UserRound,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { APP_CONFIG, ROUTES } from "@/lib/config";
import {
  evaluatePasswordStrength,
  validateRegistrationForm,
  type FieldErrors,
} from "@/lib/validation";
import { ApiError } from "@/types/api";
import type { DataMode } from "@/types/auth";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/ToastProvider";

type RegField = "email" | "password" | "firstName" | "lastName" | "phoneNumber";

export default function RegisterPage() {
  const router = useRouter();
  const { session, isHydrated, register, login } = useAuth();
  const toast = useToast();

  const [mode, setMode] = useState<DataMode>("live");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<RegField>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const strength = evaluatePasswordStrength(password);

  useEffect(() => {
    if (isHydrated && session) {
      router.replace(ROUTES.dashboard);
    }
  }, [isHydrated, session, router]);

  const clearFieldError = (field: RegField) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const payload = {
      firstName,
      lastName,
      email,
      phoneNumber: phoneNumber.trim() || undefined,
      password,
    };
    const errors = validateRegistrationForm(payload);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      await register(payload, mode);
      await login({ email: payload.email, password: payload.password }, mode);
      toast.success(
        "Account created",
        mode === "demo"
          ? "Welcome! Your sample account is saved locally."
          : "Welcome to ShopFlow!",
      );
      router.push(ROUTES.dashboard);
    } catch (err) {
      if (err instanceof ApiError) {
        if (Object.keys(err.fieldErrors).length > 0) {
          setFieldErrors(err.fieldErrors as FieldErrors<RegField>);
        }
        setFormError(err.message);
      } else {
        setFormError("Unable to create account. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="animate-slide-up rounded-2xl border border-slate-200/80 bg-white p-7 shadow-xl shadow-slate-900/4 sm:p-8">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-slate-900">
          Create your account
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Enter your details to get started with ShopFlow.
        </p>
      </div>

      {APP_CONFIG.demoModeEnabled && (
        <div className="mt-5 grid grid-cols-2 rounded-xl bg-slate-100 p-1 text-xs font-medium">
          <button
            type="button"
            onClick={() => setMode("live")}
            className={
              mode === "live"
                ? "rounded-lg bg-white py-2 text-slate-900 shadow-xs transition"
                : "rounded-lg py-2 text-slate-500 transition hover:text-slate-700"
            }
          >
            Standard account
          </button>
          <button
            type="button"
            onClick={() => setMode("demo")}
            className={
              mode === "demo"
                ? "rounded-lg bg-amber-50 py-2 text-amber-900 shadow-xs ring-1 ring-amber-200/70 transition"
                : "rounded-lg py-2 text-slate-500 transition hover:text-slate-700"
            }
          >
            Local preview
          </button>
        </div>
      )}

      {formError && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs leading-relaxed text-rose-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <span>{formError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            name="firstName"
            label="First name"
            placeholder="Priya"
            autoComplete="given-name"
            required
            value={firstName}
            onChange={(e) => {
              setFirstName(e.target.value);
              clearFieldError("firstName");
            }}
            error={fieldErrors.firstName}
            leftIcon={<UserRound className="h-4 w-4" />}
          />
          <Input
            name="lastName"
            label="Last name"
            placeholder="Nair"
            autoComplete="family-name"
            required
            value={lastName}
            onChange={(e) => {
              setLastName(e.target.value);
              clearFieldError("lastName");
            }}
            error={fieldErrors.lastName}
          />
        </div>

        <Input
          name="email"
          type="email"
          label="Email address"
          placeholder="priya.nair@example.com"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            clearFieldError("email");
          }}
          error={fieldErrors.email}
          leftIcon={<Mail className="h-4 w-4" />}
        />

        <Input
          name="phoneNumber"
          type="tel"
          label="Phone number"
          placeholder="+91-9845012345 (optional)"
          autoComplete="tel"
          value={phoneNumber}
          onChange={(e) => {
            setPhoneNumber(e.target.value);
            clearFieldError("phoneNumber");
          }}
          error={fieldErrors.phoneNumber}
          hint="Optional · 7–20 digits, spaces, +, -, or parentheses"
          leftIcon={<Phone className="h-4 w-4" />}
        />

        <div className="space-y-2">
          <Input
            name="password"
            type={showPassword ? "text" : "password"}
            label="Password"
            placeholder="Minimum 8 characters"
            autoComplete="new-password"
            required
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              clearFieldError("password");
            }}
            error={fieldErrors.password}
            leftIcon={<Lock className="h-4 w-4" />}
            rightElement={
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="rounded-md p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            }
          />
          {password && (
            <div className="flex items-center gap-2">
              <div className="grid flex-1 grid-cols-4 gap-1">
                {[1, 2, 3, 4].map((step) => (
                  <span
                    key={step}
                    className={`h-1 rounded-full transition-colors ${
                      step <= strength.score
                        ? strength.colorClass
                        : "bg-slate-200"
                    }`}
                  />
                ))}
              </div>
              <span className="w-12 text-right text-[11px] font-medium text-slate-600">
                {strength.label}
              </span>
            </div>
          )}
        </div>

        <Button
          type="submit"
          size="lg"
          isLoading={isSubmitting}
          className="mt-2 w-full"
        >
          {mode === "demo" ? "Create preview account" : "Create account"}
          <ArrowRight className="h-4 w-4" />
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        Already have an account?{" "}
        <Link
          href={ROUTES.login}
          className="font-semibold text-indigo-600 transition hover:text-indigo-700"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
