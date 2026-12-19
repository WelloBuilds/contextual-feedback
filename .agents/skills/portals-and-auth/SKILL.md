---
name: portals-and-auth
description: Clarify dashboard vs admin portals and which auth principal each uses.
---

# Skill: Portals & Auth

## When to Use
- Before adding auth, middleware, policies, or portal-specific controllers/routes/tests.
- When choosing between `authUser` and `authAdmin`, or writing login helpers for tests.

## Portals

| Portal | Base path | Frontend repository | Audience | Auth principal |
| ------ | --------- | ------------------- | -------- | -------------- |
| **dashboard** | `/v1/dashboard/...` | `Cartivma-Dashboard` | Tenant/org APIs (org-scoped, usually with bouncer policies) | `authUser` → `User` |
| **admin** | `/v1/admin/...` | `Cartivma-Admin` | Cross-tenant / platform operator APIs | `authAdmin` → `Admin` |
| **store** | `/v1/store/...` | `Cartivma-Store` | Public storefront catalog + customer auth | `authCustomer` → `Customer` (optional; catalog is public) |
| **courier** | `/v1/courier/...` | none yet (Courier Mobile App later) | Courier auth for the future courier app | `authCourier` → `Courier` |
| **website** | `/v1/website/...` | `Cartivma-Website` | Public marketing catalog, including plans and prices | none; no store tenant headers |

Each frontend sets `NEXT_PUBLIC_API_BASE_URL` to its matching portal root:

- `Cartivma-Dashboard` → `http://localhost:3000/v1/dashboard` (frontend port `3001`)
- `Cartivma-Admin` → `http://localhost:3000/v1/admin` (frontend port `3003`)
- `Cartivma-Store` → `http://localhost:3000/v1/store` (frontend port `3002`)
- `Cartivma-Website` → `http://localhost:3000/v1/website` through `NEXT_PUBLIC_WEBSITE_API_BASE_URL` (frontend port `3004`)

Do not use the frontend repository names interchangeably. `Cartivma-Admin` is the
admin portal consumer; `Cartivma-Dashboard` is the tenant/org consumer; and
`Cartivma-Store` is the public storefront consumer.

The **dashboard** portal uses `User` via `authUser`. The **admin** portal uses `Admin` via `authAdmin`. The **store** portal resolves the tenant from `x-store-subdomain` / `x-store-host` headers via `OrganizationsService.resolveStoreTenant` and authenticates shoppers with `authCustomer`. The **courier** portal authenticates delivery staff with `authCourier` (`email` or `phone` + password) and does not require store tenant headers.

## Important Distinctions

- **`authUser`** — used by dashboard and admin feature code today.
- **`authCustomer`** — used by store portal customer auth (`/v1/store/auth/*`).
- **`authCourier`** — used by courier portal auth (`/v1/courier/auth/*`) and `GET /v1/courier/me`.
- **`authAdmin` / `Admin` model / `admins` feature** — platform-admin authentication uses the `admins` table and the separate `admins_api_tokens` token store.
- Test helpers: `loginAsUser()` for dashboard requests and `loginAsAdmin()` for admin requests.
- Test helper: `loginAsCustomer({ identifier, password, subdomain })` — store portal customer auth (sends `x-store-subdomain` header).
- Test helper: `loginAsCourier({ identifier, password })` — courier portal auth (email or phone, no tenant header).

## Seeded Login

After `bun axon db:seed --all` followed by `bun axon demo:org`:

| Portal | Identifier | Password |
| ------ | ---------- | -------- |
| dashboard | `owner@acme.test` | `Password@@1020` |
| admin (email) | `a.bassiony@icloud.com` | `Password@@1020` |
| admin (username) | `3adel_bassiony` | `Password@@1020` |

`bun axon db:seed --all` creates the platform admin account. Run `bun axon demo:org` separately
when dashboard users and tenant demo data are needed.

Store customers are not seeded by default — register via `POST /v1/store/auth/register` with `x-store-subdomain` (or `x-store-host`) headers, or create with `CustomerFactory` + password.

## Checklist

- [ ] `bun run lint` passes
- [ ] `bun run check` passes
- [ ] `bun run typecheck` passes
- [ ] New dashboard routes use `authUser` + dashboard middleware/policies as needed
- [ ] New admin routes use `authAdmin`
- [ ] Store catalog routes stay public; customer-only routes use `authCustomer` middleware
- [ ] Courier portal routes use `authCourier`; login is email or phone + password
- [ ] Tests use `loginAsUser()` for dashboard, `loginAsAdmin()` for admin, `loginAsCustomer()` for store customer auth, and `loginAsCourier()` for courier auth
- [ ] Admin auth remains email/username + password only; do not add admin passkey routes without an explicit product change
