---
name: add-serializer
description: Add or edit serializer classes that shape API responses for a feature.
---


# Skill: Add a Serializer

> Apply the **Marks + Comment Style** skill: add a `MARK` before each serializer method.

## When to Use
- Use this skill when adding or editing serializer classes that shape API responses.
- Use when a new feature needs its response structure defined.
- Use when adding an admin-specific serializer alongside the dashboard one.

## Ace Command
```bash
node ace make:serializer <feature>
# e.g.
node ace make:serializer transactions
node ace make:serializer transactions
```

> `-p` is short for `--portal` (defaults to `dashboard`).

## File Location

```
src/features/<name>/serializers/<portal>/<PluralName>Serializer.ts
# e.g.
# src/features/transactions/serializers/dashboard/TransactionsSerializer.ts
# src/features/transactions/serializers/admin/TransactionsSerializer.ts
```

## Base Class

Every feature serializer **extends** `BaseSerializer<TModel>` from `@/core/serializer/BaseSerializer`. The base class owns the `SerializerContext` constructor and declares the four abstract methods. Feature serializers do not redeclare the constructor.

## Required Methods

Every serializer must implement exactly **4 async methods** — no more, no less. Controllers may only pass these method names to `serializeOne` / `serializeMany` / `serializePaginated` (`SerializerMethod`). Any additional logic (data fetching, computation, transformation) must live in a service or as a standalone function outside the class, not as extra methods on the serializer:

| Method     | Purpose                                           | Used by                           |
| ---------- | ------------------------------------------------- | --------------------------------- |
| `summary`  | Minimal shape for relations in other serializers  | Other serializers referencing this |
| `brief`    | Index / list response                             | Controller `index` method         |
| `full`     | Full details response                             | Controller `show` method          |
| `upserted` | Create / update response — plain DB object (raw columns, FK IDs) | Controller `create` / `update` |

The four methods form a strict superset chain: **`summary` ⊆ `brief` ⊆ `full`**.

- **`summary`** — Minimal shape for when this entity appears nested inside another serializer. Only the fields a parent needs (e.g. `id`, `name`, localized enum). No timestamps or deep relations. Every field in `summary` must also appear in `brief` and `full`.
- **`brief`** — List-view shape. Contains every field from `summary`, plus fields useful for browsing (timestamps, counts, nested `summary` calls for direct relations). Every field in `brief` must also appear in `full`.
- **`full`** — Show-view shape. Contains every field from `brief`, plus all remaining fields and deeply nested relations.
- **`upserted`** — Write-response shape. Independent of the chain above. Returns the **plain database object** exactly as it was inserted — raw column values only. No relations, no computed/virtual fields, no localized values.

Raw relation IDs are forbidden in the read chain: `summary`, `brief`, and `full` must never return foreign-key fields such as `organization_id`, `category_id`, or `vendor_id`. Return the nested relation through its serializer when the read shape needs it. Raw relation IDs are allowed only in `upserted`.

## Example

~~~ts
type Report = { id: string; title: string }

export default class ReportsSerializer {
  static summary(report: Report | null) {
    return report ? { id: report.id } : null
  }

  static brief(report: Report | null) {
    return report ? { id: report.id, title: report.title } : null
  }

  static full(report: Report | null) {
    return this.brief(report)
  }

  static upserted(report: Report | null) {
    return report ? { ...report } : null
  }
}
~~~
Use actual table types and response fields for the feature. The generated methods are placeholders until implemented.

```ts
import BaseSerializer from '@/core/serializer/BaseSerializer'

import type Example from '../../models/Example'

export default class ExamplesSerializer extends BaseSerializer<Example> {
	// ------------------------------------------------------------
	// MARK: Summary
	// ------------------------------------------------------------
	async summary(example?: Example) {
		if (!example) return null

		// Minimal shape — only what a parent serializer needs
		return {
			id: example.id,
			name: example.name,
		}
	}

	// ------------------------------------------------------------
	// MARK: Brief
	// ------------------------------------------------------------
	async brief(example?: Example) {
		if (!example) return null

		// Everything in summary + list-useful fields
		return {
			id: example.id,
			name: example.name,
			created_at: example.createdAt,
			updated_at: example.updatedAt,
		}
	}

	// ------------------------------------------------------------
	// MARK: Full
	// ------------------------------------------------------------
	async full(example?: Example) {
		if (!example) return null

		// Everything in brief + all remaining fields and relations
		return {
			id: example.id,
			name: example.name,
			description: example.description,
			created_at: example.createdAt,
			updated_at: example.updatedAt,
		}
	}

	// ------------------------------------------------------------
	// MARK: Upserted
	// ------------------------------------------------------------
	async upserted(example?: Example) {
		if (!example) return null

		// Plain DB object — raw column values only.
		// No relations, no computed/virtual fields, no localized values.
		return {
			id: example.id,
			name: example.name,
			description: example.description,
			created_at: example.createdAt,
			updated_at: example.updatedAt,
		}
	}
}
```

## Key Conventions

### Null guard

Every method must accept an optional parameter and return `null` if missing:

```ts
async summary(item?: Item) {
	if (!item) return null
	// ...
}
```

### Snake-case output keys

Model properties are camelCase (`item.fullName`), but JSON output must use snake_case (`full_name`).

### `upserted` returns the plain DB object

`upserted` is the write-response for `create` / `update`. It must return the **plain object that was inserted into the database** — nothing more. That means:

- **Raw column values only** — map each model column 1:1 to a snake_case key.
- **No relations** — never call `this.serialize` / `this.serializeMany`, and never inline related/nested objects. Only raw FK IDs (`_id` suffix) are allowed.
- **No computed or virtual fields** — no derived values, no `display_*` fields, no `can_activate` / `can_deactivate` / aggregations.
- **Numbers stay numbers** — numeric columns are returned as numbers (`Number(...)` casts are allowed and expected for numeric columns; no string → number or object transforms).
- **No localized values** — no `this.localizeEnum()` and no `this.localizedValue()`. Return the stored value as-is.

```ts
async upserted(example?: Example) {
	if (!example) return null

	// Plain DB object — raw column values only.
	// No relations, no computed/virtual fields, no localized values.
	return {
		id: example.id,
		name: example.name,
		organization_id: example.organizationId,
		category_id: example.categoryId,
		description: example.description,
		status: example.status,
		created_at: example.createdAt,
		updated_at: example.updatedAt,
	}
}
```

### Localized enum values

Use `this.localizeEnum()` in `summary`, `brief`, and `full` only. `upserted` returns the raw stored value:

```ts
// summary / brief / full
type: this.localizeEnum('Accounts.Type', account.type),

// upserted
type: account.type,
```

### Localized translatable fields

Use `this.localizedValue()` for fields stored as JSON translation objects — in `summary`, `brief`, and `full` only. Never use it in `upserted`; return the raw stored value there:

```ts
name: this.localizedValue(currency.name),
```

### Foreign keys in `upserted`

Return nested objects in `summary`, `brief`, and `full`; never include the corresponding raw relation ID in those methods. Return raw IDs only in `upserted`:

```ts
// brief / full
currency: await this.serialize(CurrenciesSerializer, 'summary', account.currency),

// forbidden in summary / brief / full
// currency_id: account.currencyId,

// upserted
currency_id: account.currencyId,
```

### Nested relations

Use `this.serialize` / `this.serializeMany` (only `summary` | `brief` | `full` | `upserted`). Prefer `Promise.all` for multiple independent nests:

```ts
const [currency, icon] = await Promise.all([
	this.serialize(CurrenciesSerializer, 'brief', account.currency),
	this.serialize(IconsSerializer, 'brief', account.icon),
])
```

### Serializing arrays of relations

```ts
tags: await this.serializeMany(TagsSerializer, 'summary', transaction.tags ?? []),
```

### Response types for tests

```ts
import type { SerializerResponse } from '@/core/serializer/types/SerializerResponse'
// or from '@/core/tests/types' (re-export)

export type ExampleBriefResponse = SerializerResponse<ExamplesSerializer, 'brief'>
```

## Controller Integration

Use the serializer helpers from the base `Serializer` — never call serializer methods directly in controllers:

```ts
// Index — paginated list using `brief`
return response.ok(await serializer.serializePaginated(ExamplesSerializer, 'brief', items))

// Show — single entity using `full`
return response.ok(await serializer.serializeOne(ExamplesSerializer, 'full', item))

// Create — new entity using `upserted`
return response.created(await serializer.serializeOne(ExamplesSerializer, 'upserted', item))

// Update — updated entity using `upserted`
return response.ok(await serializer.serializeOne(ExamplesSerializer, 'upserted', item))

// Non-paginated list using `brief` or `summary`
return response.ok(await serializer.serializeMany(ExamplesSerializer, 'summary', items))
```

## Checklist

- [ ] `bun run lint` passes
- [ ] `bun run check` passes
- [ ] `bun run typecheck` passes
- [ ] Serializer lives in `src/features/<name>/serializers/<portal>/`
- [ ] Class name is the feature name in PascalCase plural + `Serializer` (e.g. `TransactionsSerializer`)
- [ ] Class extends `BaseSerializer<Model>`
- [ ] All 4 methods exist: `summary`, `brief`, `full`, `upserted`
- [ ] No extra methods on the serializer — additional logic lives in a service or standalone function
- [ ] Every method has a null guard (`if (!item) return null`)
- [ ] `brief` contains every field from `summary` plus list-useful additions
- [ ] `full` contains every field from `brief` plus all remaining fields and relations
- [ ] `upserted` returns the plain DB object — raw column values only, no relations, no computed/virtual fields, no localized values
- [ ] Output keys are snake_case
- [ ] Enum fields localized via `this.localizeEnum()` in `summary`/`brief`/`full`, raw in `upserted`
- [ ] `summary`/`brief`/`full` contain no raw relation IDs; relations use `this.serialize` / `this.serializeMany`
- [ ] Foreign keys use `_id` suffix with raw values only in `upserted`
- [ ] Nested relations use `Promise.all` when there are multiple independent nests
- [ ] MARK comments present before each method
- [ ] Controller uses `serializeOne` / `serializeMany` / `serializePaginated`
- [ ] the TypeScript check passes
- [ ] the configured lint check passes
