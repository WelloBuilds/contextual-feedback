---
name: add-router
description: Add or update feature route files and register them in top-level dashboard, admin, or store routes.
---


# Skill: Add a Router

> Apply the **Controller-Route Boundary** skill: routes only wire handlers and middleware — no business logic in route files.

## When to Use
- Use this skill when creating or editing route files under `routes/dashboard`, `routes/admin`, or `routes/store`.
- Use when wiring controller actions into API endpoints.

## Ace Command

~~~bash
node ace make:route <feature>
~~~

## File Location

~~~txt
src/features/<feature>/routes/<feature>Route.ts
~~~

Portal-specific route directories can be added when a feature needs separate API surfaces.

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

~~~ts
import router from '@adonisjs/core/services/router'
import ReportsController from '../controllers/ReportsController.js'

router.get('/reports', [ReportsController, 'list'])
~~~
Import the route module from start/routes.ts.

```ts
import router from '@adonisjs/core/services/router'
import AccountsController from '../../controllers/dashboard/AccountsController.js'

router.group(() => {
  router.get('/', [AccountsController, 'index'])
  router.get('/:id', [AccountsController, 'show'])
  router.post('/', [AccountsController, 'create'])
  router.put('/:id', [AccountsController, 'update'])
  router.delete('/:id', [AccountsController, 'delete'])
  router.post('/:id/archive', [AccountsController, 'archive'])
}).prefix('/accounts')
```

## Registering Routes

Import the route module in `start/routes.ts` so Adonis registers its routes.

~~~ts
import '../src/features/accounts/routes/accountsRoute.js'
~~~

For separate portal modules, import the appropriate feature route modules from each portal's registration file and import that file from `start/routes.ts`. Keep the route prefix and controller action names consistent with the API contract.

## Rules

- Keep routes explicit — map each endpoint to a single controller method.
- Avoid business logic in route files; routes should only wire handlers and middleware.
- Auth enforcement lives at the route group level, not per individual route.
- HTTP verbs and URL patterns must follow REST conventions.
- Every mapped controller method must exist — no phantom routes.

## Checklist

- [ ] `bun run lint` passes
- [ ] `bun run check` passes
- [ ] `bun run typecheck` passes
- [ ] Route file generated via AdonisJS Ace
- [ ] Endpoints mapped to existing controller methods
- [ ] Router registered in the correct top-level routes file (`dashboardRoutes.ts`, `adminRoutes.ts`, or `storeRoutes.ts`)
- [ ] Auth/portal grouping is correct (`dashboard`/`admin` guarded; `store` public)
- [ ] No business logic in route file
- [ ] the TypeScript check passes
- [ ] the configured lint check passes
