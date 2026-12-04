---
name: add-router
description: Add or update feature route files and register them in top-level dashboard, admin, or store routes.
---

# Skill: Add a Router

> Apply the **Controller-Route Boundary** skill: routes only wire handlers and middleware — no business logic in route files.

## When to Use
- Use this skill when creating or editing route files under `routes/dashboard`, `routes/admin`, or `routes/store`.
- Use when wiring controller actions into API endpoints.

## Axon Command
```bash
bun axon make:router <feature> <name> [-p <portal>]
# e.g.
bun axon make:router accounts accounts -p dashboard
bun axon make:router accounts accounts -p admin
```

> `-p` is short for `--portal` (defaults to `dashboard`).

## File Location

```txt
src/features/<feature>/routes/<portal>/<name>Routes.ts
# e.g.
# src/features/accounts/routes/dashboard/accountsRoutes.ts
# src/features/accounts/routes/admin/accountsRoutes.ts
```

Portal base URLs:

```
/v1/dashboard/<prefix>     # dashboard (tenant/org APIs)
/v1/admin/<prefix>         # admin (cross-tenant / operator APIs)
/v1/store/<prefix>         # store (public storefront APIs)
```

Frontend ownership:

| Portal | Frontend repository |
| ------ | ------------------- |
| `dashboard` | `Cartivma-Dashboard` |
| `admin` | `Cartivma-Admin` |
| `store` | `Cartivma-Store` |

## Example

```ts
import { Elysia } from 'elysia'

import { handler } from '@/core/http/helpers/controllerHandler'

import AccountsController from '../../controllers/dashboard/AccountsController'

export const accountsRoutes = new Elysia({ prefix: '/accounts' })
	.get('/', handler(AccountsController.index))
	.get('/:id', handler(AccountsController.show))
	.post('/', handler(AccountsController.create))
	.put('/:id', handler(AccountsController.update))
	.delete('/:id', handler(AccountsController.delete))
	.post('/:id/archive', handler(AccountsController.archive))
```

## Registering Routes

`bun axon make:router` creates the feature route file and auto-registers it in
the matching dashboard or admin top-level routes file inside the auth-guarded
group. Store routers must be registered manually in
`src/routes/storeRoutes.ts`, because store routes are public and the generator
does not auto-register that portal.

If you create a router manually, import it and add `.use()` inside the auth-guarded group:

```ts
// src/routes/dashboardRoutes.ts
import { brandsRoutes } from '@/features/brands/routes/dashboard/brandsRoutes'
.use(brandsRoutes)

// src/routes/adminRoutes.ts
import { brandsRoutes } from '@/features/brands/routes/admin/brandsRoutes'
.use(brandsRoutes)

// src/routes/storeRoutes.ts
import { brandsRoutes } from '@/features/brands/routes/store/brandsRoutes'
.use(brandsRoutes)
```

## Rules

- Keep routes explicit — map each endpoint to a single controller method.
- Avoid business logic in route files; routes should only wire handlers and middleware.
- Auth enforcement lives at the route group level, not per individual route.
- HTTP verbs and URL patterns must follow REST conventions.
- Every mapped controller method must exist — no phantom routes.

## Checklist
- [ ] Route file generated via Axon CLI
- [ ] Endpoints mapped to existing controller methods
- [ ] Router registered in the correct top-level routes file (`dashboardRoutes.ts`, `adminRoutes.ts`, or `storeRoutes.ts`)
- [ ] Auth/portal grouping is correct (`dashboard`/`admin` guarded; `store` public)
- [ ] No business logic in route file
- [ ] `bun check` passes
- [ ] `bun lint` passes
