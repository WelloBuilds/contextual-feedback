---
name: marks-and-comment-style
description: Rules for MARK section comments and comment style in feature code files.
---


# Skill: Marks + Comment Style

## When to Use
- Use this skill when writing or editing any feature code file — controllers, validators, serializers, models, or services.

## Core Rules

- Do **not** add descriptive comments that restate what the code already says.
- Do **not** write comments that explain obvious variable names or operations.
- Prefer clear, self-explanatory names over explanatory comments.
- Add comments only when they provide non-obvious context, trade-offs, or constraints.

## MARK Pattern

Use `MARK` section comments as structural markers. They help navigate large files and enforce a consistent layout.

### Where MARKs are required

| File type   | MARK sections                                                                                              |
| ----------- | ---------------------------------------------------------------------------------------------------------- |
| Controller  | Each routed method (`Index`, `Show`, `Create`, `Update`, `Delete`, custom actions)                         |
| Validator   | Each method (`List`, `Show`, `Create`, `Update`, custom methods)                                           |
| Serializer  | Each method (`Summary`, `Brief`, `Full`, `Upserted`)                                                       |
| Model       | `Configuration`, `Database Columns`, `Relations`, `Computed Properties`, `Fillable Configuration`, `Query Configuration`, `Hooks` |
| Migration   | `Configuration`, `Migration Up`, `Migration Down`                                                          |

## Example

### Controller / Validator / Serializer

```ts
// ------------------------------------------------------------
// MARK: Index
// ------------------------------------------------------------
public static async index({ response, validator, serializer }: HTTPContext) {
	// ...
}

// ------------------------------------------------------------
// MARK: Show
// ------------------------------------------------------------
public static async show({ response, validator, serializer, i18n }: HTTPContext) {
	// ...
}
```

### Model

```ts
export default class Account extends BaseModel {
	// ------------------------------------------------------------
	// MARK: Configuration
	// ------------------------------------------------------------
	static readonly useUUID = true
	static readonly useSoftDelete = true

	// ------------------------------------------------------------
	// MARK: Database Columns
	// ------------------------------------------------------------
	declare id: string
	declare name: string

	// ------------------------------------------------------------
	// MARK: Relations
	// ------------------------------------------------------------
	@belongsTo(() => Currency)
	declare currency: Currency

	// ------------------------------------------------------------
	// MARK: Computed Properties
	// ------------------------------------------------------------
	@computed()
	get currentBalance(): number { ... }

	// ------------------------------------------------------------
	// MARK: Fillable Configuration
	// ------------------------------------------------------------
	static readonly requiredFillable = ['name', 'currencyId'] as const

	// ------------------------------------------------------------
	// MARK: Query Configuration
	// ------------------------------------------------------------
	static readonly sortable = ['id', 'name', 'created_at'] as const

	// ------------------------------------------------------------
	// MARK: Hooks
	// ------------------------------------------------------------
	static async beforeCreate(account: Account) { ... }
}
```

### Migration

```ts
export default class AccountsMigration extends BaseSchema {
	// ------------------------------------------------------------
	// MARK: Configuration
	// ------------------------------------------------------------
	protected tableName = 'accounts'

	// ------------------------------------------------------------
	// MARK: Migration Up
	// ------------------------------------------------------------
	public async up() { ... }

	// ------------------------------------------------------------
	// MARK: Migration Down
	// ------------------------------------------------------------
	public async down() { ... }
}
```

## Checklist

- [ ] `bun run lint` passes
- [ ] `bun run check` passes
- [ ] `bun run typecheck` passes
- [ ] MARK comments present in all required locations
- [ ] No descriptive or redundant comments remain
- [ ] No comments that restate obvious variable names or operations
