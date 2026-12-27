# ShopFlow Customer Portal — Frontend

An independent **Next.js (App Router) + React 19 + TypeScript + Tailwind CSS v4** frontend built specifically for the **Customer Management Module** of the ShopFlow Spring Boot 3 backend.

The existing Java Spring Boot backend (`src/`, `pom.xml`, Flyway migrations, Docker configs) is completely untouched. This `frontend/` directory is self-contained, independently installable, runnable, and removable.

---

## 1. Backend Scope & Contract (Source of Truth)

This frontend integrates with the implemented **Product**, **Customer Management**, and **Auth** REST endpoints:

| Method | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/v1/products` | Public | Paginated product catalog (`page`, `size`, `sort`) |
| `GET` | `/api/v1/products/{id}` | Public | Fetch single product details |
| `POST` | `/api/v1/products` | Public* | Create a new catalog product |
| `PUT` | `/api/v1/products/{id}` | Public* | Update SKU, name, description, price, or stock |
| `DELETE` | `/api/v1/products/{id}` | Public* | Delete a product |
| `POST` | `/api/v1/customers/register` | Public | Register a new customer account (`ROLE_CUSTOMER`) |
| `POST` | `/api/v1/auth/login` | Public | Authenticate credentials & receive `TokenResponse` (`expiresInSeconds`) |
| `GET` | `/api/v1/auth/me` | Bearer JWT | Return current authenticated user (`customerId`, `email`, `role`) |
| `GET` | `/api/v1/customers/{customerId}` | Bearer JWT (Owner / Admin) | Fetch profile and saved addresses |
| `PUT` | `/api/v1/customers/{customerId}` | Bearer JWT (Owner) | Update `firstName`, `lastName`, `phoneNumber` |
| `GET` | `/api/v1/customers/{customerId}/addresses` | Bearer JWT (Owner) | List saved shipping & billing addresses |
| `POST` | `/api/v1/customers/{customerId}/addresses` | Bearer JWT (Owner) | Add a new address (first address defaults to primary) |
| `PUT` | `/api/v1/customers/{customerId}/addresses/{addressId}` | Bearer JWT (Owner) | Full replacement update of an address |
| `DELETE` | `/api/v1/customers/{customerId}/addresses/{addressId}` | Bearer JWT (Owner) | Delete a customer-owned address |
| `GET` | `/actuator/health` | Public | Live backend health probe |

Unimplemented backend modules (Orders, Cart, Payments, AI Recommendations, Admin customer listing, account deletion, email change, password reset) are intentionally **not** faked as live features.

---

## 2. Technology Stack

- **Framework:** Next.js 15 (App Router, Server/Client component boundaries, server-side rewrite proxy)
- **UI Library:** React 19 (functional components, custom hooks, Context API)
- **Language:** TypeScript 5 (`strict: true`, `noUncheckedIndexedAccess: true`)
- **Styling:** Tailwind CSS v4 + Google Fonts (`Inter` and `JetBrains Mono`)
- **Icons:** `lucide-react`

---

## 3. Folder Structure

```text
frontend/
├── .env.example                 # Environment variable template
├── .gitignore                   # Independent ignore rules
├── next.config.ts               # Rewrites /api/backend/* -> BACKEND_API_URL/*
├── package.json                 # Standalone frontend dependencies & scripts
├── tsconfig.json                # Strict TypeScript config
├── eslint.config.mjs            # Next.js + TypeScript ESLint config
├── postcss.config.mjs           # Tailwind CSS v4 PostCSS plugin
├── README.md                    # This guide
└── src/
    ├── app/
    │   ├── layout.tsx           # Root HTML, fonts, AuthProvider, ToastProvider
    │   ├── globals.css          # Tailwind v4 theme + subtle utility animations
    │   ├── not-found.tsx        # Custom 404 route
    │   ├── (auth)/              # Split-screen unauthenticated route group
    │   │   ├── layout.tsx
    │   │   ├── login/page.tsx
    │   │   └── register/page.tsx
    │   ├── shop/                # Public storefront & product detail
    │   │   ├── page.tsx
    │   │   └── [id]/page.tsx
    │   └── (portal)/            # Protected authenticated route group
    │       ├── layout.tsx       # AuthGuard + AppShell
    │       ├── page.tsx         # Dashboard Overview
    │       ├── products/page.tsx # Inventory & Product Catalog CRUD
    │       ├── profile/page.tsx # Customer Profile & Edit Form
    │       ├── addresses/page.tsx # Address Book CRUD (Grid + Table + Pagination)
    │       └── security/page.tsx  # Active Session & Account Protection
    ├── components/
    │   ├── layout/              # AppShell, Sidebar, Topbar, AuthGuard
    │   ├── ui/                  # Reusable Button, Input, Select, Badge, Card, Modal, ConfirmDialog, Skeleton, EmptyState, ToastProvider, ModeBanner
    │   ├── dashboard/           # StatCard, ProfileSummaryCard, DefaultAddressCard, RecentAddressesTable
    │   ├── profile/             # ProfileEditForm
    │   └── addresses/           # AddressCard, AddressTable, AddressFormModal
    ├── constants/
    │   └── api-contract.ts      # Upcoming customer feature metadata
    ├── context/
    │   └── AuthContext.tsx      # Session state, JWT hydration, expiry timer, login/register/logout
    ├── hooks/
    │   ├── useAddresses.ts      # Address CRUD + state sync with backend invariants
    │   ├── useBackendHealth.ts  # Probes GET /actuator/health
    │   ├── useCountdown.ts      # Live JWT expiration countdown
    │   └── useCopyToClipboard.ts
    ├── lib/
    │   ├── api-client.ts        # Centralized fetch wrapper, ApiResponse<T> unwrapping, ApiError
    │   ├── api-endpoints.ts     # Centralized REST endpoint path builders
    │   ├── config.ts            # Environment-driven configuration & route constants
    │   ├── jwt.ts               # Display-only base64url JWT claim decoder
    │   ├── mock-store.ts        # Isolated opt-in Demo Preview store (localStorage)
    │   ├── utils.ts             # Formatting helpers & class merger
    │   ├── validation.ts        # Mirrors Jakarta Bean Validation rules byte-for-byte
    │   └── __tests__/           # Vitest unit tests (validation, jwt, utils, api-client)
    ├── services/
    │   ├── auth.service.ts
    │   ├── customer.service.ts
    │   ├── address.service.ts
    │   └── health.service.ts
    └── types/
        ├── api.ts               # ApiResponse<T>, ApiError, ActuatorHealthResponse
        ├── auth.ts              # Login DTOs, AuthSession, JwtClaims, DataMode
        └── customer.ts          # Customer, Address, AccountStatus, AddressType, request DTOs
```

---

## 4. Running Locally

All commands run **inside `frontend/`** without touching the Java project:

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Next.js development server on port 3000 |
| `npm run build` | Build optimized production bundle |
| `npm run start` | Run the production server |
| `npm run test` | Run Vitest unit tests (`src/lib/__tests__/*.test.ts`) |
| `npm run test:watch` | Run Vitest in interactive watch mode |
| `npm run typecheck` | Run TypeScript compiler checks (`tsc --noEmit`) |
| `npm run lint` | Run ESLint across `src/` |

---

## 5. API Integration & Zero-CORS Proxy

The Spring Boot backend's `SecurityConfig.java` does not currently configure a global CORS bean. Rather than modifying backend source code, `next.config.ts` defines a server-side rewrite:

```ts
{
  source: "/api/backend/:path*",
  destination: `${BACKEND_API_URL}/:path*`,
}
```

- Browser requests hit same-origin `/api/backend/api/v1/...`.
- Next.js forwards them to `BACKEND_API_URL` (default `http://localhost:8080`).
- Zero CORS errors in development or production, and zero changes to `SecurityConfig.java`.

If CORS is added to Spring Boot later, you can set `NEXT_PUBLIC_API_BASE_URL=http://localhost:8080` in `.env.local` to call the backend directly.

---

## 6. Live API vs. Demo Preview Mode

This application **never silently substitutes mock data** for a failing API.

- Clicking **Sign in with Live API** calls `POST /api/v1/auth/login` directly and surfaces real network/auth errors if the backend is offline.
- Clicking **Explore in Demo Preview Mode** explicitly enters an isolated browser sandbox (`src/lib/mock-store.ts` backed by `localStorage`) with a persistent amber **Demo Preview Mode** banner, a **Reset demo data** button, and identical validation & default-address invariants.
- Set `NEXT_PUBLIC_ENABLE_DEMO_MODE=false` to hide Demo Preview Mode entirely.

---

## 7. Key Architectural Decisions

1. **Owner-scoped portal over fake admin dashboard:** Because the backend only exposes `GET /api/v1/customers/{id}` (guarded by `customerId.equals(jwt.getSubject())`), the UI models a real authenticated Customer Portal rather than inventing a nonexistent `GET /api/v1/customers` admin endpoint.
2. **Layered separation of concerns:** UI components never call `fetch` directly. Calls flow through `Component -> Hook/Context -> Service -> api-client.ts -> Next.js Proxy -> Spring Boot`.
3. **Contract-matched validation:** `src/lib/validation.ts` mirrors every Jakarta annotation (`@NotBlank`, `@Email`, `@Size`, `@Pattern`) from the Java DTOs, and `api-client.ts` parses backend `VALIDATION_ERROR` field maps back into inline form errors.
4. **Session-scoped JWT storage:** Tokens live in `sessionStorage` and are cleared automatically on logout, tab close, `401` responses, or `exp` timeout.
5. **Re-syncing default address state:** Because PostgreSQL enforces `uq_addresses_single_default_per_customer`, `useAddresses` refetches the address list after create/update operations so any previously default address demoted by the backend is accurately reflected.
