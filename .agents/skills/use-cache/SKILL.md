---
name: use-cache
description: Read from and write to the Redis cache using the cache service.
---


# Skill: Use the Cache Service

## When to Use
- Use when reading or writing long-lived settings, computed values, or frequently accessed data from Redis.
- Use when avoiding repeated database queries for rarely-changing data.

CacheXS uses Bun's native Redis client. Reuse the exported `cache` instance for
application and ORM caching. For raw commands, retrieve `cache.redisClient` when
needed rather than retaining it across operations: the cache replaces the client
after a disconnection. BullMQ connections are managed separately in
`src/core/jobs/redis/` through its Bun Redis adapter.

Recovery and shutdown are provided directly by CacheXS; do not add a local cache
subclass for these behaviors. `src/config/redisConfig.ts` enables
`recoverOnDisconnect` and sets the native client's timeout/retry preferences.
After draining requests and jobs, call `cache.close()` to permanently close the
cache. Injected Redis clients and their event handlers remain caller-owned.

## Automatic ORM Query Caching

The automatic cache integration below requires a Drizzle implementation. Define invalidation and transaction behavior when adding it.

For database queries, use `.cache()` directly on the model query. The ORM owns
keys and invalidation; controllers and services must not manually delete keys
for ordinary ORM writes.

```ts
const skus = await Sku.query()
    .where('organizationId', user.organizationId)
    .preload('product')
    .cacheForever()
    .paginate(page, perPage)
```

Apply the same policy to paired `show` reads, with the full detail graph and
tenant filter in the lookup callback:

```ts
const sku = await Sku.findOrFail(id, {
    queryBuilder: (query) => query
        .where('organizationId', user.organizationId)
        .preload('product')
        .cacheForever('catalog-show'),
})
```

Catalog details use `.cacheForever('catalog-show')`; Dashboard global country,
currency, language, and payment-method details match their lists with
`.cache('reference-show', 3600)`. Keep authorization before the lookup and
serialize the hydrated model on each request. List and detail queries have
separate identities, while tracked root, relation, count, and pivot writes
invalidate both automatically.

- `.cache()` defaults to 60 seconds; `.cache(300)` sets seconds explicitly.
- `.cache('catalog', 300)` adds an optional prefix without replacing query identity.
- `.cacheForever()` / `.cacheForever('catalog')` retain data without a time-based expiry; `.cache(Infinity)` is equivalent.
- The maximum finite TTL is one hour. Namespaces isolate database identities and environments.
- Non-expiring reads validate dependency versions in Redis without querying the database. Committed writes delete dependent snapshots and reverse references; a racing old fill cannot publish into a newer generation.
- Stable query keys avoid obsolete generations accumulating. `QueryCache.maxForeverEntries` limits non-expiring variants to 1,000 per namespace by default, with LRU eviction.
- SQL, bindings, pagination, prepared callbacks, nested relations, filters, and pivots determine identity and dependencies.
- Model instances, dates, casts, getters, relation metadata, and pagination survive cache hits.
- Model, query-builder, and relationship writes invalidate automatically after successful commit.
- Rollbacks and rolled-back savepoints discard pending invalidation. The next read rebuilds the entry.
- Transactions, locking reads, opaque Knex escape hatches, and unsupported relation plans bypass caching.
- Redis read/write failures use the database. Corrupt snapshots are evicted and rebuilt. Database errors propagate.
- Failed invalidations, including writes during circuit backoff, are retained for retry before this process serves cache hits again; optional cache failure does not reject a successful database write.
- Process startup, replaced Redis connections, errors, and lost metadata retire and clean non-expiring snapshots. Recovery can cause a cold read without a database change; there is no periodic refresh timer. Cleanup preserves authentication and other application keys.
- If Redis memory pressure prevents the recovery epoch update, recovery frees its own non-expiring snapshots before retrying; it preserves unrelated application/authentication data.

Notifications awaiting Redis are process-local. Other connected readers can keep
the previous display snapshot while an isolated writer cannot notify Redis. If
that writer is terminated before retrying, replacement-process recovery or an
explicit invalidation from another process is required. Finite entries still
expire at their configured TTL; non-expiring entries require tracked writers.

Raw SQL writes bypass ORM mutation tracking. Notify the shared helper after such
writes; inside an ORM transaction this notification is deferred until commit:

```ts
import { QueryCache } from '@/core/cache/QueryCache'

await QueryCache.invalidateTables(['skus', 'sku_prices'])
```

`QueryCache.enabled = false` disables optional query caching. It does not disable
Redis-backed authentication or application settings. `QueryCache.statistics`
exposes hits, misses, fills, bypasses, errors, and invalidations; use
`QueryCache.resetStatistics()` for a measurement window.

For private profiles, select only fields needed by the response before caching;
exclude password hashes and provider identities. Authenticate the request and
resolve tenant/account state before reading its cache entry. Cached models are
serialized with the current request's locale.
Reuse account and role fields already fetched by authentication; cache additional
display relations through `model.load('relation', (query) => query.cache())`
instead of adding another account query solely to populate a cache.

Permission catalogs and assigned-permission responses may use the query cache.
Action authorization continues to read current user, role, and permission data;
do not use an optional display cache to authorize an operation. A failed Redis
invalidation can leave a displayed entry stale until TTL. Profile and role writes
still use normal ORM invalidation, including permission-pivot mutations.

Shared behavior originates in [LiquidORM PR #11](https://github.com/3adel-bassiony/LiquidORM/pull/11),
commit `41fd99ec37df40d4e382d3e7f6d14d69cd88df31`. Non-expiring caching and recovery
come from [LiquidORM PR #12](https://github.com/3adel-bassiony/LiquidORM/pull/12),
commit `02cc299a9d6e143e5e2c888fe635658c3670d520`. Fix shared caching behavior
upstream first, run its complete suite, and open the upstream PR before porting
changes.

The cache-store extraction in the same upstream PR uses commit
`112f2e0dca66d121fc2206b8fc68ebc23befbc38`. `QueryCache` owns ORM coordination,
transaction invalidation, and fallback policy through `QueryCacheStore`.
`RedisQueryCacheStore` owns Lua, Redis commands/key formats, snapshot storage,
dependency cleanup, eviction, and storage recovery. Keep backend operations in
the adapter and preserve the existing cache contract tests when refactoring it.

Cached model lookups preserve the instance already hydrated by the query
builder, including loaded-relation markers and clean dirty tracking. This
lookup correction and its 16 regressions originate in
[LiquidORM PR #14](https://github.com/3adel-bassiony/LiquidORM/pull/14), commit
`2dc4dd3d908aa5462129304ec0e92511e551a0e5`. Do not reprocess that instance as
a raw database row in `BaseModel.find*` helpers.

## Tenant Configuration and Request Authentication

Store language/currency lists and shared configuration lookups use
`.cacheForever()` with organization filters. Their preloaded reference-language
and reference-currency rows participate in automatic invalidation. Serialization
still uses the current request locale. The main-language helper shares only
in-flight work, with separate sharing for each transaction; it does not retain a
second permanent result outside the ORM cache.

Request authentication reuse originates in
[LiquidORM PR #13](https://github.com/3adel-bassiony/LiquidORM/pull/13), commit
`5fdd8476f54a2c63abf5c8ca3081875e18f6f758`. The API's generic authentication
class uses the identical `RequestAuthenticationCache` helper validated upstream
through its user/admin authentication classes. Token resolution and default
entity reads share successful/pending work within one request and authentication
instance. A changed Request or bearer starts fresh; failures can retry. Custom
filters/query builders, soft-deleted reads, and transactional entity reads bypass
entity reuse. Revocation/refresh clear reuse even when they fail.

Permission policies should pass `await authUser.getEntityOrFail()` into
`PermissionsService.hasPermission`, which already accepts a User, rather than
passing its ID and loading the same account again. This reuses current-request
data only; account, role, token, and permission state is checked again on the
next HTTP request. Do not add a cross-request authorization cache.

## Application State in CacheXS

The following APIs are for direct application-owned Redis values. CacheXS does
not provide a `remember` loader method; use ORM `.cache()` for database queries.

## Cache in HTTPContext

The `cache` helper is available directly in controller methods via `HTTPContext`:

```ts
public static async show({ response, cache, i18n }: HTTPContext) {
	const settings = await cache.get<Settings>('settings')

	if (!settings) {
		throw new NotFoundError({
			message: i18n.t('Settings.Settings_Not_Found_Message'),
		})
	}

	return response.ok(settings)
}
```

## Direct Import (outside HTTP context)

For use in seeders, jobs, or services that don't have `HTTPContext`:

```ts
import { cache } from '@/core/cache'

await cache.setForever<Settings>('settings', { ... })
```

## Common Cache Methods

| Method                               | Description                                  |
| ------------------------------------ | -------------------------------------------- |
| `cache.get<T>(key)`                  | Retrieve a value — returns `null` if missing |
| `cache.set<T>(key, value, ttlSec)`   | Store with TTL in seconds                    |
| `cache.setForever<T>(key, value)`    | Store with no expiry                         |
| `cache.delete(key)`                  | Delete a key                                 |

## Example

### Read a cached value

```ts
const settings = await cache.get<Settings>('settings')
```

### Write with TTL (seconds)

```ts
await cache.set<UserData>(`user:${userId}`, userData, 3600)  // 1 hour
```

### Write forever (no expiry)

```ts
await cache.setForever<Settings>('settings', body)
```

### Delete a key

```ts
await cache.delete(`user:${userId}`)
```

## Key Naming Conventions

Use colon-separated namespaces for cache keys:

```
'settings'          # global singleton
'user:<id>'         # per-entity key
'rates:usd'         # feature + qualifier
```

## Checklist

- [ ] `bun run lint` passes
- [ ] `bun run check` passes
- [ ] `bun run typecheck` passes
- [ ] `cache` from `HTTPContext` used inside controllers
- [ ] `import { cache } from '@/core/cache'` used outside HTTP context (jobs, seeders, services)
- [ ] TTL set appropriately — or `setForever` for static/rarely-changing data
- [ ] ORM-backed reads use `.cache()` with automatic invalidation
- [ ] Direct application-owned cache entries are deleted when their underlying data changes
- [ ] Raw SQL writers notify `QueryCache.invalidateTables` when they affect cached query data
