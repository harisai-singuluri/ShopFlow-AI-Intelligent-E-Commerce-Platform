"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Eye, EyeOff } from "lucide-react";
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
    <div className="animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Sign in
        </h1>
        <p className="mt-1.5 text-sm text-slate-500">
          Enter your email and password to access your account.
        </p>
      </div>

      {formError && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs leading-relaxed text-rose-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <span>{formError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input
          name="email"
          type="email"
          label="Email"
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
          variant="secondary"
          isLoading={isSubmitting}
          disabled={isStartingPreview}
          className="mt-1 w-full"
        >
          Sign in
        </Button>
      </form>

      {APP_CONFIG.demoModeEnabled && (
        <div className="mt-6">
          <div className="relative flex items-center py-1">
            <div className="flex-1 border-t border-slate-200" />
            <span className="mx-3 text-xs text-slate-400">or</span>
            <div className="flex-1 border-t border-slate-200" />
          </div>

          <Button
            type="button"
            variant="outline"
            size="lg"
            isLoading={isStartingPreview}
            disabled={isSubmitting}
            onClick={handlePreviewLogin}
            className="mt-3 w-full"
          >
            Continue with sample account
          </Button>
        </div>
      )}

      <p className="mt-8 text-center text-sm text-slate-500">
        Don&apos;t have an account?{" "}
        <Link
          href={ROUTES.register}
          className="font-medium text-slate-900 underline underline-offset-4 transition hover:text-indigo-600"
        >
          Create one
        </Link>
      </p>
    </div>
  );
}
