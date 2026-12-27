export const APP_CONFIG = {
  apiBaseUrl: (process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/backend").replace(
    /\/$/,
    "",
  ),
  demoModeEnabled:
    (process.env.NEXT_PUBLIC_ENABLE_DEMO_MODE ?? "true").toLowerCase() ===
    "true",
  appName: "ShopFlow",
  storageKeys: {
    session: "shopflow.customer.session.v1",
    demoDb: "shopflow.customer.demo_db.v1",
    demoProducts: "shopflow.catalog.demo_products.v1",
  },
} as const;

export const ROUTES = {
  dashboard: "/",
  shop: "/shop",
  productDetail: (id: string) => `/shop/${id}`,
  products: "/products",
  profile: "/profile",
  addresses: "/addresses",
  security: "/security",
  login: "/login",
  register: "/register",
} as const;
