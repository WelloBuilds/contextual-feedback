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

## Ace Command
```bash
node ace make:controller <feature>
# e.g.
node ace make:controller events
node ace make:controller episodes
node ace make:controller findings
```

Run from `apps/api`. Use `--dry-run` to preview the generated file.

## File Location

~~~txt
src/features/<feature>/controllers/<Feature>Controller.ts
# src/features/events/controllers/EventsController.ts
# src/features/episodes/controllers/EpisodesController.ts
~~~

## Rules

- One `MARK` section per routed controller method.
- Keep controller methods orchestration-only: authorize → validate → call service (or query for reads) → serialize → return.
- Do not place validation logic or business logic in controllers.
- Every controller method must be reachable from a route file — no orphan methods.
- For success text responses, use `response.ok({ message })`.

### Service Boundary (required)

| Controller method | Where the work lives |
| --- | --- |
| `index` (list) | Controller — query the model directly |
| `show` (detail) | Controller — `findOrFail` on the model directly |
| **Every other method** (`create`, `update`, `delete`, `activate`, `deactivate`, `changeVisibility`, …) | **Feature service** via `service.call(FeatureService, 'method', …)` |

- Controllers must **not** call `Model.create` / `update` / `softDelete` / `delete` for mutations.
- Controllers must **not** call `AuditLogsService` for mutations the feature service already records.
- Pass the validated body/params into the service; do not re-derive org scope in the controller for mutations (the service resolves `authUser` / `organizationId`).
- Use a PascalCase class name such as `EventsController`.

## Example

This example shows the structure for a new feature after its validator, service and serializer are implemented. Existing endpoints retain their current response contracts.

~~~ts
import type { HttpContext } from '@adonisjs/core/http'
import { and, asc, desc, eq } from 'drizzle-orm'
import { search } from '../../../core/queries/search.js'
import { db } from '../../../db/index.js'
import { events } from '../../../models/event.model.js'
import { NotFoundError } from '../../../core/errors/http_errors.js'
import { parseInput } from '../../../core/validation/parse_input.js'
import EventsService from '../services/EventsService.js'
import EventsSerializer from '../serializers/EventsSerializer.js'
import EventsValidator from '../validators/eventsValidator.js'

export default class EventsController {
  // ------------------------------------------------------------
  // MARK: List Events
  // ------------------------------------------------------------
  async index({ request, response }: HttpContext) {
    const query = parseInput(EventsValidator.list(), request.qs())
    const rows = await db.select().from(events)
      .where(and(
        eq(events.workspaceId, query.workspaceId),
        query.visitorId ? eq(events.visitorId, query.visitorId) : undefined,
        query.sessionId ? eq(events.sessionId, query.sessionId) : undefined,
        search(query.search, events.type),
      ))
      .orderBy((query.orderBy === 'asc' ? asc : desc)(events[query.sortBy]))
      .limit(query.perPage)
      .offset((query.page - 1) * query.perPage)
    return response.ok(rows.map((event) => EventsSerializer.brief(event)))
  }

  // ------------------------------------------------------------
  // MARK: Show Event
  // ------------------------------------------------------------
  async show({ params, response }: HttpContext) {
    const { id } = parseInput(EventsValidator.show(), params)
    const [event] = await db.select().from(events).where(eq(events.id, id)).limit(1)
    if (!event) throw new NotFoundError('Event not found')
    return response.json(EventsSerializer.full(event))
  }

  // ------------------------------------------------------------
  // MARK: Create Event
  // ------------------------------------------------------------
  async create({ request, response }: HttpContext) {
    const body = parseInput(EventsValidator.create(), request.body())
    const event = await EventsService.create(body)
    return response.created(EventsSerializer.upserted(event))
  }

  // ------------------------------------------------------------
  // MARK: Update Event
  // ------------------------------------------------------------
  async update({ params, request, response }: HttpContext) {
    const { id } = parseInput(EventsValidator.show(), params)
    const body = parseInput(EventsValidator.update(), request.body())
    const event = await EventsService.update(id, body)
    return response.json(EventsSerializer.upserted(event))
  }

  // ------------------------------------------------------------
  // MARK: Delete Event
  // ------------------------------------------------------------
  async delete({ params, response }: HttpContext) {
    const { id } = parseInput(EventsValidator.show(), params)
    await EventsService.delete(id)
    return response.noContent()
  }
}
~~~

### HTTP Context Reference

`HttpContext` provides `request`, `response` and `params`. Read query parameters with `request.qs()`, the body with `request.body()` and path parameters from `params`.

| Response | Use |
| --- | --- |
| `response.ok(body)` | 200 |
| `response.created(body)` | 201 |
| `response.accepted(body)` | 202 |
| `response.noContent()` | 204 |
| `response.ok({ message })` | 200 with a message |

These methods write the response and return void. Use `return response.ok(...)` to end the action. Throw the project error classes for expected failures.

### Validation and Helpers

Use `parseInput(schema, input)` from `src/core/validation/parse_input.ts`. Feature validators extend the shared list schema and add their own filters.

~~~ts
import z from 'zod'
import { listQuery } from '../../../core/queries/list_query.js'

export default class EventsValidator {
  static list() {
    return listQuery(['createdAt', 'type'] as const).extend({
      workspaceId: z.uuid(),
      visitorId: z.uuid().optional(),
      sessionId: z.uuid().optional(),
    })
  }

  static show() { return z.object({ id: z.uuid() }) }
}
~~~

The shared schema supplies `sortBy`, `orderBy`, `page`, `perPage` and `search`. Sort columns are explicitly selected per feature. `listQuery()` supplies `createdAt` and `desc` when sort inputs are absent. Page size and sort defaults live in `src/core/config/system_defaults.ts`. The default page is 1 with 20 rows and a maximum of 100. Use `search(query.search, ...columns)` from `src/core/queries/search.ts` to match the term across feature columns. An empty term adds no condition. Search fields and filters belong to the feature. Apply the same filters to any count query used for pagination metadata.

Use the feature service directly for mutations and the serializer for response shapes. `createTranslator(catalogs, locale)` from `src/core/i18n/translator.ts` resolves messages with an English fallback and supports `{name}` interpolation. Supply the catalogs and locale explicitly.

### Common ORM Query Patterns

The example uses the current Drizzle client. Feature reads can query directly; mutations belong in the service. When Lucid is introduced, update these examples and generators to use its models and transactions. The application currently has no Lucid provider.

## Checklist

- [ ] `bun run lint` passes
- [ ] `bun run check` passes
- [ ] `bun run typecheck` passes
- [ ] Controller generated via AdonisJS Ace
- [ ] `MARK` comments present for each routed method
- [ ] Validate inputs through `parseInput` and feature schemas
- [ ] `index` / `show` query models in the controller
- [ ] Mutation actions call the feature service directly
- [ ] No mutation / audit logic left in the controller
- [ ] All methods reachable from a route — no orphan controller methods
- [ ] Errors use `throw new XxxError(...)` — never `response.badRequest(...)` or similar
- [ ] `bouncer.authorize` used where authorization is required
- [ ] Auth enforced at the route group level (not per-route)
