---
name: controller-route-boundary
description: Rules for keeping controllers thin, routes explicit, and mutations in feature services.
---


# Skill: Controller-Route Boundary

> Pair with the **Add Controller** and **Add Service** skills.
> Pair with the **Add Validator** skill for request validation responsibilities.
> Pair with the **Marks + Comment Style** skill to keep only meaningful comments and use MARK sections consistently.

## When to Use
- Use this skill whenever implementing or editing controllers, routes, or feature business logic.
- Use when deciding whether logic belongs in a controller or a service.

## Core Rule

- Controller methods must map directly to declared routes — one route, one controller method.
- Controllers orchestrate only: authorize → validate → **service** (mutations) or **model query** (list/show) → serialize → return.
- Every controller method except `index` and `show` must call a matching feature service method.

## What Belongs in Controllers

- Request validation calls (`validateQuery`, `validateParam`, `validateBody`)
- Authorization checks for that endpoint (`bouncer.authorize`)
- **`index` / `show`**: org-scoped model queries and `findOrFail`
- **All other actions**: `service.call(FeatureService, 'method', …)` then serialize / `response.message`
- Response shaping via serializers and response helpers

## What Does NOT Belong in Controllers

- Helper methods that are never routed
- Mutations (`create` / `update` / `delete` / activate / deactivate / visibility / workflows)
- Audit log recording for those mutations
- Multi-step business workflows
- Hand-written create/update payload types (services use `ValidatorInput`)

## Service Placement Rules

| Action | Location |
| --- | --- |
| `index`, `show` | Controller (model query) |
| `create`, `update`, `delete`, `activate`, `deactivate`, `changeVisibility`, … | Feature service |
| Logic used by jobs, seeders, scripts, or multiple portals | Feature service |
| Tenant/org audit logging | Feature service (not the controller) |

Reference / global features (countries, currencies, states, languages, …) still use services for mutations when applicable, but skip audit logging — see the **Add Service** skill.

## Workflow

1. Define routes first in `src/features/<feature>/routes/<portal>/<feature>Routes.ts`
2. Ensure every controller method is referenced by at least one route
3. Implement `index` / `show` queries in the controller
4. Implement every other action in `src/features/<feature>/services/<Feature>Service.ts` and call it from the controller
5. Keep route handlers thin and explicit

## Checklist

- [ ] `bun run lint` passes
- [ ] `bun run check` passes
- [ ] `bun run typecheck` passes
- [ ] Every controller method is linked in a route file
- [ ] No dead/unrouted controller methods remain
- [ ] `index` / `show` stay in the controller
- [ ] Every other controller method calls the feature service
- [ ] No mutation or audit logic left in controllers
- [ ] Route file and controller method names stay in sync
- [ ] Controllers contain no helper methods or business workflows
