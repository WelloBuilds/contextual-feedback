# Hono API behavioral baseline

This document records behavior visible in the current `apps/api` source. It is the reference for preserving the HTTP contract while replacing Hono. It does not propose business-logic changes.

## Application-wide behavior

- `apps/api/src/server.ts` exports the Bun server configuration with port `3010` and `app.fetch` as the request handler.
- `apps/api/src/index.ts` registers CORS for all paths with `origin: "http://localhost:3000"`. No other CORS options are set in application code. This is a fixed origin; there is no environment-based origin setting.
- The four route groups are mounted at `/ingestion`, `/findings`, `/episodes`, and `/visitors`.
- An unmatched route returns status `404` and JSON `{ "message": "Route not found" }`.
- No authentication or authorization middleware is registered.
- Controllers return validation errors as `{ error: result.error }` (or `{ error: params.error }`) with status `400`. The exact serialized ZodError representation depends on the installed Zod/Hono serialization behavior; do not replace it with a different validation envelope without an explicit contract decision.
- Controllers do not catch JSON parsing errors or service/database errors. Their error status/body is therefore not explicitly specified by endpoint code and is handled by Hono's framework-level error behavior.
- Unless stated otherwise, successful `c.json(...)` responses use Hono's default status `200`.

## Endpoint specifications

### `POST /ingestion/events`

**Headers**

- `Workspace-Id` is read first; if absent, `workspace-id` is read. If neither has a value, response is `400` with `{ "error": "A workspace ID header is required" }`.
- `Origin` is read first. Only when it is absent is `Referer` used as the request-origin value.
- Other headers have no endpoint-specific handling.

**Query/path parameters:** none.

**Body and validation**

The controller parses a JSON body, merges in the workspace ID header, and validates it using `IngestionValidator.upload()`:

- `workspaceId`: string formatted as UUID.
- `events`: array of 1 through 15 events.
- Every event has UUID `id`, `visitorId`, `sessionId`; `createdAt` is coerced to a date; optional `context` is an object with `page.id` (string up to 200 characters or `null`) and `page.path` (string up to 2048 characters).
- Event discriminant `type` selects one of:
  - `click`: payload has optional nullable strings `id`, `className`, `tagName`, `targetId`, `role`, `accessibleName`, `fingerprint`; optional booleans `ignoredForRage` and `isTrusted`; required numeric positive `x` and `y`.
  - `error`: payload has string `message` and `type` from `ErrorTypes`.
  - `formInput`: payload has string `id`, `name`, `type`, and `tagName`.
  - `formSubmit`: payload has nullable strings `id`, `name`, `action`, and `method`.
  - `pageView`: payload has strings `previousPath` and `targetPath` (each max 2048 characters), and optional/null `type` from `PageViewTypes`.
- Zod object schemas use their default unknown-key behavior; the source does not request strict-object rejection.

Invalid schema input returns `400` with `{ "error": <serialized Zod error> }`.

**Workspace and origin checks**

1. After schema validation, `IngestionService.validateWorkspace(workspaceId)` queries `workspaces`. If absent, response is `404` with `{ "error": "This workspace ID was not identified" }`.
2. `IngestionService.validateWorkspaceOrigin(workspaceId)` retrieves at most one origin. If an allowed origin exists and a request value from `Origin`/fallback `Referer` also exists, the strings are compared exactly. A mismatch returns `403` with `{ "error": "This origin is not allowed for the workspace" }`.
3. If there is no saved allowed origin, or neither request header exists, this check does not reject the request.

**Success**

- Status `200`.
- JSON structure: `{ "message": "Events received", "events": [...] }`.
- Returned events are the validated event array with `workspaceId` added to each event. Dates have been coerced by Zod before reaching the service; JSON serialization represents date values as strings.

**Side effects and execution order**

- `IngestionService.upload` constructs event rows and calls `db.transaction(...)`.
- Within the callback it calls `VisitorsService.create` for the first event's visitor, `SessionsService.create` for the first event's session, and `EventsService.create(events)` for the event batch. Session creation upserts by session ID. Event insertion writes the event batch.
- Important observed transaction detail: these services use the module-level `db` rather than the callback's `tx`, so the writes are not visibly issued through the transaction handle. Preserve this observed behavior for a framework-only migration; changing it is a separate persistence/logic change.
- After the awaited transaction call, rage-click and error-after-click detectors are started independently with `void` and are not awaited. Their rejected promises are logged respectively as `Rage click detection failed` and `Error after click detection failed`. The HTTP success response does not wait for detector completion.
- Rage-click detection may insert/update episodes and aggregate findings. Error-after-click detection may insert episodes. The source does not call `CreateErrorAfterClickFinding` from this ingestion path.

### `GET /findings`

**Headers:** no endpoint-specific headers.

**Query parameters**

- Required `workspaceId`: UUID.
- Optional `status`: one of `candidate`, `confirmed`, or `dismissed`.

No path parameters or body.

**Errors**

- Invalid/missing query values: status `400`, JSON `{ "error": <serialized Zod error> }`.

**Success**

- Status `200`, JSON `{ "findings": [...] }`.
- `FindingsService.list` filters by workspace and, when provided, status; results are ordered by `lastSeenAt` ascending.
- No write side effect.

### `PATCH /findings/:id`

**Headers:** no endpoint-specific headers.

**Path parameters**

- `id` is passed to the service as a string. There is no UUID validation in this controller.
- The explicit missing-ID response is status `400`, `{ "error": "A finding ID is required" }`; route matching normally supplies the parameter.

**Query parameters:** none.

**Body and validation**

- JSON object with required `status`, one of `candidate`, `confirmed`, or `dismissed`.
- Invalid body returns status `400`, `{ "error": <serialized Zod error> }`.

**Success and errors**

- `FindingsService.updateStatus` updates the row matching `id` and returns it.
- Missing row: status `404`, `{ "error": "Finding not found" }`.
- Updated row: status `200`, JSON `{ "finding": <updated finding row> }`.
- Side effect: updates only the finding's `status` field through Drizzle.

### `GET /episodes`

**Headers:** no endpoint-specific headers.

**Query parameters**

- Required `workspaceId`: UUID.

No path parameters or body.

**Errors**

- Invalid/missing workspace ID: status `400`, JSON `{ "error": <serialized Zod error> }`.

**Success**

- Status `200`, JSON `{ "episodes": [...] }`.
- `EpisodesService.list` filters on `workspaceId` and orders by `startedAt` ascending.
- No write side effect.

### `GET /visitors`

**Headers:** no endpoint-specific headers.

**Query parameters**

- Required `workspaceId`: UUID.

No path parameters or body.

**Errors**

- Invalid/missing workspace ID: status `400`, JSON `{ "error": <serialized Zod error> }`.

**Success**

- Status `200`, JSON `{ "visitors": [...] }`.
- `VisitorsService.list` filters on `workspaceId` and orders by `createdAt` ascending.
- No write side effect.

### `GET /visitors/:id`

**Headers:** no endpoint-specific headers. **Query parameters:** none.

**Path and validation**

- Required `id`, validated as UUID.
- Invalid ID: status `400`, JSON `{ "error": <serialized Zod error> }`.

**Success and errors**

- `VisitorsService.show` looks up one row by ID.
- No matching visitor: status `404`, `{ "error": "Visitor not found" }`.
- Match: status `200`, JSON `{ "visitor": <visitor row> }`.
- No write side effect.

### `POST /visitors`

**Headers:** no endpoint-specific headers. **Query/path parameters:** none.

**Body and validation**

- JSON object with `workspaceId` UUID and `id` UUID.
- Invalid body: status `400`, JSON `{ "error": <serialized Zod error> }`.

**Success and errors**

- `VisitorsService.create(workspaceId, id)` inserts a visitor and uses `onConflictDoNothing`.
- Conflict/no returned row: status `409`, `{ "error": "Visitor already exists" }`.
- Created row: status `201`, JSON `{ "visitor": <visitor row> }`.
- Side effect: inserts a visitor row; database defaults supply the timestamp fields.

### `PATCH /visitors/:id`

**Headers:** no endpoint-specific headers. **Query parameters:** none.

**Path and body validation**

- Path `id` must be UUID; invalid path returns status `400`, JSON `{ "error": <serialized Zod error> }`.
- JSON body allows optional `lastSeenAt`, coerced to a date and nullable. An omitted body property, `null`, or a date-coercible value passes this schema. Other body keys follow Zod's default unknown-key behavior.
- Invalid body: status `400`, JSON `{ "error": <serialized Zod error> }`.

**Success and errors**

- Calls `VisitorsService.upsert(id, lastSeenAt ?? null)`. Despite the route/controller name, the service performs an update, not an insert.
- No matching visitor: status `404`, `{ "error": "Visitor not found" }`.
- Match: status `200`, JSON `{ "visitor": <updated visitor row> }`.
- Side effect: updates `updatedAt`; sets `lastSeenAt` to the provided non-null value, otherwise uses the existing column value expression.

## Behaviors to preserve checklist

- [ ] Keep the server on port `3010` and preserve the current externally used startup behavior.
- [ ] Keep all eight method/path combinations and their query/path parameter names.
- [ ] Keep CORS on all routes with configured origin `http://localhost:3000` and no unintended additional allowances.
- [ ] Preserve the not-found status/body: `404` and `{ "message": "Route not found" }`.
- [ ] Preserve the lack of authentication/authorization enforcement.
- [ ] For ingestion, accept `Workspace-Id` and the lowercase fallback with the same precedence; preserve missing-header `400` response.
- [ ] Preserve ingestion's workspace lookup order and the `404` response for unknown workspaces.
- [ ] Preserve exact `Origin` then `Referer` fallback behavior, exact string comparison, and the fact that missing origin values do not cause rejection.
- [ ] Preserve every Zod schema constraint, coercion, optional/null distinction, enum set, batch size limit, and current `400` error envelope.
- [ ] Preserve each endpoint's successful status, response wrapper key, and response fields.
- [ ] Preserve visitor create conflict behavior (`409`) and created status (`201`).
- [ ] Preserve finding update's accepted status values, unvalidated string path ID behavior, `404` for no row, and status-only update.
- [ ] Preserve visitor PATCH as update-only behavior, including `404` for unknown visitor and `lastSeenAt` handling.
- [ ] Preserve finding, episode, and visitor ordering and workspace/status filters.
- [ ] Preserve ingestion writes, their current call ordering, and the observed use of module-level `db` inside the transaction callback; do not silently alter transaction behavior.
- [ ] Preserve detector invocation after writes, independent fire-and-forget execution, log messages on detector rejection, and non-blocking HTTP response timing.
- [ ] Keep Drizzle, Postgres.js, database schemas, and existing migration files unchanged.
- [ ] Keep event types, detectors, episode/finding aggregation, feedback logic, and `packages/sdk` unchanged.

## Inspected source

- Application setup and server: `apps/api/src/index.ts`, `apps/api/src/server.ts`.
- Routes, controllers, and validators for ingestion, findings, episodes, and visitors under `apps/api/src/features/{ingestion,findings,episodes,visitors}/`.
- Supporting ingestion, event, session, visitor, episode, and finding services under `apps/api/src/features/*/services/`, including both detector implementations.
- Relevant enums under `apps/api/src/features/{findings,episodes,ingestion}/enums/`.
- Package scripts and dependencies in `apps/api/package.json`; environment variable names in `apps/api/.env` (only the key name was inspected).

This is a source-derived baseline, not a live HTTP test. Framework-level error responses for malformed JSON and uncaught service errors, and the exact runtime serialization of ZodError objects, are not specified by the endpoint code and should be confirmed with characterization checks before migration.
