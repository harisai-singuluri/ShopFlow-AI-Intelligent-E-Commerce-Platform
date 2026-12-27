/**
 * Centralized frontend configuration read from public environment variables.
 * By default, requests go through the Next.js rewrite proxy (`/api/backend`)
 * to avoid browser CORS errors while leaving the Spring Boot backend untouched.
 */
export const APP_CONFIG = {
  apiBaseUrl: (process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/backend").replace(
    /\/$/,
    "",
  ),
  demoModeEnabled:
    (process.env.NEXT_PUBLIC_ENABLE_DEMO_MODE ?? "true").toLowerCase() ===
    "true",
  appName: "ShopFlow",
  moduleName: "Customer Management Portal",
  storageKeys: {
    session: "shopflow.customer.session.v1",
    demoDb: "shopflow.customer.demo_db.v1",
  },
} as const;

export const ROUTES = {
  dashboard: "/",
  profile: "/profile",
  addresses: "/addresses",
  security: "/security",
  login: "/login",
  register: "/register",
} as const;
