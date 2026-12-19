---
name: sync-apidog
description: Synchronize APIDog modules, feature endpoint folders, reusable request schemas, reusable response schemas, and endpoint schema references after creating or modifying API routes, controllers, validators, or serializers. Use for every API change in the dashboard, admin, or store portal and whenever the user asks to document or update APIs in APIDog.
---


# Sync APIs to APIDog

Document the implemented API contract in APIDog after the code is complete and verified. Use the Adonis route declarations, controller actions and Zod schemas as the source of truth.
Treat APIDog synchronization as part of the API task, not as optional follow-up work.

## Configuration

Use the repository-root `.apidog.json` as the only source of truth for APIDog configuration.
Do not hardcode or infer project IDs, access tokens, or module IDs in this skill, code, commands,
or generated specifications.

Expected configuration shape:

```json
{
  "accessToken": "<APIDog personal access token>",
  "projectId": "<APIDog project ID>",
  "modules": {
    "admin": 0,
    "dashboard": 0,
    "store": 0,
    "website": 0
  }
}
```

Before using any APIDog tool:

1. Read `.apidog.json` from the repository root.
2. Validate that `accessToken` and `projectId` are non-empty.
3. Read the target portal module ID from `modules.<portal>` (including `modules.website`).
4. If the target module ID is missing or `0`, discover it with `apidog_modules` and update
   `.apidog.json` before continuing.

The file must remain gitignored. Never print, log, expose, or commit its access token.

## Required APIDog Structure

Create one APIDog module for each code portal:

| Code portal | APIDog module |
|-------------|---------------|
| `dashboard` | `Dashboard` |
| `admin` | `Admin` |
| `store` | `Store` |
| `website` | `Website` (public; no Bearer security) |

Inside each portal module, organize endpoints by feature:

```text
Dashboard, Admin, or Store
└── {Feature plural}
    ├── List {Feature plural}
    ├── Show {Feature singular}
    ├── Create {Feature singular}
    ├── Update {Feature singular}
    ├── Delete {Feature singular}
    ├── Activate {Feature singular}
    ├── Deactivate {Feature singular}
    └── Other implemented actions
```

Use the feature display name as the OpenAPI tag. APIDog uses that tag as the endpoint folder.
Only create requests for routes that actually exist.

Inside the same portal module, organize schemas exactly as follows:

```text
Schemas
├── Common
│   ├── Meta
│   ├── Success Response
│   ├── Error Response
│   └── Localized Object
└── {Feature plural}
    ├── Requests
    │   ├── Create {Feature singular} Body
    │   └── Update {Feature singular} Body
    └── Responses
        ├── {Feature singular} Summary
        ├── {Feature singular} Brief
        ├── {Feature singular} Details
        └── {Feature singular} Upserted
```

The folder names are strictly plural: `Requests` and `Responses`.

Create request schemas only for implemented create/update endpoints. Create response schemas
only when the portal has a serializer for the feature.

## Naming Contract

Use these endpoint names for conventional CRUD actions:

| Action | Endpoint name |
|--------|---------------|
| List | `List {Feature plural}` |
| Show | `Show {Feature singular}` |
| Create | `Create {Feature singular}` |
| Update | `Update {Feature singular}` |
| Delete | `Delete {Feature singular}` |
| Activate | `Activate {Feature singular}` |
| Deactivate | `Deactivate {Feature singular}` |

Use action names for endpoint requests and shape names for schemas. For example, the endpoint is
`Show Address`, while its reusable response schema is `Address Details`.

Use these schema names exactly:

| Code source | APIDog schema |
|-------------|----------------|
| Validator `create()` | `Create {Feature} Body` |
| Validator `update()` | `Update {Feature} Body` |
| Serializer `summary()` | `{Feature} Summary` |
| Serializer `brief()` | `{Feature} Brief` |
| Serializer `full()` | `{Feature} Details` |
| Serializer `upserted()` | `{Feature} Upserted` |

Never create a `{Feature} Full` schema. `full()` always maps to `{Feature} Details`.

Schema component keys must be short display names without folder slashes. Place schemas into
folders with `x-apidog-folder`:

```json
{
  "Create Address Body": {
    "type": "object",
    "x-apidog-folder": "Addresses/Requests"
  },
  "Address Brief": {
    "type": "object",
    "x-apidog-folder": "Addresses/Responses"
  }
}
```

Reference the short component name:

```json
{ "$ref": "#/components/schemas/Address Brief" }
```

Do not use component keys such as `Addresses/Responses/Address Brief`.

## Source of Truth

Read the actual portal files before building documentation:

```text
src/features/{feature}/routes/{portal}/*Routes.ts
src/features/{feature}/controllers/{portal}/*Controller.ts
src/features/{feature}/validators/{portal}/*Validator.ts
src/features/{feature}/serializers/{portal}/*Serializer.ts
```

Derive:

- HTTP method and path from the route.
- Authentication and middleware requirements from the route group.
- query, path, and body fields from the validator method used by the controller.
- status code from the response helper used by the controller.
- response schema from the serializer method actually called by the controller.

Never infer the response schema from the action name alone.

## Serializer-to-Response Mapping

| Controller result | APIDog response body |
|-------------------|----------------------|
| `serializePaginated(S, 'brief', ...)` | object containing `meta` and `data[]` referencing `{Feature} Brief` |
| `serializeMany(S, 'brief', ...)` | array whose items reference `{Feature} Brief` |
| `serializeOne(S, 'full', ...)` | direct reference to `{Feature} Details` |
| `serializeOne(S, 'upserted', ...)` | direct reference to `{Feature} Upserted` |
| `serializeOne(S, 'summary', ...)` | direct reference to `{Feature} Summary` |
| `response.message(...)` | direct reference to `Success Response` |
| `response.noContent()` | no response body |

Create and Update conventionally reference `{Feature} Upserted`. Show conventionally references
`{Feature} Details`. Always follow the code if an action intentionally differs.

For a paginated list, keep the wrapper inline and reuse the item and meta schemas:

```json
{
  "type": "object",
  "properties": {
    "meta": { "$ref": "#/components/schemas/Meta" },
    "data": {
      "type": "array",
      "items": { "$ref": "#/components/schemas/Address Brief" }
    }
  },
  "required": ["meta", "data"]
}
```

For single-record and write responses, use a direct schema reference at the response root. Do
not copy schema properties inline into the endpoint.

## Request Schema Rules

- Build request schemas from the exact Zod object used by `validateBody`.
- Convert TypeScript validator keys to the wire-format key used by the API, normally snake_case.
- Put non-optional and non-nullish fields in `required`.
- Preserve enum values, formats, array item types, numeric limits, and string length limits.
- Create and Update must reference their reusable request schemas instead of duplicating fields.
- If the route does not accept a body, do not add a request body schema.

Common Zod mapping:

| Zod | OpenAPI |
|------|---------|
| `z.string()` | `type: string` |
| `z.coerce.number()` / `z.number()` | `type: number` |
| `z.boolean()` | `type: boolean` |
| `z.array(x)` | `type: array`, with mapped `items` |
| `z.enum(values)` | `type: string`, with `enum` |
| `.email()` | `format: email` |
| `z.iso.datetime()` | `format: date-time` |
| `.optional()` / `.nullish()` | omit from `required` |

## Response Schema Rules

- Build each response schema from the exact return object of its serializer method.
- Keep response property names exactly as serialized.
- Reuse related feature schemas with `$ref` when a nested serializer is called.
- Preserve nullable values and arrays.
- Do not add fields that are model properties but are absent from the serializer.
- Keep `Summary`, `Brief`, and `Details` aligned with the serializer superset chain.
- Keep `Upserted` independent and based on the serializer's raw write response.

## Endpoint Rules

- Use bare resource paths relative to the portal module's configured base URL.
- Do not duplicate `/api/v2`, `/admin`, `/store`, or another configured portal prefix in paths.
- Give every operation a unique portal-prefixed `operationId`, such as
  `dashboard-list-addresses`, `admin-create-address`, or `store-list-brands`.
- Use the feature display name as the only tag.
- Match the implemented status code and content type.
- Include Bearer auth only when the route requires it.
- Do not duplicate the portal base path (`/store`) in Store module paths — use bare
  resource paths such as `/brands` and `/auth/login`.
- Every path parameter must be required and use an APIDog environment variable example:
  `{{address_id}}`, `{{customer_id}}`, `{{brand_id}}`, and so on.
- Every query parameter must have `required: false` unless the validator truly requires it.
- Keep all request, response, and parameter property names in their API wire format.

## Endpoint Ordering

Create new endpoint requests in this order:

1. List
2. Show
3. Create
4. Update
5. Delete
6. Custom actions in route order

APIDog preserves insertion order. For a new feature, use `apidog_update` once per endpoint in the
required sequence. Do not bulk-import all new paths if that changes the visible request order.

## Synchronization Workflow

1. Read and validate the APIDog configuration from the repository-root `.apidog.json`.
2. Determine every affected feature and portal from the changed files.
3. Read the route, controller, validator, and serializer files for that portal.
4. Export the current module with `apidog_export` and inspect existing endpoints and schemas.
5. Build or update the reusable schemas first:
   - `Common`
   - `{Feature}/Requests`
   - `{Feature}/Responses`
6. Import schema changes with `apidog_import_openapi` using
   `OVERWRITE_EXISTING` for schemas that already exist.
7. Create new endpoint requests one at a time with `apidog_update` in the required order.
8. Update existing endpoint requests with `apidog_update` or a scoped overwrite import.
9. Export the module again and verify names, folders, paths, parameters, status codes, and `$ref`s.
10. Repeat for the other portal when the feature has routes there.
11. Report what was synchronized and any manual APIDog UI actions that remain.

Never use a destructive full-module pipeline unless the user explicitly requests a rebuild and
the complete existing module was exported and merged first.

## APIDog UI Follow-up

Some behavior may require manual UI work after import:

- Disable optional query parameters by default on List requests if APIDog imports them enabled.
- On each Create request, add a Post Processor that stores the returned ID as
  `{{feature_id}}` in environment variables.
- Use the response JSON path that matches the real response wrapper. Confirm whether the ID is
  at `id` or `data.id`; do not assume.
- Remove auto-generated debug/test cases manually if APIDog created unwanted cases.

Do not claim these UI-only steps were completed unless they were actually performed.

## Verification Checklist

- [ ] Configuration was read from the repository-root `.apidog.json`
- [ ] `accessToken`, `projectId`, and the target portal module ID are configured
- [ ] No APIDog IDs or secrets were hardcoded or exposed
- [ ] Correct portal module: `Dashboard`, `Admin`, or `Store`
- [ ] Feature endpoint folder exists and uses the feature display name
- [ ] Every implemented route has one APIDog request
- [ ] Endpoint order is List → Show → Create → Update → Delete → custom
- [ ] Endpoint names follow the required naming contract
- [ ] `Common` contains Meta, Success Response, Error Response, and Localized Object
- [ ] Schema feature folder contains plural `Requests` and `Responses` folders
- [ ] Request schemas are named `Create {Feature} Body` and `Update {Feature} Body`
- [ ] Response schemas are Summary, Brief, Details, and Upserted
- [ ] `full()` is documented as Details
- [ ] Create and Update reference reusable request schemas
- [ ] List items reference Brief
- [ ] Show references Details
- [ ] Create and Update responses reference Upserted
- [ ] Message responses reference `Success Response`
- [ ] Schema keys are short names; folder placement uses `x-apidog-folder`
- [ ] Fields match validators and serializers exactly
- [ ] Paths are relative to the portal base URL
- [ ] Path parameters use environment variable examples
- [ ] The final exported APIDog module was checked after synchronization

## Checklist

- [ ] `bun run lint` passes
- [ ] `bun run check` passes
- [ ] `bun run typecheck` passes
