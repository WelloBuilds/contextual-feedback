---
name: add-portal
description: Add a new portal (dashboard, admin, etc.) to an existing feature.
---


# Skill: Add a Portal to an Existing Feature

> Apply the **CLI First Development** skill: generate scaffolding with AdonisJS Ace before manual edits.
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

## Ace Command
```bash
# Project template or workflow required for make:portal.
# e.g.
# Project template or workflow required for make:portal.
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

~~~ts
// src/features/notes/routes/<portal>/notesRoutes.ts
import router from '@adonisjs/core/services/router'
import NotesController from '../../controllers/<portal>/NotesController.js'

router.group(() => {
  router.get('/', [NotesController, 'list'])
}).prefix('/<portal>/notes')
~~~

**Public portals** (`store`) skip auth and mount feature routes directly. Tenant scope is resolved from `x-store-subdomain` / `x-store-host` headers via `OrganizationsService.resolveStoreTenant` (validated by store `OrganizationsValidator`). At least one header is required.

The public `website` portal mounts routes in `src/routes/websiteRoutes.ts` without
authentication or store tenant resolution. Its plan catalog is global and only
returns active, public plans. Register new website routers in that file manually.

~~~ts
// src/routes/storeRoutes.ts
import '../features/brands/routes/store/brandsRoutes.js'
~~~

> Controllers call `await service.call(OrganizationsService, 'resolveStoreTenant')` before feature query/body validation. `ServiceContext` includes `validator` so the service can run `validateHeaders`.
>
> The feature-file template does not register portal routes. Create the portal route module and import it from `src/routes/storeRoutes.ts`.

## Steps After Scaffolding

### 1. Customize generated files

- **Controller** — adjust methods, add/remove endpoints, wire up services
- **Serializer** — define `summary`, `brief`, `full`, and `upserted` shapes for the portal's needs
- **Validator** — add field-level validation rules with localized messages
- **Router** — adjust route paths, add middleware and policies as needed

### 2. Register routes in the portal routes file

Import and mount the feature router in the portal's top-level routes file:

~~~ts
// src/routes/<portal>Routes.ts
import '../features/notes/routes/<portal>/notesRoutes.js'
~~~

### 3. Register the portal in `start/routes.ts` (new portals only)

If `src/routes/<portal>Routes.ts` is newly created, import it from `start/routes.ts` alongside the existing portals:

~~~ts
// start/routes.ts
import '../src/routes/<portal>Routes.js'
~~~

## Checklist

- [ ] `bun run lint` passes
- [ ] `bun run check` passes
- [ ] `bun run typecheck` passes
- [ ] Portal files generated via the planned make:portal workflow
- [ ] Controller customized for portal-specific logic
- [ ] Serializer shapes match portal needs
- [ ] Validator rules appropriate for the portal
- [ ] `src/routes/<portal>Routes.ts` exists — create it if this is a new portal
- [ ] Feature route module imported in `src/routes/<portal>Routes.ts`
- [ ] New portal registered in `start/routes.ts` (new portals only)
- [ ] the TypeScript check passes
- [ ] the configured lint check passes
