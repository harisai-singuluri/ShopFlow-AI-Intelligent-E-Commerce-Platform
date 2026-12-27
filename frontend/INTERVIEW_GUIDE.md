# ShopFlow Frontend — Technical Interview Guide

This guide explains the **actual codebase** inside `frontend/` in clear, practical engineering English so you can confidently walk through every decision during a technical interview.

---

## 1. Why Next.js (App Router)?

- **Structured file-based routing:** Route groups `(auth)` and `(portal)` let login/register share a split-screen showcase layout (`src/app/(auth)/layout.tsx`), while authenticated pages share the sidebar + topbar shell (`src/app/(portal)/layout.tsx`) without changing URLs (`/login`, `/register`, `/`, `/profile`, `/addresses`, `/security`).
- **Built-in backend proxy (zero-CORS):** `next.config.ts` uses `rewrites()` to forward `/api/backend/*` to `http://localhost:8080/*`. That solves browser CORS restrictions **without modifying the Spring Boot backend**.
- **Server vs. Client Components:** Static layouts (`src/app/layout.tsx`, `src/app/(auth)/layout.tsx`, `src/app/not-found.tsx`) stay Server Components by default for smaller JS bundles and better font loading (`next/font/google`). Interactive views using state, forms, or `sessionStorage` opt in explicitly with `"use client"`.

---

## 2. How Frontend & Backend Stay Completely Independent

- The Java backend (`src/`, `pom.xml`, Flyway migrations, `Dockerfile`) was **not touched**.
- All frontend code, dependencies (`package.json`), configs (`next.config.ts`, `tsconfig.json`), and documentation live inside `frontend/`.
- Communication happens purely over JSON REST APIs matching the exact `ApiResponse<T>` envelope defined in `com.shopflow.common.dto.ApiResponse`.
- Deleting the entire `frontend/` folder leaves the Spring Boot backend 100% intact.

---

## 3. End-to-End Data Flow (Login → Profile → Address Update)

```text
User submits form (React Component)
   ↓  Client validation (src/lib/validation.ts)
   ↓  Service call (src/services/*.service.ts)
   ↓  HTTP wrapper (src/lib/api-client.ts)
       - Adds Authorization: Bearer <token>
       - Targets /api/backend/api/v1/...
   ↓  Next.js rewrite proxy (next.config.ts)
   ↓  Spring Boot Controller (CustomerController / CustomerAuthController)
   ↓  Returns ApiResponse<T> JSON envelope
   ↓  api-client.ts unwraps envelope.data (or throws typed ApiError)
   ↓  Context / Hook updates React state (AuthContext / useAddresses)
   ↓  UI re-renders + ToastProvider shows feedback
```

### Concrete Example: Unwrapping `ApiResponse<T>`

In `src/lib/api-client.ts`, every backend response is checked against the Java envelope:

- On HTTP `200`/`201`, `apiRequest<T>` checks `envelope.success` and returns `envelope.data` directly as type `T`.
- On HTTP `400 VALIDATION_ERROR`, it extracts `envelope.error.details` (a `Map<String, String>` from `GlobalExceptionHandler.java`) into `ApiError.fieldErrors`, which forms immediately map onto the matching input fields!
- On HTTP `401`, `AuthContext` and `useAddresses` clear the expired session and `AuthGuard` redirects back to `/login`.

---

## 4. Where TypeScript Adds Real Value

- **Strict mode enabled:** `tsconfig.json` enables `strict: true` and `noUncheckedIndexedAccess: true`, catching missing null checks at compile time.
- **DTO parity:**
  - `src/types/customer.ts` mirrors `CustomerResponse`, `AddressResponse`, `CustomerRegistrationRequest`, `CustomerUpdateRequest`, `AddressRequest`, `AccountStatus`, and `AddressType`.
  - `src/types/api.ts` defines generic `ApiResponse<T>` and typed `ApiError`.
  - `src/types/auth.ts` defines `AuthSession`, `JwtClaims`, and `DataMode = "live" | "demo"`.
- **No unnecessary `any`:** Unknown JSON payloads are narrowed with type guards (`isRecord`) in `api-client.ts` before reading properties.

---

## 5. How Authentication & JWT Sessions Work

1. `LoginPage` calls `login({ email, password }, "live")` on `AuthContext`.
2. `authService.login` sends `POST /api/v1/auth/login`.
3. `buildSessionFromLogin` calls `decodeJwtClaims(accessToken)` (`src/lib/jwt.ts`) to safely base64url-decode the payload and read:
   - `sub` → the authenticated customer's UUID (required by every `/api/v1/customers/{customerId}` call).
   - `email` → display fallback.
   - `exp` → expiry epoch used for the live countdown timer and auto-logout `setTimeout`.
4. **Security boundary talking point:** Decoding the JWT on the frontend is strictly for UX/display. The browser never verifies the HMAC-SHA256 signature and never stores secrets — Spring Security's OAuth2 Resource Server validates every request on the backend.
5. `AuthSession` is stored in `sessionStorage` so tokens clear automatically when the browser tab closes.

---

## 6. Forms & Dual-Layer Validation

Every form validates **twice** — fast client-side feedback plus real backend authority:

- `src/lib/validation.ts` mirrors the exact Jakarta annotations from the Java DTOs:
  - `PHONE_PATTERN = /^$|^[+0-9\-\s()]{7,20}$/` (identical to `CustomerRegistrationRequest.java` and `CustomerUpdateRequest.java`).
  - Password length `8–128` characters.
  - Required non-blank `firstName`, `lastName`, `streetLine1`, `city`, `state`, `postalCode`, `country`.
- `ProfileEditForm` tracks **dirty state** (disables Save until something changes, offers Reset) and clearly shows email as read-only because `CustomerUpdateRequest` does not expose email edits.
- `AddressFormModal` explicitly documents and follows backend **PUT semantics**: leaving `streetLine2` blank sends `""` to clear it, while `addressType` and `isDefault` are sent explicitly.

---

## 7. Handling the Backend's Single-Default Address Invariant

In `V4__harden_customer_and_address_constraints.sql`, PostgreSQL enforces:

```sql
CREATE UNIQUE INDEX uq_addresses_single_default_per_customer
    ON addresses (customer_id)
    WHERE is_default = TRUE;
```

In `CustomerServiceImpl.java`, adding or updating an address with `isDefault: true` clears the previous default first. On the frontend, `useAddresses.ts` calls `addressService.list(...)` after `create` or `update` so the UI immediately reflects **both** the newly promoted default address and the demoted previous address without drifting out of sync with the database.

---

## 8. Reusable Component Architecture

- **Primitives (`src/components/ui/`):** `Button`, `Input`, `Select`, `Badge`, `Card`, `Modal`, `ConfirmDialog`, `Skeleton`, `EmptyState`, `ToastProvider`, `ModeBanner`.
- **Feature components:**
  - `dashboard/` — `StatCard`, `ProfileSummaryCard`, `DefaultAddressCard`, `RecentAddressesTable`
  - `profile/` — `ProfileEditForm`
  - `addresses/` — `AddressCard`, `AddressTable` (sortable + paginated), `AddressFormModal`
- **Why this split works:** Each component has a single job, stays short and readable, accepts typed props, and avoids mixing HTTP logic into markup.

---

## 9. How Demo Preview Mode Avoids Silent Fallbacks

A common anti-pattern is catching a failed API request and silently returning mock data. Here:

- `DataMode` is explicitly `"live" | "demo"`.
- Service methods (`authService`, `customerService`, `addressService`) route to `demoStore` (`src/lib/mock-store.ts`) **only** when the user clicks **Explore in Demo Preview Mode** (or selects the Demo toggle on Register).
- Whenever `session.mode === "demo"`, the top bar displays an amber **Demo Preview** badge and `ModeBanner` stays pinned at the top with a **Reset demo data** button.

---

## 10. Common Interview Questions You Can Now Answer

- **"Why didn't you build an admin table of all customers?"**  
  Because the existing Spring Boot backend enforces owner-only access (`requireOwner`) and does not expose a `GET /api/v1/customers` endpoint. I modeled the UI strictly after the real API contract rather than inventing fake endpoints.
- **"How do you handle CORS between Next.js on :3000 and Spring Boot on :8080?"**  
  Using Next.js `rewrites()` in `next.config.ts` to proxy `/api/backend/*` server-side so browser requests remain same-origin without altering `SecurityConfig.java`.
- **"How do you manage state without Redux?"**  
  The scope only needs global auth state (`AuthContext`), transient notifications (`ToastProvider`), and local feature state (`useAddresses` hook + component `useState`/`useMemo`). Adding Redux would add boilerplate with no benefit.
- **"How do you handle loading, empty, and error states?"**  
  Every data-fetching view renders `Skeleton` placeholders while loading, `EmptyState` for zero-record or no-filter-match views, inline retry banners for API failures, and field-level messages for `400 VALIDATION_ERROR` responses.
