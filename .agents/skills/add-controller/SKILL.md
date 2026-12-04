---
name: add-controller
description: Add or update HTTP controllers with thin actions that delegate mutations to feature services.
---

# Skill: Add a Controller

> Apply the **Controller-Route Boundary** skill: every controller method must be reachable from a route; mutations belong in services.
> Apply the **Add Service** skill when implementing any action other than `index` / `show`.
> Apply the **Marks + Comment Style** skill: add a `MARK` comment before each routed controller method.
> For errors, always `throw new XxxError(...)` — never use `response.badRequest(...)` or similar. See the **Throw Custom Errors** skill.

## When to Use
- Use this skill when creating or changing controller methods in `controllers/dashboard` or `controllers/admin`.
- Use when introducing new HTTP actions while keeping controllers thin.

## Axon Command
```bash
bun axon make:controller <feature> <name> [-p <portal>] [--sd]
# e.g.
bun axon make:controller brands BrandsController -p dashboard
bun axon make:controller brands BrandsController -p admin
bun axon make:controller brands BrandsController -p dashboard --sd
```

> `-p` is short for `--portal` (defaults to `dashboard`). `--sd` is short for `--soft-delete`.

## File Location

```txt
src/features/<feature>/controllers/<portal>/<Name>Controller.ts
# e.g.
# src/features/brands/controllers/dashboard/BrandsController.ts
# src/features/brands/controllers/admin/BrandsController.ts
```

## Rules

- One `MARK` section per routed controller method.
- Keep controller methods orchestration-only: authorize → validate → call service (or query for reads) → serialize → return.
- Do not place validation logic or business logic in controllers.
- Every controller method must be reachable from a route file — no orphan methods.
- For success text responses, use `response.message(...)`.

### Service Boundary (required)

| Controller method | Where the work lives |
| --- | --- |
| `index` (list) | Controller — query the model directly |
| `show` (detail) | Controller — `findOrFail` on the model directly |
| **Every other method** (`create`, `update`, `delete`, `activate`, `deactivate`, `changeVisibility`, …) | **Feature service** via `service.call(FeatureService, 'method', …)` |

- Controllers must **not** call `Model.create` / `update` / `softDelete` / `delete` for mutations.
- Controllers must **not** call `AuditLogsService` for mutations the feature service already records.
- Pass the validated body/params into the service; do not re-derive org scope in the controller for mutations (the service resolves `authUser` / `organizationId`).

## Example

Reference implementation: `brands` dashboard controller + `BrandsService`.

```ts
import { appConfig } from '@/config/appConfig'
import type { HTTPContext } from '@/core/http/types/HTTPContext'

import Brand from '../../models/Brand'
import BrandsPolicy from '../../policies/dashboard/BrandsPolicy'
import BrandsSerializer from '../../serializers/dashboard/BrandsSerializer'
import BrandsService from '../../services/BrandsService'
import BrandsValidator from '../../validators/dashboard/BrandsValidator'

export default class BrandsController {
	// ------------------------------------------------------------
	// MARK: List Brands
	// ------------------------------------------------------------
	public static async index({ response, validator, serializer, authUser, bouncer }: HTTPContext) {
		await bouncer.authorize(BrandsPolicy, 'canList')

		const { sortBy, orderBy, page, perPage, search, status, visibility } = await validator.validateQuery(
			BrandsValidator,
			'list'
		)
		const user = await authUser.getEntityOrFail()

		const brands = await Brand.query()
			.where('organizationId', user.organizationId)
			.if(status, (query) => query.where('status', status))
			.if(visibility, (query) => query.where('visibility', visibility))
			.preload('thumbnail')
			.search(search)
			.orderBy(sortBy ?? appConfig.database.sortBy, orderBy ?? appConfig.database.orderBy)
			.paginate(page, perPage)

		return response.ok(await serializer.serializePaginated(BrandsSerializer, 'brief', brands))
	}

	// ------------------------------------------------------------
	// MARK: Show Brands
	// ------------------------------------------------------------
	public static async show({ response, validator, serializer, i18n, authUser, bouncer }: HTTPContext) {
		await bouncer.authorize(BrandsPolicy, 'canShow')

		const params = await validator.validateParam(BrandsValidator, 'show')
		const user = await authUser.getEntityOrFail()

		const brand = await Brand.findOrFail(params.id, {
			queryBuilder: (query) => query.where('organizationId', user.organizationId).preload('thumbnail'),
			message: i18n.t('Brands.Brand_Not_Found_Message'),
		})

		return response.ok(await serializer.serializeOne(BrandsSerializer, 'full', brand))
	}

	// ------------------------------------------------------------
	// MARK: Create Brands
	// ------------------------------------------------------------
	public static async create({ response, validator, serializer, service, bouncer }: HTTPContext) {
		await bouncer.authorize(BrandsPolicy, 'canCreate')

		const body = await validator.validateBody(BrandsValidator, 'create')

		const brand = await service.call(BrandsService, 'create', body)

		return response.created(await serializer.serializeOne(BrandsSerializer, 'upserted', brand))
	}

	// ------------------------------------------------------------
	// MARK: Update Brands
	// ------------------------------------------------------------
	public static async update({ response, validator, serializer, service, bouncer }: HTTPContext) {
		await bouncer.authorize(BrandsPolicy, 'canUpdate')

		const params = await validator.validateParam(BrandsValidator, 'show')
		const body = await validator.validateBody(BrandsValidator, 'update')

		const brand = await service.call(BrandsService, 'update', params.id, body)

		return response.ok(await serializer.serializeOne(BrandsSerializer, 'upserted', brand))
	}

	// ------------------------------------------------------------
	// MARK: Delete Brands
	// ------------------------------------------------------------
	public static async delete({ response, validator, i18n, service, bouncer }: HTTPContext) {
		await bouncer.authorize(BrandsPolicy, 'canDelete')

		const params = await validator.validateParam(BrandsValidator, 'show')

		await service.call(BrandsService, 'delete', params.id)

		return response.message(i18n.t('Brands.Brand_Deleted_Successfully_Message'))
	}

	// ------------------------------------------------------------
	// MARK: Activate Brand
	// ------------------------------------------------------------
	public static async activate({ response, validator, i18n, service, bouncer }: HTTPContext) {
		await bouncer.authorize(BrandsPolicy, 'canActivate')

		const { id } = await validator.validateParam(BrandsValidator, 'show')

		await service.call(BrandsService, 'activate', id)

		return response.message(i18n.t('Brands.Brand_Activated_Successfully_Message'))
	}
}
```

## HTTPContext Reference

### Response Methods

| Method                  | Status | Description                   |
| ----------------------- | ------ | ----------------------------- |
| `response.ok(data)`     | 200    | Success with JSON body        |
| `response.created(data)`| 201    | Created with JSON body        |
| `response.accepted(data)`| 202   | Accepted                      |
| `response.noContent()`  | 204    | No body                       |
| `response.message(msg)` | 200    | `{ message: '...' }` response |

### Validation Helpers

| Method                                 | Usage                 |
| -------------------------------------- | --------------------- |
| `validator.validateQuery(Cls, method)` | Validate query string |
| `validator.validateParam(Cls, method)` | Validate URL params   |
| `validator.validateBody(Cls, method)`  | Validate request body |

### Serializer Helpers

| Method                                                   | Usage                      |
| -------------------------------------------------------- | -------------------------- |
| `serializer.serializeOne(Cls, method, item)`             | Serialize single item      |
| `serializer.serializeMany(Cls, method, items)`           | Serialize array of items   |
| `serializer.serializePaginated(Cls, method, pageResult)` | Serialize paginated result |

### Service Helpers

| Method | Usage |
| --- | --- |
| `service.call(Service, 'method', ...args)` | Instantiate context-aware service and call one method |
| `service.make(Service)` | Get per-request singleton instance |

### Other Context Helpers

| Property / Method                              | Usage                                       |
| ---------------------------------------------- | ------------------------------------------- |
| `authUser.id`                                  | Current user ID (`Promise<string>`)         |
| `authUser.check()`                             | Returns `true` if user is authenticated     |
| `authAdmin.check()`                            | Returns `true` if admin is authenticated    |
| `bouncer.authorize(Policy, 'action')`          | Authorize via policy — throws 403 if denied |
| `i18n.t('key')`                                | Translate a string                          |
| `i18n.localizeValue('Feature.Key', enumValue)` | Localize enum value                         |

## Common ORM Query Patterns (index / show only)

```ts
// List with filters — allowed in index
const items = await Example.query()
	.where('organizationId', user.organizationId)
	.if(status, (q) => q.where('status', status))
	.preload('relation')
	.orderBy('created_at', 'desc')
	.search(search)
	.paginate(page, perPage)

// Find or 404 — allowed in show
const item = await Example.findOrFail(id, {
	message: i18n.t('Examples.Example_Not_Found_Message'),
	queryBuilder: (q) => q.where('organizationId', user.organizationId).preload('relation'),
})
```

Mutations (`create` / `update` / `delete` / status changes) must go through the feature service — do not inline them in the controller.

## Checklist
- [ ] Controller generated via Axon CLI
- [ ] `MARK` comments present for each routed method
- [ ] No validation logic in controllers — only `validateQuery` / `validateParam` / `validateBody` calls
- [ ] `index` / `show` query models in the controller
- [ ] Every other method calls `service.call(FeatureService, …)` (or static service helper when appropriate)
- [ ] No mutation / audit logic left in the controller
- [ ] All methods reachable from a route — no orphan controller methods
- [ ] Errors use `throw new XxxError(...)` — never `response.badRequest(...)` or similar
- [ ] `bouncer.authorize` used where authorization is required
- [ ] Auth enforced at the route group level (not per-route)
- [ ] `bun check` passes
- [ ] `bun lint` passes
