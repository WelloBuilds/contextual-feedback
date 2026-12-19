---
name: add-validator
description: Add a validator class that handles request input validation using Zod.
---


# Skill: Add a Validator

> Also read the **Add / Update Translations** skill: all user-facing validation error messages must be localized via `i18n.t(...)`.

## When to Use
- Use this skill when adding or editing a validator class for a feature.
- Use when a controller action needs its query params, route params, request headers, or request body validated.

## Core Rules

- All request validation logic lives inside feature validators (`src/features/<feature>/validators/**`).
- Feature validators extend `BaseValidator.for(Model)` and expose only controller-facing schema methods.
- Do not add private, static, or standalone schema factory/helper functions to feature validator files. Shared list/show helpers live on `BaseValidator` (`listQuery`, `showId`).
- Controllers must **never** implement validation logic directly.
- For database existence/uniqueness checks, use rules from `@/core/validator/rules` — not controller-level checks.
- Every Zod constraint with a user-facing message must use a localized key via `this.context.i18n.t(...)`.

## Ace Command
```bash
node ace make:validator <feature>
# e.g.
node ace make:validator accounts
node ace make:validator accounts
```

> `showId()` picks uuid vs int from the feature model's `useUUID` flag — no `--uuid` flag on `make:validator` (and `make:feature` / `make:portal` must not pass one).
> Set UUID via `make:model … --uuid` or `make:feature -u` instead.
> `-p` is short for `--portal` (defaults to `dashboard`).

## File Location

```
src/features/<name>/validators/<portal>/<PluralName>Validator.ts
# e.g.
# src/features/accounts/validators/dashboard/AccountsValidator.ts
# src/features/accounts/validators/admin/AccountsValidator.ts
```

## Structure

The `BaseValidator`, shared schema catalog and localization helpers in the examples are planned components. Implement them before using those examples. Current validators return Zod schemas directly.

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
For body and parameter schemas, parse request.body() and params respectively. Add shared schema helpers only when the relevant component exists.

Validators extend `BaseValidator.for(Model)` and expose controller-facing schema methods that return Zod schemas.

- `list()` is the conventional validator method for a controller's `index()` action — use `this.listQuery(...)`.
- `show()` defines the shared resource-ID parameter schema via `this.showId()` — reusable by `show`, `update`, `delete`, activate/deactivate, and other actions that accept the same resource ID.
- Every other validator method must match the controller action name and be consumed by that action. A shared validator may serve same-named actions in multiple portals.
- No unused validator methods are allowed.
- Do not add private/static helper methods or standalone schema factory functions in feature validator files. Shared list/show helpers live on `BaseValidator`.
- Every validator method must have a matching MARK comment.

```ts
import { z } from 'zod'

import BaseValidator from '@/core/validator/BaseValidator'
import { exists, unique } from '@/core/validator/rules'
import { enumValue, text } from '@/core/validator/schemas'
import Currency from '@/features/currencies/models/Currency'

import { AccountType } from '../../enums/AccountType'
import Account from '../../models/Account'

export default class AccountsValidator extends BaseValidator.for(Account) {
	// ------------------------------------------------------------
	// MARK: List
	// ------------------------------------------------------------
	list() {
		return this.listQuery({ type: enumValue(AccountType).optional() })
	}

	// ------------------------------------------------------------
	// MARK: Show
	// ------------------------------------------------------------
	show() {
		return this.showId()
	}

	// ------------------------------------------------------------
	// MARK: Create
	// ------------------------------------------------------------
	create() {
		return z.object({
			name: text({
				message: this.context.i18n.t('Accounts.Validations.Name_Required_Error'),
				minMessage: (min) => this.context.i18n.t('Accounts.Validations.Name_Min_Error', { min }),
				maxMessage: (max) => this.context.i18n.t('Accounts.Validations.Name_Max_Error', { max }),
			}),
			currencyId: z.number().check(exists({ model: Currency, column: 'id' })),
			type: enumValue(AccountType),
		})
	}

	// ------------------------------------------------------------
	// MARK: Update
	// ------------------------------------------------------------
	update() {
		return z.object({
			name: text({
				message: this.context.i18n.t('Accounts.Validations.Name_Required_Error'),
				minMessage: (min) => this.context.i18n.t('Accounts.Validations.Name_Min_Error', { min }),
				maxMessage: (max) => this.context.i18n.t('Accounts.Validations.Name_Max_Error', { max }),
			}).optional(),
			currencyId: z
				.number()
				.check(exists({ model: Currency, column: 'id' }))
				.optional(),
			type: enumValue(AccountType).optional(),
		})
	}
}
```

### `listQuery` and `showId`

`listQuery` builds the standard list query from `model.sortable` with localized `Validation.*` messages by default. Per-key options:

| Value | Behavior |
| --- | --- |
| omitted | include the default schema (`sortBy` / `orderBy` / `page` / `perPage` / `search`) |
| `false` | omit that key |
| Zod schema | override the default for that key |

```ts
// Full defaults + filters
this.listQuery({ status: enumValue(Status).optional() })

// Defaults only (no filters)
this.listQuery()

// Disable search (omit filters)
this.listQuery(undefined, { search: false })

// Pagination only
this.listQuery(undefined, { sortBy: false, orderBy: false, search: false })

// Override sortBy messages
this.listQuery(undefined, {
	sortBy: sortBy(Model.sortable, { message: this.context.i18n.t('...') }).optional(),
})
```

`showId()` reads `model.useUUID`: `true` → `uuidv7()`, otherwise coerce int. Defaults to `Validation.Id.Invalid_Error`; pass `{ message }` to override. Override with `{ uuid: true | false }` only when the model flag is wrong for that action.

## Using Validators in Controllers

Use the four validator helpers from the injected `validator` — never instantiate the validator manually:

```ts
// Validate query string params (index/list)
const { page, perPage, search } = await validator.validateQuery(AccountsValidator, 'list')

// Validate route params (show/update/delete)
const params = await validator.validateParam(AccountsValidator, 'show')

// Validate request body (create/update)
const body = await validator.validateBody(AccountsValidator, 'create')

// Validate request headers (custom/tenant-resolving actions)
const headers = await validator.validateHeaders(OrganizationsValidator, 'resolve')
```

### Header Validation

Header values are validated with `validateHeaders(ValidatorClass, 'method')`, which parses the schema against the request headers. The validator method must be consumed by the calling controller/service action — name it after that action (not `headers()`).

```ts
// Validator method — keys are header names (lowercase)
resolve() {
	return z
		.object({
			'x-store-subdomain': text({
				min: 1,
				max: 64,
				message: this.context.i18n.t('Organizations.Validations.Subdomain_Required_Error'),
				minMessage: (min) => this.context.i18n.t('Organizations.Validations.Subdomain_Min_Error', { min }),
			}).optional(),
			'x-store-host': text({
				min: 1,
				max: 255,
				message: this.context.i18n.t('Organizations.Validations.Host_Required_Error'),
				minMessage: (min) => this.context.i18n.t('Organizations.Validations.Host_Min_Error', { min }),
			}).optional(),
		})
		.refine((data) => Boolean(data['x-store-subdomain'] || data['x-store-host']), {
			message: this.context.i18n.t('Organizations.Validations.Subdomain_Or_Host_Required_Error'),
		})
}
```

```ts
// Consumed in a controller or service (example: OrganizationsService.tenantFromStoreHeaders)
const headers = await this.context.validator.validateHeaders(OrganizationsValidator, 'resolve')

return {
	subdomain: headers['x-store-subdomain'],
	host: headers['x-store-host'],
}
```

> Reference headers by their lowercase wire names (`'x-store-subdomain'`, `'accept-language'`, `'user-agent'`) — HTTP header names are case insensitive.

## Shared Schema Catalog

All schema factories live under `src/core/validator/schemas/` and are exported from `@/core/validator/schemas`. **Prefer these over raw Zod** — they centralize defaults from `src/config/validationConfig.ts` and accept localized `message` / `minMessage` / `maxMessage` options.

| Category | Factory | Purpose | Notable options |
| --- | --- | --- | --- |
| Strings | `text` | Trimmed, bounded required string (default 1–100) | `min`, `max`, `trim` |
| | `longText` | Longer string (default 1–1000) | `min`, `max`, `trim` |
| | `email` | Email format; trims + lowercases by default | `regex`, `lowercase`, `trim` |
| | `password` | 8–32 chars + complexity regex | `min`, `max`, `regex` |
| | `phone` | `+…` E.164-ish regex (8–16 chars) | `min`, `max`, `regex` |
| | `username` | `[\w.-]+` regex; trims + lowercases (4–255) | `min`, `max`, `regex`, `lowercase` |
| | `firstName` / `lastName` | Trimmed + `[\w-]+` regex (1–255) | `min`, `max`, `regex`, `lowercase` |
| | `identifier` | Bounded trimmed string (4–255), no regex | `min`, `max`, `trim` |
| | `uuidv7` | UUID v7 value | `message` |
| | `vin` | 17-char VIN (I/O/Q excluded) | `length`, `regex` |
| | `colorHexCode` | `#RRGGBB` hex color | `message`, `regexMessage` |
| | `url` | Trimmed, bounded URL (default 1–2048) | `min`, `max`, `formatMessage` (invalid-URL error) |
| | `commaSeparatedUuids` | Comma-separated UUIDs → `string[]` | `message` |
| | `commaSeparatedEnums` | Comma-separated enum values → typed array | `enumSchema`, `message` |
| Localized | `localizedText` | `{ en: …, ar: … }` object of short texts | `locales`, `required`, + `text` options |
| | `localizedLongText` | Localized long texts | `locales`, `required`, + `longText` options |
| Enums | `enumValue` | Zod enum from a feature enum object | `message` |
| Booleans | `boolean` | Boolean | `stringbool` (query strings), `coerce` |
| Numbers | `number` | Number | `min`, `max`, `integer`, `positive`, `coerce` |
| | `latitude` / `longitude` | Number within ±90 / ±180 | `message` |
| Dates | `datetime` | ISO-8601 datetime | `offset`, `transform: true` → `Date` |
| Files | `file` | File upload | `min`, `max`, `acceptedExtensions` (MIME types) |
| Query | `sortBy` | Enum from `model.sortable` | `message` |
| | `orderBy` | `asc` / `desc` | `message` |
| | `page` / `perPage` | Coerced bounded ints | `min`, `max` |
| | `search` | Trimmed bounded search string | `min`, `max` |

> `firstName` / `lastName` are not re-exported from the barrel — import them directly: `import { firstName } from '@/core/validator/schemas/strings/firstName'`.

### Localized fields

`localizedText` / `localizedLongText` build one field per locale. Resolve `locales` from the tenant's active languages via `StoreLanguagesService.getActiveLanguageCodes(organizationId)`, or fall back to `supportedLocales` from `@/config/i18nConfig`:

```ts
const locales = await StoreLanguagesService.getActiveLanguageCodes(user.organizationId)

name: localizedText({
	locales,
	message: this.context.i18n.t('Brands.Validations.Name_Required_Error'),
	minMessage: (min) => this.context.i18n.t('Brands.Validations.Name_Min_Error', { min }),
	maxMessage: (max) => this.context.i18n.t('Brands.Validations.Name_Max_Error', { max }),
})

description: localizedLongText({ locales }).optional()
```

### Common factory usage

```ts
import { z } from 'zod'

import {
	boolean,
	datetime,
	email,
	enumValue,
	file,
	number,
	phone,
	text,
	uuidv7,
} from '@/core/validator/schemas'

// Coerced int (route/query string)
id: number({ coerce: true, integer: true, min: 1, message: this.context.i18n.t('...') })

// Optional boolean from query string
isArchived: boolean({ stringbool: true }).optional()

// Email + phone
email: email({ message: this.context.i18n.t('...') })
phone: phone({ message: this.context.i18n.t('...') })

// Enum + UUID
type: enumValue(AccountType)
id: uuidv7({ message: this.context.i18n.t('...') })

// File upload (size in bytes, MIME types)
cover: file({
	max: 2 * 1024 * 1024,
	acceptedExtensions: ['image/png', 'image/jpeg'],
	message: this.context.i18n.t('...'),
}).optional()

// ISO datetime (or `transform: true` → Date)
publishedAt: datetime().optional()
```

### Query schema factories

`sortBy` / `orderBy` / `page` / `perPage` / `search` back `this.listQuery(...)` — import them only when overriding a `listQuery` key:

```ts
this.listQuery(undefined, {
	sortBy: sortBy(Model.sortable, { message: this.context.i18n.t('...') }).optional(),
})
```

## Custom Validation Rules

All custom/database rules are applied using Zod's `.check()` method. Import from `@/core/validator/rules`:

### Database Rules

| Rule             | Purpose                                              |
| ---------------- | ---------------------------------------------------- |
| `exists`         | Validate a value exists in the database              |
| `unique`         | Validate a value is unique in the database           |
| `maxColumnValue` | Value must not exceed a column's value in DB         |
| `minColumnValue` | Value must not be below a column's value in DB       |

**`exists` options:**

| Option | Type | Default | Purpose |
| --- | --- | --- | --- |
| `model` | Model class | — (required) | The model to query |
| `column` | string | — (required) | Column to check against |
| `filters` | `{ key: value }` | — | Additional WHERE filters |
| `withTrashed` | boolean | `false` | Include soft-deleted records |
| `message` | string | English fallback | Localized error message |
| `callback` | `(query) => query` | — | Additional query customization |

**`unique` options:**

| Option | Type | Default | Purpose |
| --- | --- | --- | --- |
| `model` | Model class | — (required) | The model to query |
| `column` | string | — (required) | Column to check against |
| `caseInsensitive` | boolean | `false` | Match case-insensitively (uses `whereCaseInsensitive`) |
| `filters` | `{ key: value }` | — | Additional WHERE filters |
| `withTrashed` | boolean | `false` | Include soft-deleted records |
| `message` | string | English fallback | Localized error message |
| `callback` | `(query) => query` | — | Additional query customization (e.g. exclude the current record on update) |

**Usage examples:**

```ts
// Exists, scoped to the tenant org
currencyId: z
	.number()
	.check(
		exists({
			model: Currency,
			column: 'id',
			filters: { organizationId: user.organizationId },
			message: this.context.i18n.t('Accounts.Validations.Currency_Not_Found_Error'),
		})
	)

// Unique, case-insensitive
email: email({ message: this.context.i18n.t('Users.Validations.Email_Format_Error') }).check(
	unique({
		model: User,
		column: 'email',
		caseInsensitive: true,
		message: this.context.i18n.t('Users.Validations.Email_Unique_Error'),
	})
)

// Unique excluding the current record (update)
slug: text({ message: this.context.i18n.t('...') }).check(
	unique({
		model: Brand,
		column: 'slug',
		callback: (query) => query.whereNot('id', this.context.params.id as string),
		message: this.context.i18n.t('...'),
	})
)
```

### Date Rules

| Rule               | Purpose                                          |
| ------------------ | ------------------------------------------------ |
| `futureDate`       | Value must be a date in the future               |
| `pastDate`         | Value must be a date in the past                 |
| `minDate`          | Value must be on or after the minimum date       |
| `maxDate`          | Value must be on or before the maximum date      |
| `dateDifference`   | Validates the difference between two date fields |

### Array Rules

| Rule       | Purpose                                      |
| ---------- | -------------------------------------------- |
| `distinct` | All items in an array must be unique         |

### Common Rules

| Rule           | Purpose                                              |
| -------------- | ---------------------------------------------------- |
| `requiredWhen` | Makes a field required when another field matches    |

### Excluding current record from `unique` (on update)

```ts
email: email({
	message: this.context.i18n.t('Users.Validations.Email_Format_Error'),
}).check(
	unique({
		model: User,
		column: 'email',
		callback: (query) => query.whereNot('id', this.context.params.id as string),
		message: this.context.i18n.t('Users.Validations.Email_Unique_Error'),
	})
)
	.optional(),
```

## Localized Message Pattern

Validation keys live under `Validations` nested inside the feature namespace:

```ts
this.context.i18n.t('Accounts.Validations.Name_Required_Error')
this.context.i18n.t('Accounts.Validations.Name_Min_Error', { min: 3 })
this.context.i18n.t('Accounts.Validations.Email_Unique_Error')
this.context.i18n.t('Accounts.Validations.Category_Not_Found_Error')
```

Key naming convention: `Field_Condition_Error` — keep it short:

| Good                  | Avoid                          |
| --------------------- | ------------------------------ |
| `Name_Min_Error`      | `Name_Min_Length_Error`        |
| `Name_Max_Error`      | `Name_Max_Length_Error`        |
| `Name_Required_Error` | `Name_Is_Required_Error`       |
| `Email_Unique_Error`  | `Email_Unique_Constraint_Error` |

For fully generic Zod constraints, use global validation keys:

```ts
this.context.i18n.t('validation.string.min', { min: 1 })
this.context.i18n.t('validation.string.max', { max: 100 })
this.context.i18n.t('validation.string.length', { length: 7 })
this.context.i18n.t('validation.string.regex')
this.context.i18n.t('validation.number.min', { min: 0 })
this.context.i18n.t('validation.number.max', { max: 100 })
```

### Locale JSON structure

```json
{
  "Accounts": {
    "Validations": {
      "Name_Required_Error": "Name is required.",
      "Name_Min_Error": "Name must be at least {min} characters long.",
      "Email_Unique_Error": "This email address is already taken."
    }
  }
}
```

## Common Zod Patterns

```ts
// Optional boolean from query string
isArchived: boolean({ stringbool: true }).optional()

// UUID v7 param
id: uuidv7({ message: this.context.i18n.t('...') })

// Integer ID param (coerced from route/query string)
id: number({ coerce: true, integer: true, min: 1, message: this.context.i18n.t('...') })

// Enum field
type: enumValue(AccountType)

// Nullable + optional (can be null or omitted)
value: number().nullish()

// Trim + constrained string
name: text({
	message: this.context.i18n.t('Accounts.Validations.Name_Required_Error'),
	minMessage: (min) => this.context.i18n.t('Accounts.Validations.Name_Min_Error', { min }),
	maxMessage: (max) => this.context.i18n.t('Accounts.Validations.Name_Max_Error', { max }),
})

// Future date
scheduledAt: datetime().check(
	futureDate({ message: this.context.i18n.t('Examples.Validations.Future_Date_Error') })
)

// ISO datetime
scheduledAt: datetime()
fromDate: datetime().optional()

// Required when another field has a value (condition computed in the method)
description: text({ message: this.context.i18n.t('Examples.Validations.Description_Invalid_Error') })
	.nullish()
	.check(
		requiredWhen({
			condition: input.type === 'detailed',
			message: this.context.i18n.t('Examples.Validations.Description_Required_Error'),
		})
	)
```

> For cross-field rules that need access to other fields (e.g. "end date after start date", "at most one default"), use `.superRefine` on the whole `z.object` — `requiredWhen`'s `condition` is computed before the schema runs and cannot read sibling fields.

## Naming Conventions

| What         | Convention                                | Example              |
| ------------ | ----------------------------------------- | -------------------- |
| Class name   | PascalCase plural + `Validator`           | `AccountsValidator`  |
| File name    | Same as class name                        | `AccountsValidator.ts` |
| Method names | camelCase, matching the controller action except `list()` → `index()` and reusable `show()` | `list`, `show`, `create`, `update`, `delete` |

## Checklist

- [ ] `bun run lint` passes
- [ ] `bun run check` passes
- [ ] `bun run typecheck` passes
- [ ] Validator file in `src/features/<name>/validators/<portal>/`
- [ ] Class name is the feature name in PascalCase plural + `Validator`
- [ ] Class extends `BaseValidator.for(Model)`
- [ ] `list()` uses `this.listQuery(...)`; `show()` uses `this.showId(...)`
- [ ] Validator class contains only its constructor and controller-facing schema methods (no feature-local helpers)
- [ ] `list()` is used only for `index()` query validation
- [ ] `show()` may be reused for actions that validate the same resource-ID parameter
- [ ] Header-validation methods are named after the consuming action and used via `validateHeaders(...)` — never named `headers()`
- [ ] Every other method matches and is used by its controller action; no unused methods remain
- [ ] Every method has a `MARK` comment above it matching the action name
- [ ] No validation logic in controllers — only `validateQuery` / `validateParam` / `validateBody` calls
- [ ] DB existence/uniqueness checks use `exists` / `unique` from `@/core/validator/rules`
- [ ] Fields use shared schema factories from the Shared Schema Catalog — not raw Zod (no `z.string().trim().min`, `z.coerce.number()`, `z.number().int()`, `z.stringbool()`, etc.)
- [ ] Every user-facing message is localized via `this.context.i18n.t(...)`
- [ ] Validation locale keys follow `Field_Condition_Error` format under `FeatureName.Validations`
- [ ] Locale keys added for every language in `src/config/i18nConfig.ts` → `supportedLocales`
- [ ] `update()` fields marked `.optional()` for partial updates
- [ ] the TypeScript check passes
- [ ] the configured lint check passes
