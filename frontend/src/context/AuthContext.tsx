"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { APP_CONFIG } from "@/lib/config";
import { decodeJwtClaims, isJwtExpired } from "@/lib/jwt";
import { demoStore } from "@/lib/mock-store";
import { authService } from "@/services/auth.service";
import { customerService } from "@/services/customer.service";
import { ApiError } from "@/types/api";
import type {
  AuthSession,
  CustomerLoginRequest,
  CustomerLoginResponse,
  DataMode,
} from "@/types/auth";
import type { Customer, CustomerRegistrationRequest } from "@/types/customer";

interface AuthContextValue {
  session: AuthSession | null;
  customer: Customer | null;
  isHydrated: boolean;
  isLoadingCustomer: boolean;
  customerError: string | null;
  login: (request: CustomerLoginRequest, mode: DataMode) => Promise<void>;
  loginDemo: () => Promise<void>;
  register: (
    request: CustomerRegistrationRequest,
    mode: DataMode,
  ) => Promise<Customer>;
  logout: () => void;
  refreshCustomer: () => Promise<void>;
  setCustomer: (customer: Customer | null) => void;
  setCustomerAddresses: (addresses: Customer["addresses"]) => void;
  resetDemoWorkspace: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function buildSessionFromLogin(
  loginResponse: CustomerLoginResponse,
  fallbackEmail: string,
  mode: DataMode,
): AuthSession {
  const claims = decodeJwtClaims(loginResponse.accessToken);
  const customerId = claims?.sub;
  if (!customerId) {
    throw new ApiError({
      message: "Access token is missing the customer subject (sub) claim.",
      status: 500,
      code: "INVALID_TOKEN",
    });
  }

  const expiresAt = claims.exp
    ? claims.exp * 1000
    : Date.now() + loginResponse.expiresInSeconds * 1000;

  return {
    accessToken: loginResponse.accessToken,
    tokenType: loginResponse.tokenType || "Bearer",
    expiresInSeconds: loginResponse.expiresInSeconds,
    expiresAt,
    customerId,
    email: claims.email ?? fallbackEmail,
    role: claims.role,
    mode,
  };
}

function readStoredSession(): AuthSession | null {
  if (typeof window === "undefined") {
    return null;
  }
  const raw = window.sessionStorage.getItem(APP_CONFIG.storageKeys.session);
  if (!raw) {
    return null;
  }
  try {
    const parsed = JSON.parse(raw) as AuthSession;
    if (!parsed.accessToken || !parsed.customerId || isJwtExpired(parsed.expiresAt)) {
      window.sessionStorage.removeItem(APP_CONFIG.storageKeys.session);
      return null;
    }
    return parsed;
  } catch {
    window.sessionStorage.removeItem(APP_CONFIG.storageKeys.session);
    return null;
  }
}

function persistSession(session: AuthSession | null): void {
  if (typeof window === "undefined") {
    return;
  }
  if (!session) {
    window.sessionStorage.removeItem(APP_CONFIG.storageKeys.session);
    return;
  }
  window.sessionStorage.setItem(
    APP_CONFIG.storageKeys.session,
    JSON.stringify(session),
  );
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isLoadingCustomer, setIsLoadingCustomer] = useState(false);
  const [customerError, setCustomerError] = useState<string | null>(null);

  const clearAuth = useCallback(() => {
    setSession(null);
    setCustomer(null);
    setCustomerError(null);
    persistSession(null);
  }, []);

  const fetchCustomer = useCallback(
    async (activeSession: AuthSession) => {
      setIsLoadingCustomer(true);
      setCustomerError(null);
      try {
        const data = await customerService.getById(
          activeSession.customerId,
          activeSession.accessToken,
          activeSession.mode,
        );
        setCustomer(data);
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          clearAuth();
          return;
        }
        setCustomerError(
          err instanceof Error
            ? err.message
            : "Unable to load customer profile.",
        );
      } finally {
        setIsLoadingCustomer(false);
      }
    },
    [clearAuth],
  );

  // Hydrate persisted session from sessionStorage once on client mount.
  useEffect(() => {
    const stored = readStoredSession();
    if (stored) {
      setSession(stored);
      void fetchCustomer(stored);
    }
    setIsHydrated(true);
  }, [fetchCustomer]);

  // Automatically clear session once the JWT expires.
  useEffect(() => {
    if (!session) {
      return;
    }
    const msLeft = session.expiresAt - Date.now();
    if (msLeft <= 0) {
      clearAuth();
      return;
    }
    const timer = window.setTimeout(() => {
      clearAuth();
    }, msLeft);
    return () => window.clearTimeout(timer);
  }, [session, clearAuth]);

  const login = useCallback(
    async (request: CustomerLoginRequest, mode: DataMode) => {
      const loginResponse = await authService.login(request, mode);
      const nextSession = buildSessionFromLogin(
        loginResponse,
        request.email.trim(),
        mode,
      );
      setSession(nextSession);
      persistSession(nextSession);
      await fetchCustomer(nextSession);
    },
    [fetchCustomer],
  );

  const loginDemo = useCallback(async () => {
    const loginResponse = await authService.loginDemo();
    const nextSession = buildSessionFromLogin(loginResponse, "", "demo");
    setSession(nextSession);
    persistSession(nextSession);
    await fetchCustomer(nextSession);
  }, [fetchCustomer]);

  const register = useCallback(
    async (request: CustomerRegistrationRequest, mode: DataMode) => {
      return authService.register(request, mode);
    },
    [],
  );

  const refreshCustomer = useCallback(async () => {
    if (!session) {
      return;
    }
    await fetchCustomer(session);
  }, [session, fetchCustomer]);

  const setCustomerAddresses = useCallback((addresses: Customer["addresses"]) => {
    setCustomer((prev) => (prev ? { ...prev, addresses } : prev));
  }, []);

  const resetDemoWorkspace = useCallback(async () => {
    demoStore.resetDemoData();
    if (session?.mode === "demo") {
      await fetchCustomer(session);
    }
  }, [session, fetchCustomer]);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      customer,
      isHydrated,
      isLoadingCustomer,
      customerError,
      login,
      loginDemo,
      register,
      logout: clearAuth,
      refreshCustomer,
      setCustomer,
      setCustomerAddresses,
      resetDemoWorkspace,
    }),
    [
      session,
      customer,
      isHydrated,
      isLoadingCustomer,
      customerError,
      login,
      loginDemo,
      register,
      clearAuth,
      refreshCustomer,
      setCustomerAddresses,
      resetDemoWorkspace,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return context;
}
