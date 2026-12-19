---
name: add-api-route
description: Add API endpoints to a feature by wiring routes, controllers, validators, and serializers.
---


# Skill: Add an API Route / Endpoint

> This skill orchestrates the full end-to-end flow. For individual pieces, read the dedicated skills:
> - **Add a Router** skill — create the route file and register it in the top-level routes.
> - **Add a Controller** skill — add controller methods, HTTPContext reference, and ORM query patterns.
> - **Add a Validator** skill — add Zod request validation with localized error messages.
> - **Add a Serializer** skill — shape the API response output.

## When to Use
- Use this skill when adding a complete new endpoint to a feature (route + controller + validator + serializer wired together).
- Use when setting up a new feature's full HTTP layer from scratch.
- For changes to a single piece only, use the individual skill instead.

## Order of Work

1. **Generate** the controller and router files via AdonisJS Ace.
2. **Wire** the route file — map HTTP verbs and paths to controller methods.
3. **Register** the router in `dashboardRoutes.ts` or `adminRoutes.ts`.
4. **Add** validator methods — one per controller action.
5. **Add or update** serializer methods to match the response shape needed.
6. **Run** `TypeScript check` and `configured lint command`.
7. **Synchronize APIDog** using the **Sync API Documentation to APIDog** skill.

## Ace Commands

```bash
node ace make:controller <feature>
# Project template or workflow required for make:router.
# e.g.
node ace make:controller examples
# Project template or workflow required for make:router.
```

> `-p` is short for `--portal` (defaults to `dashboard`). `--sd` is short for `--soft-delete`.

## Checklist

- [ ] `bun run lint` passes
- [ ] `bun run check` passes
- [ ] `bun run typecheck` passes
- [ ] Controller and router generated via AdonisJS Ace
- [ ] Route file created with correct Adonis router group prefix
- [ ] All controller methods referenced in the route file exist
- [ ] No unrouted controller methods — shared logic moved to services
- [ ] Route file imported and `.use()`d in `src/routes/<portal>Routes.ts`
- [ ] `MARK` comment before each controller method
- [ ] No validation logic in controllers — only `validateQuery` / `validateParam` / `validateBody`
- [ ] Errors use `throw new XxxError(...)` — never `response.badRequest(...)` or similar
- [ ] `bouncer.authorize` used where authorization is required
- [ ] Auth enforced at the route group level (not per-route)
- [ ] the TypeScript check passes
- [ ] the configured lint check passes
- [ ] APIDog module, feature folder, reusable schemas, and endpoint requests synchronized
