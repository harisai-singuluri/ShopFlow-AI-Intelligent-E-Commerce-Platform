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
  Sparkles,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { APP_CONFIG, ROUTES } from "@/lib/config";
import { validateLoginForm, type FieldErrors } from "@/lib/validation";
import { ApiError } from "@/types/api";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/ToastProvider";

export default function LoginPage() {
  const router = useRouter();
  const { session, isHydrated, login, loginDemo } = useAuth();
  const toast = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<
    FieldErrors<"email" | "password">
  >({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isStartingPreview, setIsStartingPreview] = useState(false);

  useEffect(() => {
    if (isHydrated && session) {
      router.replace(ROUTES.dashboard);
    }
  }, [isHydrated, session, router]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const errors = validateLoginForm({ email, password });
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      await login({ email, password }, "live");
      toast.success("Welcome back", "You are signed in to your account.");
      router.push(ROUTES.dashboard);
    } catch (err) {
      if (err instanceof ApiError) {
        if (Object.keys(err.fieldErrors).length > 0) {
          setFieldErrors(err.fieldErrors);
        }
        if (err.code === "ACCOUNT_NOT_ACTIVE") {
          setFormError(
            "Your account is currently inactive or suspended. Please contact support to restore access.",
          );
        } else {
          setFormError(err.message);
        }
      } else {
        setFormError("Something went wrong while signing in. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePreviewLogin = async () => {
    setFormError(null);
    setIsStartingPreview(true);
    try {
      await loginDemo();
      toast.info(
        "Preview mode active",
        "Exploring a sample account saved locally in your browser.",
      );
      router.push(ROUTES.dashboard);
    } catch {
      setFormError("Unable to open the interactive preview.");
    } finally {
      setIsStartingPreview(false);
    }
  };

  return (
    <div className="animate-slide-up rounded-2xl border border-slate-200/80 bg-white p-7 shadow-xl shadow-slate-900/4 sm:p-8">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-slate-900">
          Welcome back
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Sign in to manage your profile and saved addresses.
        </p>
      </div>

      {formError && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs leading-relaxed text-rose-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <span>{formError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <Input
          name="email"
          type="email"
          label="Email address"
          placeholder="you@example.com"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (fieldErrors.email) {
              setFieldErrors((prev) => ({ ...prev, email: undefined }));
            }
          }}
          error={fieldErrors.email}
          leftIcon={<Mail className="h-4 w-4" />}
        />

        <Input
          name="password"
          type={showPassword ? "text" : "password"}
          label="Password"
          placeholder="Enter your password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (fieldErrors.password) {
              setFieldErrors((prev) => ({ ...prev, password: undefined }));
            }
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

        <Button
          type="submit"
          size="lg"
          isLoading={isSubmitting}
          disabled={isStartingPreview}
          className="mt-2 w-full"
        >
          Sign in
          <ArrowRight className="h-4 w-4" />
        </Button>
      </form>

      {APP_CONFIG.demoModeEnabled && (
        <div className="mt-6">
          <div className="relative flex items-center py-1">
            <div className="flex-1 border-t border-slate-200" />
            <span className="mx-3 text-[11px] font-medium uppercase tracking-wider text-slate-400">
              Or explore first
            </span>
            <div className="flex-1 border-t border-slate-200" />
          </div>

          <button
            type="button"
            onClick={handlePreviewLogin}
            disabled={isStartingPreview || isSubmitting}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50/70 hover:text-indigo-800 disabled:opacity-60"
          >
            <Sparkles className="h-4 w-4 text-indigo-600" />
            {isStartingPreview
              ? "Opening preview…"
              : "Try interactive preview"}
          </button>
          <p className="mt-2 text-center text-[11px] text-slate-500">
            Explore a sample account stored locally in your browser.
          </p>
        </div>
      )}

      <p className="mt-6 text-center text-sm text-slate-500">
        New to ShopFlow?{" "}
        <Link
          href={ROUTES.register}
          className="font-semibold text-indigo-600 transition hover:text-indigo-700"
        >
          Create an account
        </Link>
      </p>

      <div className="mt-4 border-t border-slate-100 pt-4 text-center">
        <Link
          href={ROUTES.shop}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 transition hover:text-indigo-600"
        >
          Browse product catalog without signing in
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
