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
node ace make:controller events
# e.g.
node ace make:controller events
node ace make:controller episodes
node ace make:controller findings
```

> `-p` is short for `--portal` (defaults to `dashboard`). `--sd` is short for `--soft-delete`.

## File Location

```txt
apps/api/src/features/<feature>/controllers/<Name>_controller.ts
# e.g.
# apps/api/src/features/events/controllers/events_controller.ts
# apps/api/src/features/episodes/controllers/episodes_controller.ts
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
- Class name should be `<feature>Controller` for example `eventsController`

## Example

Reference implementation: `brands` dashboard controller + `BrandsService`.

```ts
import type { HttpContext } from '@adonisjs/core/http'

import { appConfig } from '@/config/appConfig'

import Event from '../../models/Event'
import EventsPolicy from '../../policies/EventsPolicy'
import EventsSerializer from '../../serializers/EventsSerializer'
import EventsService from '../../services/EventsService'
import EventsValidator from '../../validators/EventsValidator'

@inject()
export default class EventsController {

	// ------------------------------------------------------------
	// MARK: List Events
	// ------------------------------------------------------------
	public async index({ response, request, auth, bouncer }: HttpContext) {
		await bouncer.with(EventsPolicy).authorize('canList')

		const {
			sortBy,
			orderBy,
			page,
			perPage,
			search,
			type,
			visitorId,
			sessionId,
		} = await request.validateUsing(EventsValidator.list)

		const user = auth.getUserOrFail()

		const events = await Event.query()
			.where('workspaceId', user.workspaceId)
			.if(type, (query) => query.where('type', type))
			.if(visitorId, (query) => query.where('visitorId', visitorId))
			.if(sessionId, (query) => query.where('sessionId', sessionId))
			.search(search)
			.orderBy(
				sortBy ?? appConfig.database.sortBy,
				orderBy ?? appConfig.database.orderBy
			)
			.paginate(page, perPage)

		return response.ok(await this.serializer.serializePaginated(EventsSerializer, 'brief', events )

		)
	}

	// ------------------------------------------------------------
	// MARK: Show Event
	// ------------------------------------------------------------
	public async show({ response, request, auth, bouncer }: HttpContext) {
		await bouncer.with(EventsPolicy).authorize('canShow')

		const {
			params: { id },
		} = await request.validateUsing(EventsValidator.show)

		const user = auth.getUserOrFail()

		const event = await Event.query()
			.where('id', id)
			.where('workspaceId', user.workspaceId)
			.firstOrFail()

		return response.ok(await this.serializer.serializePaginated(EventsSerializer, 'full', event ))
	}

	// ------------------------------------------------------------
	// MARK: Create Event
	// ------------------------------------------------------------
	public async create({ response, request, bouncer }: HttpContext) {
		await bouncer.with(EventsPolicy).authorize('canCreate')

		const body = await request.validateUsing(EventsValidator.create)

		const event = await this.eventsService.create(body)
		
		return response.created(await this.serializer.serializePaginated(EventsSerializer, 'upserted', event ))
	}

	// ------------------------------------------------------------
	// MARK: Update Event
	// ------------------------------------------------------------
	public async update({ response, request, bouncer }: HttpContext) {
		await bouncer.with(EventsPolicy).authorize('canUpdate')

		const {
			params: { id },
		} = await request.validateUsing(EventsValidator.show)
		const body = await request.validateUsing(EventsValidator.update)

		const event = await this.eventsService.update(id, body)

		return response.ok(await this.serializer.serializePaginated(EventsSerializer, 'upserted', event ))
	}

	// ------------------------------------------------------------
	// MARK: Delete Event
	// ------------------------------------------------------------
	public async delete({ response, request, i18n, bouncer }: HttpContext) {
		await bouncer.with(EventsPolicy).authorize('canDelete')

		const {
			params: { id },
		} = await request.validateUsing(EventsValidator.show)

		await this.eventsService.delete(id)

		return response.message(i18n.t('Events.Event_Deleted_Successfully_Message'))
	}

	// ------------------------------------------------------------
	// MARK: Activate Event
	// ------------------------------------------------------------
	public async activate({ response, request, i18n, bouncer }: HttpContext) {
		await bouncer.with(EventsPolicy).authorize('canActivate')

		const {
			params: { id },
		} = await request.validateUsing(EventsValidator.show)

		await this.eventsService.activate(id)

		return response.message( i18n.t('Events.Event_Activated_Successfully_Message'))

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
