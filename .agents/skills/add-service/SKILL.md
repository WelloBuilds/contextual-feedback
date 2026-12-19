---
name: add-service
description: Add or update feature services that own mutations, org scoping, and audit logging for controller actions.
---


# Skill: Add a Service Class

> Pair with the **Add Controller** skill: every controller mutation (`create`, `update`, `delete`, `activate`, …) must call a matching service method. `index` / `show` stay in the controller.
> Pair with the **Controller-Route Boundary** skill for what stays out of controllers.
> Pair with the **Parent–Child Delete** skill when `delete()` has related records (prevent, detach, history). Do not put that policy in the ORM.
> Apply the **Marks + Comment Style** skill: add a `MARK` comment before each public service method.

## When to Use
- Adding or editing `src/features/<feature>/services/<Feature>Service.ts`
- Implementing any controller action other than `index` / `show`
- Moving business logic, org scoping, transactions, or audit logging out of a controller

## Ace Command
```bash
node ace make:service <feature>
# e.g.
node ace make:service brands
```

## File Location

~~~ts
import { eq } from 'drizzle-orm'
import { db } from '../../../db/index.js'
import { reportsTable } from '../../../models/reports.model.js'

export default class ReportsService {
  static async list(workspaceId: string) {
    return db.select().from(reportsTable).where(eq(reportsTable.workspaceId, workspaceId))
  }
}
~~~
This example assumes the table defines workspaceId. For multiple related writes, use the transaction object for every participating query.

```
src/features/<feature>/services/<Feature>Service.ts
```

> Each feature has only **one** service file. Do not create multiple service files per feature — add methods to the existing service instead.

## Default Pattern — Context-Aware Service (tenant / organization features)

The context-aware base service and audit helpers below are planned components. Current feature services can use static methods and Drizzle directly.

Extend `BaseService` when the feature is request-aware or organization-scoped (most dashboard-portal catalog and commerce features). `BaseService` supplies the request `context`, typed authenticated-principal helpers, request metadata, and request-scoped service resolution. The service owns:

1. Resolving the current user / `organizationId`
2. Finding the org-scoped record (or failing)
3. The mutation inside `Database.transaction`
4. Audit logging via the inherited `BaseService.record` / `recordEvent` helpers (tenant/org features only)

**Do not** hand-write `CreateData` / `UpdateData` type aliases. Derive payloads from the portal validator with `ValidatorInput`:

```ts
import type { ValidatorInput } from '@/core/validator/types/ValidatorInput'
import type BrandsValidator from '../validators/dashboard/BrandsValidator'

public async create(data: ValidatorInput<typeof BrandsValidator, 'create'>): Promise<Brand>
public async update(id: string, data: ValidatorInput<typeof BrandsValidator, 'update'>): Promise<Brand>
```

### Full Example (Brands)

```ts
import { Database } from '@/core/database/transactions'
import BadRequestError from '@/core/errors/classes/BadRequestError'
import BaseService, { type AuditConfiguration } from '@/core/services/BaseService'
import type { ValidatorInput } from '@/core/validator/types/ValidatorInput'
import { AuditableType } from '@/features/auditLogs/enums/AuditableType'
import { AuditLogAction } from '@/features/auditLogs/enums/AuditLogAction'
import type User from '@/features/users/models/User'

import { BrandStatus } from '../enums/BrandStatus'
import type { BrandVisibility } from '../enums/BrandVisibility'
import Brand from '../models/Brand'
import type BrandsValidator from '../validators/dashboard/BrandsValidator'

export default class BrandsService extends BaseService<Brand> {
	protected readonly audit: AuditConfiguration<Brand> = {
		type: AuditableType.Brand,
		label: (brand) => brand.name,
	}

	// ------------------------------------------------------------
	// MARK: Create
	// ------------------------------------------------------------
	public async create(data: ValidatorInput<typeof BrandsValidator, 'create'>): Promise<Brand> {
		return await Database.transaction(async () => {
			const user = await this.getUserOrFail()
			const brand = await Brand.create({ ...data, organizationId: user.organizationId })

			await this.record(user, brand, AuditLogAction.Created, brand.getAuditSnapshot('create'))

			return brand
		})
	}

	// ------------------------------------------------------------
	// MARK: Update
	// ------------------------------------------------------------
	public async update(id: string, data: ValidatorInput<typeof BrandsValidator, 'update'>): Promise<Brand> {
		return await Database.transaction(async () => {
			const user = await this.getUserOrFail()
			const brand = await this.findBrandOrFail(id, user)

			await brand.update(data)
			await this.record(user, brand, AuditLogAction.Updated, brand.getAuditSnapshot('update'))

			return brand
		})
	}

	// ------------------------------------------------------------
	// MARK: Delete
	// ------------------------------------------------------------
	public async delete(id: string): Promise<void> {
		await Database.transaction(async () => {
			const user = await this.getUserOrFail()
			const brand = await this.findBrandOrFail(id, user)
			const snapshot = brand.getAuditSnapshot('delete')

			await brand.softDelete()
			await this.record(user, brand, AuditLogAction.Deleted, snapshot)
		})
	}

	// ------------------------------------------------------------
	// MARK: Find Brand or Fail
	// ------------------------------------------------------------
	private async findBrandOrFail(id: string, user: User): Promise<Brand> {
		return await Brand.findOrFail(id, {
			queryBuilder: (query) => query.where('organizationId', user.organizationId),
			message: this.context.i18n.t('Brands.Brand_Not_Found_Message'),
		})
	}
}
```

### Calling from a Controller

Use `service.call()` / `service.make()` — never `new BrandsService(...)`:

```ts
const brand = await service.call(BrandsService, 'create', body)
const brand = await service.call(BrandsService, 'update', params.id, body)
await service.call(BrandsService, 'delete', params.id)
```

> `service.make()` returns a per-request singleton when you need multiple methods on the same instance.

## Audit Logging

Audited services extend `BaseService<Model>` and declare their entity metadata once. `BaseService.record` and
`BaseService.recordEvent` build the actor, organization, label, and request metadata and delegate persistence to
`AuditLogsService`:

```ts
protected readonly audit: AuditConfiguration<Brand> = {
	type: AuditableType.Brand,
	label: (brand) => brand.name,
}

await this.record(user, brand, AuditLogAction.Updated, brand.getAuditSnapshot('update'))
```

Labels may be strings, localized objects, `null`, or asynchronous resolvers. Use `organizationId` when the audited
entity owns the authoritative organization, and `onEmptyUpdate: 'event'` when an unchanged update still represents a
meaningful event. A `null` actor skips recording, which supports background and storefront flows.

| Feature kind | Audit in service? |
| --- | --- |
| Tenant / organization-scoped (brands, products, vendors, roles, …) | **Yes** — record create/update/delete/activate/… |
| Reference / global (countries, currencies, states, languages, systemEnums, permissions, settings, admins) | **No** |

- Prefer inherited `this.record` / `this.recordEvent` inside audited services; they apply the declared audit
  configuration and request metadata before delegating to `AuditLogsService`.
- Capture delete snapshots **before** soft/hard delete.
- Controllers must **not** call `AuditLogsService` for mutations the feature service already records.

## Alternate Pattern — Static Methods (no request context)

Use static methods only when the logic truly does not need request context such as `authUser`, `i18n`, `ip`, or `cache` (shared helpers, pure calculations, some seed/job utilities). Static-only services do not need to extend `BaseService`:

```ts
export default class AccountsService {
	static async calculateCurrentBalance(accountId: string): Promise<void> {
		// ...
	}
}
```

```ts
await AccountsService.calculateCurrentBalance(accountId)
```

> For org-scoped HTTP mutations, prefer the context-aware pattern above so org scoping and audit stay in one place.

## Method Mapping

Mirror controller mutation actions 1:1 in the service:

| Controller | Service |
| --- | --- |
| `create` | `create` |
| `update` | `update` |
| `delete` | `delete` |
| `activate` / `deactivate` | `activate` / `deactivate` |
| `changeVisibility` | `changeVisibility` |
| other actions (`confirm`, `cancel`, …) | matching service method |

Do **not** add `index` / `show` (list/detail reads) to the service unless the query logic is reused outside the controller.

## Checklist

- [ ] `bun run lint` passes
- [ ] `bun run check` passes
- [ ] `bun run typecheck` passes
- [ ] Only one service file per feature
- [ ] Service lives in `src/features/<feature>/services/`
- [ ] Mutation methods use `ValidatorInput<typeof XxxValidator, 'method'>` (no hand-written create/update aliases)
- [ ] Request-aware services extend `BaseService` and use its typed context helpers
- [ ] Org-scoped mutations use `BaseService` context + `Database.transaction`
- [ ] Private `findXxxOrFail` scopes by `organizationId` when applicable
- [ ] Tenant/org features record audit logs inside the service
- [ ] Controllers call via `service.call()` / `service.make()` — never `new Service(...)`
- [ ] Service-to-service calls use `this.makeService(OtherService)` — never `new OtherService(this.context)`
- [ ] `MARK` comments on public methods
- [ ] the TypeScript check passes
- [ ] the configured lint check passes
