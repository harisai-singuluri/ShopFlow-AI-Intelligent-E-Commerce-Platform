"use client";

import {
  Check,
  Clock,
  Copy,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCountdown } from "@/hooks/useCountdown";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";
import { decodeJwtClaims } from "@/lib/jwt";
import { formatDateTime, formatDurationSeconds } from "@/lib/utils";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

const SECURITY_TIPS = [
  {
    icon: Lock,
    title: "Automatic Session Expiry",
    description:
      "For your protection, active sessions expire automatically after inactivity and require signing in again.",
  },
  {
    icon: UserCheck,
    title: "Private Account Access",
    description:
      "Only your authenticated session can view or modify your profile details and saved addresses.",
  },
  {
    icon: KeyRound,
    title: "Browser-Scoped Sign-In",
    description:
      "Your session clears automatically when you sign out or close this browser tab.",
  },
] as const;

export default function SecurityPage() {
  const { session, customer, logout } = useAuth();
  const remainingSeconds = useCountdown(session?.expiresAt ?? null);
  const { copiedKey, copy } = useCopyToClipboard();

  const claims = session ? decodeJwtClaims(session.accessToken) : null;
  const issuedIso = claims?.iat
    ? new Date(claims.iat * 1000).toISOString()
    : null;
  const expiresIso = claims?.exp
    ? new Date(claims.exp * 1000).toISOString()
    : null;

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Security &amp; Sessions
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Review your current sign-in session and account protection settings.
          </p>
        </div>
        <Button variant="outline" onClick={logout}>
          <LogOut className="h-4 w-4" />
          Sign out now
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Current Active Session */}
        <Card className="lg:col-span-7">
          <CardHeader
            title="Current Session"
            description="Details for your active browser sign-in."
            action={
              <Badge
                variant={session?.mode === "demo" ? "amber" : "emerald"}
                dot
              >
                {session?.mode === "demo" ? "Preview Session" : "Active"}
              </Badge>
            }
          />
          <CardBody className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-slate-400">
                  <Mail className="h-3 w-3" />
                  Signed in as
                </p>
                <p className="mt-1.5 truncate text-sm font-medium text-slate-900">
                  {customer?.email ?? session?.email ?? "—"}
                </p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-slate-400">
                  <Clock className="h-3 w-3" />
                  Time remaining
                </p>
                <p className="mt-1.5 font-mono text-sm font-semibold text-indigo-700 tabular-nums">
                  {formatDurationSeconds(remainingSeconds)}
                </p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4 sm:col-span-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                    Account ID
                  </p>
                  {session?.customerId && (
                    <button
                      type="button"
                      onClick={() => void copy(session.customerId, "accountId")}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-600 transition hover:text-indigo-700"
                    >
                      {copiedKey === "accountId" ? (
                        <>
                          <Check className="h-3 w-3" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          Copy
                        </>
                      )}
                    </button>
                  )}
                </div>
                <p className="mt-1.5 break-all font-mono text-xs font-medium text-slate-900">
                  {session?.customerId ?? "—"}
                </p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                  Signed in at
                </p>
                <p className="mt-1.5 text-xs font-medium text-slate-700 tabular-nums">
                  {issuedIso ? formatDateTime(issuedIso) : "—"}
                </p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                  Expires at
                </p>
                <p className="mt-1.5 text-xs font-medium text-slate-700 tabular-nums">
                  {expiresIso ? formatDateTime(expiresIso) : "—"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 rounded-xl bg-indigo-50/70 p-3.5 text-xs leading-relaxed text-indigo-900">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
              <p>
                If you are using a shared computer, remember to click{" "}
                <span className="font-semibold">Sign out now</span> before
                leaving your browser.
              </p>
            </div>
          </CardBody>
        </Card>

        {/* Protection Summary */}
        <Card className="lg:col-span-5">
          <CardHeader
            title="Account Protection"
            description="How your ShopFlow account stays safe."
          />
          <CardBody className="space-y-4">
            {SECURITY_TIPS.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="flex items-start gap-3.5 rounded-xl border border-slate-100 bg-slate-50/60 p-4"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-indigo-600 shadow-xs ring-1 ring-slate-200/70">
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">{title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                    {description}
                  </p>
                </div>
              </div>
            ))}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
