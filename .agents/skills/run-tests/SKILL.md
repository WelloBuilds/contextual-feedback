---
name: run-tests
description: How to run and write tests for feature APIs using Vitest.
---


# Skill: Run Tests

## When to Use
- Before running any test suite.
- When writing or modifying test files for a feature.
- When troubleshooting test failures or environment setup.

## Test Stack

| Layer      | Tool                                                  |
| ---------- | ----------------------------------------------------- |
| Runner     | Vitest (invoked via `bun run test`)                   |
| HTTP client| Eden Treaty (`api` from `@/client`)                   |
| Assertions | Custom `*Assertions` classes per feature portal       |
| Auth       | `loginAsUser()` / `loginAsAdmin()` helpers                |
| Data       | `*Factory.create()` per feature                       |

## Running Tests

```bash
# Always use this — plain `bun test` uses Bun's runner which breaks ORM tests
bun run test

# Run the separate complete ORM/core suite against its own disposable _test database
bun run test:core --run

# Run isolated Redis lifecycle and health tests (starts its own Redis server)
bun run test:redis

# Run a specific feature's tests
bun run test src/features/countries

# Run only dashboard-portal tests for a feature
bun run test src/features/countries/tests/dashboard

# Run a single test file
bun run test src/features/countries/tests/dashboard/Countries.test.ts
```

The default suite excludes `src/core/**/*.test.ts` because ORM fixture tables
have a different schema from application tables. `test:core` includes every core
test and prepares the pinned LiquidORM migration fixtures from
`src/core/orm/tests/migrations`. Run both suites for shared ORM/framework changes,
after the upstream LiquidORM suite passes and its PR exists. Each suite resets
its configured database; use separate disposable databases, explicit connection
URLs, and UTF-8 PostgreSQL with ICU collations.

## Editor Test Runner

The workspace Vitest settings run the application suite with Bun and load
`.env.test.local`, matching `bun run test`. CacheXS and the Redis adapter use
Bun's native APIs, so running these tests with Node.js fails during imports.

The editor uses only `vitest.config.ts`. Run the ORM/core and MCP integration
configurations explicitly with their required disposable databases; discovering
every configuration in the editor can load incompatible database setups.

If Bun is installed outside `~/.bun/bin/bun`, update `vitest.nodeExecutable` in
your local workspace settings. If the editor still shows an earlier startup
error, run **Developer: Reload Window** from the command palette.

## Environment Setup

1. Start PostgreSQL: `sudo pg_ctlcluster 16 main start`
2. Start Redis: `sudo redis-server --daemonize yes`
3. Create `.env.test.local` (copy `.env.example` as a starting point):

   Set the following values pointing to your **test** database and Redis instance:
   - `NODE_ENV` → `test`
   - `DATABASE_URL` → your test database connection string (must end with `_test` by convention)
   - `REDIS_URL` → your Redis connection string
   - `DATABASE_LOGS` → `false`

4. Run migrations on the test DB: `bun run db:migrate`
5. Seed reference data: the planned db:seed workflow

> **Note**: If `DATABASE_URL` or `REDIS_URL` are injected as Cursor Cloud secrets, they take
> precedence over `.env.test.local`. Use a separate test database URL to avoid writing to production data.

## Test File Structure

Each feature portal has three supporting files:

| File | Path | Purpose |
| ---- | ---- | ------- |
| Test spec | `tests/<portal>/<PluralModel>.test.ts` | Vitest `describe`/`it` blocks |
| Assertions | `assertions/<portal>/<Model>Assertions.ts` | Shape + type validators per serializer method |
| Response types | `types/<PluralModel><Portal>Responses.ts` | Type aliases derived from serializer return types |

## Generating Test Files

Use the AdonisJS Ace to scaffold all three files at once:

```bash
# Generate dashboard-portal tests (default)
# Project template or workflow required for make:test.

# Generate admin-portal tests
# Project template or workflow required for make:test.

# Examples
# Project template or workflow required for make:test.
# Project template or workflow required for make:test.
```

Generated files follow the same pattern as `countries` and `currencies`.

## Writing Tests

### Assertions class

Fill in `allowedKeys` to match the exact keys returned by each serializer method:

```ts
static brief({ data, expectedData }: AssertParams<TagBriefResponse>) {
  const allowedKeys = ['id', 'name', 'color', 'created_at', 'updated_at']
  expect(Object.keys(data).sort()).toEqual(allowedKeys.sort())
  expect(data.id).toBeNumber()
  // ...
}
```

### Factory usage

```ts
const tag = await TagFactory.create()           // default state
const tag = await TagFactory.create('active')   // named state
const tag = await TagFactory.create({ name: 'My Tag' }) // overrides
```

### Auth headers

```ts
// Dashboard protected routes
const headers = await loginAsUser()
const headers = await loginAsUser({ identifier: 'user@example.com', password: 'Secret@@123' })

// Admin protected routes
const adminHeaders = await loginAsAdmin()
const seededAdminHeaders = await loginAsAdmin({
	identifier: 'a.bassiony@icloud.com',
	password: 'Password@@1020',
})
```

### Typed responses

```ts
const response = await typed<TagListResponse>(api.dashboard.tags.get({ headers }))
// response.data — success payload
// response.error — error payload (status, value.message)
```

## Checklist

- [ ] `bun run lint` passes
- [ ] `bun run check` passes
- [ ] `bun run typecheck` passes
- [ ] `.env.test.local` exists with correct test DB URL
- [ ] Migrations and seeds applied to test DB
- [ ] `bun run test` used (not `bun test`)
- [ ] `assertions/` `allowedKeys` match serializer output exactly
- [ ] Factory states and overrides cover test edge cases
