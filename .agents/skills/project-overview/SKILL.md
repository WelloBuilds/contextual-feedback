---
name: project-overview
description: High-level overview of the project — stack, structure, features, conventions, and key scripts.
---

# Skill: Project Overview

## When to Use
- Use this skill to understand the project structure before working on any task.
- Use as a reference for naming conventions, path aliases, feature anatomy, and available scripts.

## Stack

| Layer          | Technology                                                               |
| -------------- | ------------------------------------------------------------------------ |
| Runtime        | Bun                                                                      |
| HTTP Framework | Elysia v1.4                                                              |
| Language       | TypeScript                                                               |
| Database       | PostgreSQL via Knex (custom ORM)                                         |
| Cache / Queue  | CacheXS over Bun Redis + BullMQ with the Bun Redis adapter                |
| Validation     | Zod v4                                                                   |
| Email          | Resend                                                                   |
| Storage        | AWS S3                                                                   |
| Error Tracking | Sentry                                                                   |
| Testing        | Vitest                                                                   |
| i18n           | i18xs — supported locales defined in `src/config/i18nConfig.ts`          |

## Project Layout

```
src/
├── server.ts               # Elysia app entry point
├── client.ts               # Eden client export
├── routes/                 # Top-level route registration
│   ├── dashboardRoutes.ts        # Tenant/org API     → /v1/dashboard/
│   ├── adminRoutes.ts        # Admin API         → /v1/admin/
│   ├── storeRoutes.ts      # Public storefront  → /v1/store/
│   └── websiteRoutes.ts    # Public marketing site → /v1/website/
├── core/                   # Shared infrastructure (ORM, auth, cache, errors…)
├── features/               # One folder per domain feature
├── database/
│   ├── migrations/         # Knex migration files
│   └── seeders/            # Seed dispatcher (seed.ts)
├── config/                 # appConfig, authConfig, redisConfig…
├── constants/              # Global constants
├── helpers/                # Utility helpers
├── services/               # Global services
├── schemas/                # Shared Zod schemas
├── locales/                # Top-level i18n files per language
├── jobs/                   # BullMQ job definitions
└── tests/                  # Vitest global setup
```

## Cartivma Repository Topology

`Cartivma-APIs` is consumed by four dedicated Next.js frontend repositories. The
backend portal name determines both the API base URL and the owning frontend:

| Backend portal | Base path | Frontend repository | Frontend role |
| -------------- | --------- | ------------------- | ------------- |
| `admin` | `/v1/admin` | `Cartivma-Admin` | Platform/admin operator UI |
| `dashboard` | `/v1/dashboard` | `Cartivma-Dashboard` | Tenant/org dashboard UI |
| `store` | `/v1/store` | `Cartivma-Store` | Public customer storefront |
| `website` | `/v1/website` | `Cartivma-Website` | Public marketing website and plan catalog (no auth or tenant scope) |

The frontend's `NEXT_PUBLIC_API_BASE_URL` must be the matching portal root.
Cartivma-Website uses `NEXT_PUBLIC_WEBSITE_API_BASE_URL` for its portal root.
Keep `admin`, `dashboard`, and `store` API contracts separate when changing
routes, controllers, validators, serializers, or frontend consumers.

## Feature Anatomy

Every feature under `src/features/<name>/` follows this structure:

```
<feature>/
├── controllers/
│   ├── dashboard/          # Tenant dashboard controllers
│   ├── admin/                # Admin controllers
│   └── store/              # Public storefront controllers (optional)
├── routes/
│   ├── dashboard/          # Elysia route files
│   ├── admin/
│   └── store/
├── models/                 # BaseModel subclasses
├── validators/
│   ├── dashboard/          # Zod validators
│   └── admin/
├── serializers/
│   ├── dashboard/          # Response serializers
│   └── admin/
├── services/               # Business logic (static or context-aware)
├── enums/                  # TypeScript enums (as const)
├── types/                  # TypeScript types (optional)
├── locales/                # Feature-level translation JSON
├── policies/               # Authorization policies (optional)
├── factories/              # Test data factories (optional)
└── seeders/                # Database seeders (optional)
```

## Features

| Feature                | Description                        |
| ---------------------- | ---------------------------------- |
| `aiConnections`       | Merchant OAuth grants and revocable AI client connections |
| `catalogChanges`      | Expiring product content proposals and explicit approval |
| `addresses`            | Polymorphic customer addresses     |
| `admins`               | Administrator accounts        |
| `analytics`            | Store analytics reports (sales, rates, catalog, promotions) |
| `storeSessions`        | Storefront visit tracking and visitor/session/pageview reports |
| `attachments`          | File uploads and attachments       |
| `auditLogs`            | Organization-scoped entity activity history |
| `authentication`       | Auth flows (login, register, etc.) |
| `passkeys`             | WebAuthn passkey credentials |
| `brands`               | Organization-scoped product brands |
| `categories`           | Hierarchical product categories    |
| `collections`          | Flat product collections           |
| `couriers`             | Organization-scoped internal delivery staff |
| `collectionProducts`   | Collection-to-product assignments  |
| `contactMessages`      | Public website inquiries and platform admin review |
| `countries`            | Country reference data             |
| `currencies`           | Currency reference data            |
| `languages`            | Language reference data            |
| `loyalty`              | Customer loyalty wallet, ledger, cart holds, and store-settings program |
| `inventories`          | Per-location SKU stock, adjust/receive ledger, and fulfillment decrement |
| `inventoryMovements`   | Append-only inventory movement ledger entries |
| `purchaseOrders`       | Org-scoped supplier purchase orders with line-level receive into inventory |
| `purchaseOrderItems`   | Supplier purchase-order line items with accept/reject workflow |
| `transfers`            | Org-scoped stock transfers between locations with reserve until received |
| `transferItems`        | Line items within stock transfers |
| `storeLanguages`       | Tenant store languages             |
| `customerGroups`       | Organization customer groups       |
| `customers`            | Organization customer records      |
| `discountApplications` | Applied discount snapshots on orders |
| `discounts`            | Tenant discount rules and APIs     |
| `discountUsages`       | Confirmed discount redemptions     |
| `notes`                | Polymorphic notes                  |
| `orders`               | Tenant order lifecycle             |
| `orderItems`           | Product and SKU lines within orders |
| `orderShipments`       | Carrier booking, private labels, tracking history, and delivery synchronization |
| `organizations`        | Tenant organizations               |
| `permissions`          | Access-control permissions         |
| `plans`                | SaaS catalog (Pro / Max / Ultra) and entitlements |
| `options`              | Organization-scoped catalog options |
| `optionValues`         | Values belonging to catalog options |
| `products`             | Organization-scoped product catalog |
| `relatedProducts`      | Merchant-curated bidirectional product links |
| `profile`              | User profile                       |
| `reviews`              | Organization-scoped product reviews |
| `featureRequests`      | Platform feature requests with admin status workflow |
| `featureRequestVotes`  | Per-user votes on public feature requests |
| `releases`             | Platform changelog (admin CRUD/publish; dashboard published list/show) |
| `wishlists`            | Organization-scoped customer product wishlists |
| `subscribers`          | Organization-scoped newsletter consent (storefront, checkout, admin) |
| `reasons`              | Configurable workflow reasons        |
| `returnPolicies`       | Org-scoped reusable product return policies |
| `refundPolicies`       | Org-scoped reusable product refund policies |
| `faqs`                 | Org-scoped localized storefront FAQ entries |
| `warrantyPolicies`     | Org-scoped reusable product warranty policies |
| `guaranteePolicies`    | Org-scoped reusable product guarantee policies |
| `measurementCharts`    | Org-scoped reusable product measurement/size charts |
| `blogPosts`            | Organization-scoped blog posts (draft/publish, SEO, related products) |
| `blogCategories`       | Organization-scoped blog categories |
| `returns`              | Customer returns and status workflow |
| `returnItems`          | Order lines on a return |
| `roles`                | Access-control roles               |
| `settings`             | App settings                       |
| `storeSettings`           | Org store settings (general, branding, checkout, orders, development) |
| `skus`                 | Product stock-keeping units        |
| `states`               | State reference data               |
| `storeCurrencies`        | Tenant currencies and exchange rates |
| `subscriptionInvoices` | SaaS subscription invoices (trial, renewal) |
| `systemReasons`        | Global localized reasons for platform workflows |
| `systemPaymentMethods` | Platform subscription payment setup and activation |
| `subscriptions`        | Org plan subscriptions, trials, and renewals |
| `systemEnums`          | System-level enums                 |
| `taxes`                | Org-scoped country tax rates       |
| `shippingRates`          | Offline shipping rates (flat/weight + free shipping min amount) |
| `shippingCompanies`      | Global shipping company catalog and provider integrations |
| `storeShippingCompanies` | Encrypted organization installations and credential verification |
| `shippingRateStates`     | Join table linking shipping rates to states |
| `shippingRateWeightTiers`| Weight-based price tiers for shipping rates |
| `taxApplications`      | Applied tax snapshots on orders    |
| `users`                | User management                    |
| `vendors`              | Organization-scoped product vendors |
| `whatsapp`             | Per-store WhatsApp Cloud API order confirmation webhooks |
| `dataImports`          | Spreadsheet (XLSX) catalog and customer import           |
| `providerMigrations`   | API-driven catalog and customer migration from Shopify and other providers |
| `verificationCodes`    | Email/phone verification           |

## Authentication

- **Dashboard portal** — Bearer token via `authUser` (`User` model)
- **Admin portal** — Bearer token via `authAdmin` (`Admin` model)
- **Courier portal** — Bearer token via `authCourier` (`Courier` model); login with email or phone
- Admin login accepts email or username plus password; passkeys are not exposed in the admin portal
- Config: `src/config/authConfig.ts`
- See the **Portals & Auth** skill for details and test helpers

## Authorization

Use the `bouncer` service with policy classes:

```ts
await bouncer.authorize(ExamplePolicy, 'canList')
```

Policies live in `src/features/<name>/policies/`. See the **Add a Policy** skill.

## Path Aliases

`@/` maps to `src/`. Use it for all internal imports:

```ts
import Account from '@/features/accounts/models/Account'
import { exists } from '@/core/validator/rules'
```

## Naming Conventions

| Artifact          | Convention | Example                  |
| ----------------- | ---------- | ------------------------ |
| Files             | PascalCase | `AccountsController.ts`  |
| Route files       | camelCase  | `accountsRoutes.ts`      |
| Constant files    | camelCase  | `dummyUser.ts`           |
| Constant exports  | camelCase  | `dummyUser`              |
| DB columns        | snake_case | `primary_color`          |
| Model properties  | camelCase  | `primaryColor`           |
| API response keys | snake_case | `primary_color`          |

## Key Scripts

```bash
bun run dev      # Dev server (watch)
bun run test     # Run all tests (Vitest — do not use plain `bun test`)
bun lint         # ESLint
bun lint-fix     # ESLint auto-fix
bun check        # Type-check
bun migrate      # Run DB migrations
bun axon         # CLI tool (generators, seeders, db commands)
bun build        # Production build
bun start        # Run built server
```
