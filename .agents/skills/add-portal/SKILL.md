---
name: add-portal
description: Add a new portal (dashboard, admin, etc.) to an existing feature.
---

# Skill: Add a Portal to an Existing Feature

> Apply the **Axon-First Development** skill: generate scaffolding with Axon CLI before manual edits.
> Apply the **Add a Router** skill when wiring controller actions into the portal route file.

## When to Use
- A feature exists with one portal and you need to add another (e.g. `admin`, `partner`).
- A feature was created without portal-specific files and now needs them.

## Current Frontend Ownership

The existing backend portals are consumed by these separate frontend
repositories:

| Backend portal | Frontend repository | Local API base |
| -------------- | ------------------- | -------------- |
| `admin` | `Cartivma-Admin` | `http://localhost:3000/v1/admin` |
| `dashboard` | `Cartivma-Dashboard` | `http://localhost:3000/v1/dashboard` |
| `store` | `Cartivma-Store` | `http://localhost:3000/v1/store` |
| `courier` | none yet | `http://localhost:3000/v1/courier` |
| `website` | `Cartivma-Website` | `http://localhost:3000/v1/website` |

When adding or changing a portal, update the matching frontend contract and
keep its `NEXT_PUBLIC_API_BASE_URL` pointed at that portal. Do not treat the
admin frontend as the dashboard frontend.

## Axon Command
```bash
bun axon make:portal <feature> <portal>
# e.g.
bun axon make:portal notes admin
```

Interactive prompts let you choose:
- Files to generate: controller, serializer, validator, router (all selected by default)
- Soft delete: yes / no (if controller is selected)

> Validators extend `BaseValidator.for(Model)` and use `this.showId()`, which reads `model.useUUID`. There is no `--uuid` flag on `make:validator` / `make:portal` — set UUID on the model instead (`make:model … --uuid` or `make:feature -u`).

## Generated Files

The command creates portal-specific files under the feature directory:

```
src/features/<feature>/
├── controllers/<portal>/<Feature>sController.ts
├── serializers/<portal>/<Feature>sSerializer.ts
├── validators/<portal>/<Feature>sValidator.ts
└── routes/<portal>/<feature>Routes.ts
```

## Portal Routes File Convention

Each portal has its own dedicated top-level routes file in `src/routes/`:

```
src/routes/dashboardRoutes.ts         # dashboard portal
src/routes/adminRoutes.ts        # admin portal
src/routes/<portal>Routes.ts    # any new portal
```

If the portal is new (no `src/routes/<portal>Routes.ts` exists yet), create its top-level routes file following the same pattern as the existing ones.

**Authenticated portals** (`dashboard`, `admin`) use auth middleware + an auth-guarded group:

```ts
// src/routes/<portal>Routes.ts
import Elysia from 'elysia'

import type { HTTPContext } from '@/core/http/types/HTTPContext'
import AuthenticationMiddleware from '@/features/authentication/middlewares/<portal>/AuthenticationMiddleware'
import { authenticationRoutes } from '@/features/authentication/routes/<portal>/authenticationRoutes'

export const <portal>Routes = new Elysia({ prefix: '/<portal>' })
	.use(authenticationRoutes)
	.guard(
		{
			beforeHandle: async (context) => {
				await AuthenticationMiddleware.checkAuth(context as unknown as HTTPContext)
			},
		},
		(router) =>
			router
				// feature routes go here
	)
```

**Public portals** (`store`) skip auth and mount feature routes directly. Tenant scope is resolved from `x-store-subdomain` / `x-store-host` headers via `OrganizationsService.resolveStoreTenant` (validated by store `OrganizationsValidator`). At least one header is required.

The public `website` portal mounts routes in `src/routes/websiteRoutes.ts` without
authentication or store tenant resolution. Its plan catalog is global and only
returns active, public plans. Register new website routers in that file manually.

```ts
// src/routes/storeRoutes.ts
import Elysia from 'elysia'

import { brandsRoutes } from '@/features/brands/routes/store/brandsRoutes'

export const storeRoutes = new Elysia({ prefix: '/store' }).use(brandsRoutes)
```

> Controllers call `await service.call(OrganizationsService, 'resolveStoreTenant')` before feature query/body validation. `ServiceContext` includes `validator` so the service can run `validateHeaders`.
>
> `bun axon make:router --portal=store` only knows how to register into `dashboardRoutes` / `adminRoutes`. For the store portal, create the feature router manually and register it in `src/routes/storeRoutes.ts`.

## Steps After Scaffolding

### 1. Customize generated files

- **Controller** — adjust methods, add/remove endpoints, wire up services
- **Serializer** — define `summary`, `brief`, `full`, and `upserted` shapes for the portal's needs
- **Validator** — add field-level validation rules with localized messages
- **Router** — adjust route paths, add middleware and policies as needed

### 2. Register routes in the portal routes file

Import and mount the feature router in the portal's top-level routes file:

```ts
// src/routes/<portal>Routes.ts
import { notesRoutes } from '@/features/notes/routes/<portal>/notesRoutes'

// inside the auth-guarded group:
.use(notesRoutes)
```

### 3. Mount the portal in `src/server.ts` (new portals only)

If `src/routes/<portal>Routes.ts` is newly created, import and mount it in `src/server.ts` alongside the existing portals:

```ts
// src/server.ts
import { <portal>Routes } from '@/routes/<portal>Routes'

export const app = new Elysia({ prefix: '/v2' })
	// ...existing plugins...
	.use(dashboardRoutes)
	.use(adminRoutes)
	.use(<portal>Routes)   // ← add here
	.listen(process.env.PORT || 3000)
```

## Checklist
- [ ] Portal files generated via `bun axon make:portal <feature> <portal>`
- [ ] Controller customized for portal-specific logic
- [ ] Serializer shapes match portal needs
- [ ] Validator rules appropriate for the portal
- [ ] `src/routes/<portal>Routes.ts` exists — create it if this is a new portal
- [ ] Feature router imported and `.use()`d in `src/routes/<portal>Routes.ts`
- [ ] New portal mounted in `src/server.ts` (new portals only)
- [ ] `bun check` passes
- [ ] `bun lint` passes
