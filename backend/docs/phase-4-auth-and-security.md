# Phase 4 — Authentication & Authorization Architecture

This document explains ShopFlow's stateless JWT authentication, role-based access control (RBAC), and resource ownership enforcement introduced in Phase 4.

## 1. Overview

Phase 4 replaces the temporary Phase 3 OAuth2 Resource Server wiring with an explicit, cleanly separated JJWT-based authentication and authorization pipeline integrated into Spring Security 6:

- **Stateless sessions** (`SessionCreationPolicy.STATELESS`) — no HTTP session cookies or server-side token storage.
- **HMAC-SHA256 JWT signing & validation** — separate `JwtTokenProvider` (minting) and `JwtTokenValidator` (parsing/verifying) backed by fail-fast `@Validated` `JwtProperties`.
- **Role-based authorization** — `ROLE_CUSTOMER` and `ROLE_ADMIN` stored on `customers.role` (Flyway `V5__add_role_to_customers.sql`) and embedded in JWT claims.
- **Resource ownership enforcement** — `ResourceOwnershipService` centralizes owner-or-admin checks across customer profile and address endpoints.
- **Unified JSON error contracts** — `RestAuthenticationEntryPoint` (401), `RestAccessDeniedHandler` (403), and `GlobalExceptionHandler` all emit ShopFlow's `ApiResponse<T>` envelope.

## 2. Package & Component Map

| Package / Path | Class | Responsibility |
| --- | --- | --- |
| `com.shopflow.config` | `JwtProperties` | Binds and validates `app.security.jwt.{issuer,secret,expiration-seconds}`; fails fast on startup if missing, short (`< 32` chars), or `< 60s` expiry. |
| `com.shopflow.config` | `CorsProperties` | Binds `app.cors.allowed-origins` (`CORS_ALLOWED_ORIGINS`) for direct cross-origin browser requests. |
| `com.shopflow.config` | `SecurityConfig` | Configures stateless `SecurityFilterChain`, CORS, HTTP security headers (`nosniff`, `DENY`, `strict-origin-when-cross-origin`, `no-store`), disables CSRF/formLogin/httpBasic/logout, enables `@EnableMethodSecurity`, registers `JwtAuthenticationFilter` and custom 401/403 handlers. |
| `com.shopflow.security` | `JwtTokenProvider` | Signs JWTs containing `iss`, `sub` (customer UUID), `email`, `role`, `iat`, and `exp`. |
| `com.shopflow.security` | `JwtTokenValidator` | Verifies signature, issuer, expiration, UUID subject, non-blank claims, and valid `Role` enum membership; returns `ValidatedTokenClaims`. |
| `com.shopflow.security` | `JwtAuthenticationFilter` | `OncePerRequestFilter` extracting `Authorization: Bearer <token>`, validating claims, and populating `SecurityContextHolder`. Clears context on invalid/blank bearer tokens. |
| `com.shopflow.security` | `RestAuthenticationEntryPoint` | Writes UTF-8 JSON `401 Unauthorized` response (`error.code = "UNAUTHORIZED"`). |
| `com.shopflow.security` | `RestAccessDeniedHandler` | Writes UTF-8 JSON `403 Forbidden` response (`error.code = "FORBIDDEN"`). |
| `com.shopflow.security` | `ResourceOwnershipService` | Verifies the authenticated principal either matches `targetCustomerId` or holds `ROLE_ADMIN`; otherwise throws `AccessDeniedException`. |
| `com.shopflow.customer.model` | `Role` | Authorization enum (`ROLE_CUSTOMER`, `ROLE_ADMIN`). |
| `com.shopflow.auth.dto` | `LoginRequest`, `TokenResponse`, `AuthenticatedUserResponse` | Request/response Java records for login and current-principal endpoints. |
| `com.shopflow.auth.service` | `AuthService`, `AuthServiceImpl` | Normalizes email, performs BCrypt checks (with timing-safe dummy comparison for unknown emails), checks `AccountStatus.ACTIVE` after password match, and delegates token signing. |
| `com.shopflow.auth.controller` | `AuthController` | Exposes `POST /api/v1/auth/login` and `GET /api/v1/auth/me`. |
| `com.shopflow.common.exception` | `InvalidCredentialsException`, `AccountNotActiveException` | Explicit auth failures mapped in `GlobalExceptionHandler` to `401 INVALID_CREDENTIALS` and `403 ACCOUNT_NOT_ACTIVE`. |

## 3. Authentication & Authorization Flow

```mermaid
sequenceDiagram
    participant C as Client
    participant F as JwtAuthenticationFilter
    participant V as JwtTokenValidator
    participant A as AuthController / AuthServiceImpl
    participant P as JwtTokenProvider
    participant K as CustomerController
    participant O as ResourceOwnershipService

    C->>A: POST /api/v1/auth/login (email, password)
    A->>A: Normalize email + BCrypt verify + check AccountStatus.ACTIVE
    A->>P: generateToken(customer)
    P-->>A: Signed JWT (iss, sub, email, role, iat, exp)
    A-->>C: 200 OK ApiResponse<TokenResponse>

    C->>F: GET /api/v1/customers/{id} (Authorization: Bearer <jwt>)
    F->>V: validateAndParse(jwt)
    V-->>F: ValidatedTokenClaims(customerId, email, role)
    F->>F: Populate SecurityContextHolder
    F->>K: Forward authenticated request
    K->>O: assertOwnerOrAdmin(principal, customerId)
    O-->>K: Allowed (owner or ROLE_ADMIN) / AccessDeniedException (403)
    K-->>C: 200 OK ApiResponse<CustomerResponse>
```

## 4. Security Design Decisions

1. **Separated Minting & Validation:** Keeping `JwtTokenProvider` and `JwtTokenValidator` distinct enforces single responsibility and makes key-rotation and negative-path testing straightforward.
2. **Fail-Fast Configuration:** `JwtProperties` validates `@NotBlank issuer`, `@NotBlank @Size(min = 32) secret`, and `@Min(60) expirationSeconds` at application startup. No production signing secret is ever hardcoded.
3. **No Account Enumeration:** Unknown emails and wrong passwords both return `401 INVALID_CREDENTIALS`. A dummy BCrypt comparison runs for unknown emails to reduce timing side-channels. Account status (`SUSPENDED` / `INACTIVE`) is checked *only after* the password matches, preventing unauthenticated callers from probing account states.
4. **PII-Safe Logging:** Failed logins never log raw email addresses, passwords, or bearer tokens.
5. **Strict Role Claim Validation:** `JwtTokenValidator` validates the `role` claim against the `Role` enum (`ROLE_CUSTOMER`, `ROLE_ADMIN`) before setting Spring Security authorities.
6. **Consistent Error Envelopes:** Both filter-chain failures (`RestAuthenticationEntryPoint`, `RestAccessDeniedHandler`) and controller-level exceptions (`GlobalExceptionHandler`) return `ApiResponse<Void>` with matching codes (`UNAUTHORIZED`, `FORBIDDEN`, `INVALID_CREDENTIALS`, `ACCOUNT_NOT_ACTIVE`).
7. **Preserved Phase 2 Product Policy:** `/api/v1/products/**` remains publicly accessible until the planned admin RBAC rollout on catalog writes.

## 5. API Endpoints & Error Codes

| Method | Path | Access | Response |
| --- | --- | --- | --- |
| `POST` | `/api/v1/auth/login` | Public | `200 OK` — `TokenResponse { accessToken, tokenType, expiresInSeconds }` |
| `GET` | `/api/v1/auth/me` | Authenticated | `200 OK` — `AuthenticatedUserResponse { customerId, email, role }` |
| `POST` | `/api/v1/customers/register` | Public | `201 Created` — `CustomerResponse` (`role: ROLE_CUSTOMER`, no `passwordHash`) |
| `GET/PUT` | `/api/v1/customers/{customerId}` | Owner or `ROLE_ADMIN` | `200 OK` / `401` / `403` |
| `GET/POST/PUT/DELETE` | `/api/v1/customers/{customerId}/addresses/**` | Owner or `ROLE_ADMIN` | `200`/`201` / `401` / `403` |
| `GET` | `/actuator/health` | Public | `200 OK` |
| `*` | `/api/v1/products/**` | Public (Phase 2 policy) | Existing catalog responses |

| HTTP Status | `error.code` | Cause |
| --- | --- | --- |
| `400` | `VALIDATION_ERROR` | Missing or malformed login/registration payload |
| `401` | `INVALID_CREDENTIALS` | Unknown email or incorrect password |
| `401` | `UNAUTHORIZED` | Missing, malformed, expired, wrong-signature, or wrong-issuer bearer token |
| `403` | `ACCOUNT_NOT_ACTIVE` | Valid credentials for a `SUSPENDED` or `INACTIVE` account |
| `403` | `FORBIDDEN` | Authenticated caller lacks ownership or `ROLE_ADMIN` privilege |

## 6. Database Migration

`src/main/resources/db/migration/V5__add_role_to_customers.sql`:

- Adds `role VARCHAR(30) NOT NULL DEFAULT 'ROLE_CUSTOMER'` idempotently to `customers`.
- Enforces `CHECK (role IN ('ROLE_CUSTOMER', 'ROLE_ADMIN'))` at the database level.

## 7. Configuration

```yaml
app:
  security:
    jwt:
      issuer: ${JWT_ISSUER:shopflow}
      secret: ${JWT_SECRET:}
      expiration-seconds: ${JWT_EXPIRATION_SECONDS:3600}
```

Required environment variable:

```bash
export JWT_SECRET="$(openssl rand -base64 32)"
export JWT_ISSUER=shopflow
export JWT_EXPIRATION_SECONDS=3600
```

## 8. Testing & Verification

Unit tests (no Docker required):

```bash
./mvnw test -B
```

Covers:
- `JwtPropertiesTest` — config validation constraints
- `JwtTokenProviderTest` — claim contents, expiry, weak-key rejection
- `JwtTokenValidatorTest` — valid token, wrong signature, wrong issuer, expiry, missing claims, invalid UUID, unknown role, malformed token
- `JwtAuthenticationFilterTest` — valid bearer, missing header, non-Bearer scheme, blank token, invalid token clearing context
- `RestAuthenticationEntryPointTest` & `RestAccessDeniedHandlerTest` — 401/403 UTF-8 JSON `ApiResponse` envelopes
- `ResourceOwnershipServiceTest` — owner, admin, cross-customer denial, null guards
- `AuthServiceImplTest` — active login, normalization, unknown email dummy check, wrong password, inactive/suspended handling, status non-disclosure, `getCurrentUser`
- `AuthControllerTest` & `GlobalExceptionHandlerAuthTest` — HTTP status and envelope mapping

Integration tests (requires Docker running for Testcontainers PostgreSQL):

```bash
./mvnw verify -B
```

Covers:
- `JwtSecurityIT` — missing/malformed/tampered/expired/wrong-issuer tokens, `/api/v1/auth/me`, public endpoints
- `CustomerOwnershipSecurityIT` — cross-customer 403 on all profile/address routes, `ROLE_ADMIN` 200 override
- `AuthStatusSecurityIT` — mixed-case login, unknown email, suspended/inactive 403, wrong password on suspended 401
- `CustomerControllerIT` & `ProductControllerIT` — Phase 2 and Phase 3 regression checks
- `CorsAndHeadersSecurityIT` — allowed/disallowed CORS preflight checks and HTTP security headers
