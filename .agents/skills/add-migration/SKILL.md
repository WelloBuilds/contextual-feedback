---
name: add-migration
description: Create or alter database tables using the Axon CLI migration generator.
---

# Skill: Add a Database Migration

## When to Use
- Use this skill when creating a new database table.
- Use when altering an existing table (adding/dropping columns, indexes, etc.).
- Use when creating a pivot/join table for a many-to-many relationship.

## Axon Command
```bash
bun axon make:migration <name>
# e.g.
bun axon make:migration users             # create table
bun axon make:migration update_users      # alter table
bun axon make:migration users_tags        # pivot table
```

> Always use the Axon CLI to generate migration files — never create them manually. The CLI generates the file at `src/database/migrations/<timestamp>_<name>.ts`.
> `bun axon make:feature <feature>` already runs `make:migration` — only run this command yourself for extra tables, alters, or pivot tables.

## String Columns

Never specify a length for string columns at the database level.

```ts
// Correct
table.string('code').nullable()

// Incorrect
table.string('code', 32).nullable()
```

Enforce string length limits in validators instead of migrations. This applies to every string column, including names, codes, prefixes, slugs, emails, statuses, and external identifiers.

## MARK Structure

Every migration file must have 3 MARK section comments:

```ts
// ------------------------------------------------------------
// MARK: Configuration
// ------------------------------------------------------------
protected tableName = 'examples'

// ------------------------------------------------------------
// MARK: Migration Up
// ------------------------------------------------------------
public async up(): Promise<void> { ... }

// ------------------------------------------------------------
// MARK: Migration Down
// ------------------------------------------------------------
public async down(): Promise<void> { ... }
```

> Exception: migrations with no `tableName` (e.g. raw SQL extensions) only get `Migration Up` and `Migration Down`.

## Example

### Create Table

```ts
import BaseSchema from '@/core/database/migrations/BaseSchema'

export default class CreateExamplesMigration extends BaseSchema {
	// ------------------------------------------------------------
	// MARK: Configuration
	// ------------------------------------------------------------
	protected tableName = 'examples'

	// ------------------------------------------------------------
	// MARK: Migration Up
	// ------------------------------------------------------------
	public async up(): Promise<void> {
		await this.schema.createTable(this.tableName, (table) => {
			table.uuid('id').primary()
			table.string('name').notNullable()
			table.string('description').nullable()
			table.integer('user_id').references('users.id').onDelete('cascade').notNullable().index()
			table.string('status').defaultTo('active').notNullable()
			table.float('amount').defaultTo(0).notNullable()
			table.boolean('is_active').defaultTo(true)
			table.timestamps(true)
			table.softDeletes({ useTz: true })
		})
	}

	// ------------------------------------------------------------
	// MARK: Migration Down
	// ------------------------------------------------------------
	public async down(): Promise<void> {
		await this.schema.dropTable(this.tableName)
	}
}
```

### Alter Table

```ts
import BaseSchema from '@/core/database/migrations/BaseSchema'

export default class UpdateExamplesMigration extends BaseSchema {
	// ------------------------------------------------------------
	// MARK: Configuration
	// ------------------------------------------------------------
	protected tableName = 'examples'

	// ------------------------------------------------------------
	// MARK: Migration Up
	// ------------------------------------------------------------
	public async up(): Promise<void> {
		await this.schema.alterTable(this.tableName, (table) => {
			table.string('new_column').nullable()
			table.dropColumn('old_column')
			table.index('some_column')
		})
	}

	// ------------------------------------------------------------
	// MARK: Migration Down
	// ------------------------------------------------------------
	public async down(): Promise<void> {
		await this.schema.alterTable(this.tableName, (table) => {
			table.dropColumn('new_column')
			table.string('old_column').nullable()
			table.dropIndex('some_column')
		})
	}
}
```

### Pivot / Join Table (many-to-many)

```ts
import BaseSchema from '@/core/database/migrations/BaseSchema'

export default class CreateExamplesTagsMigration extends BaseSchema {
	// ------------------------------------------------------------
	// MARK: Configuration
	// ------------------------------------------------------------
	protected tableName = 'examples_tags'

	// ------------------------------------------------------------
	// MARK: Migration Up
	// ------------------------------------------------------------
	public async up(): Promise<void> {
		await this.schema.createTable(this.tableName, (table) => {
			table.uuid('example_id').references('examples.id').onDelete('cascade').notNullable()
			table.integer('tag_id').references('tags.id').onDelete('cascade').notNullable()
			table.primary(['example_id', 'tag_id'])
			table.timestamps(true)
		})
	}

	// ------------------------------------------------------------
	// MARK: Migration Down
	// ------------------------------------------------------------
	public async down(): Promise<void> {
		await this.schema.dropTable(this.tableName)
	}
}
```

## Naming Conventions

| Operation    | File name pattern                    |
| ------------ | ------------------------------------ |
| Create table | `<timestamp>_<table_name>.ts`        |
| Update table | `<timestamp>_update_<table_name>.ts` |
| Pivot table  | `<timestamp>_<table_a>_<table_b>.ts` |

## Column Reference

| Type              | Knex method                                            |
| ----------------- | ------------------------------------------------------ |
| UUID PK           | `table.uuid('id').primary()`                           |
| Auto-increment PK | `table.increments('id')`                               |
| String            | `table.string('col')`                                  |
| Text              | `table.text('col')`                                    |
| Integer           | `table.integer('col')`                                 |
| Float             | `table.float('col')`                                   |
| Boolean           | `table.boolean('col')`                                 |
| Date              | `table.date('col')`                                    |
| Timestamp with TZ | `table.timestamp('col', { useTz: true })`              |
| JSON              | `table.json('col')`                                    |
| Foreign key       | `.references('table.col').onDelete('cascade')`         |
| Index             | `.index()` on column or `table.index('col')`           |
| Soft delete       | `table.softDeletes({ useTz: true })`                   |
| Timestamps        | `table.timestamps(true)` → `created_at`, `updated_at`  |

## Running Migrations

```bash
bun migrate    # Run all pending migrations
```

## Checklist
- [ ] File was generated with `bun axon make:migration <name>` — never created manually
- [ ] `MARK: Configuration`, `MARK: Migration Up`, `MARK: Migration Down` are present
- [ ] `up()` is fully reversible by `down()`
- [ ] Foreign keys use `.onDelete('cascade')` or `.onDelete('set null')` as appropriate
- [ ] UUID primary keys match `useUUID = true` in the model
- [ ] Column names are `snake_case` (model will camelCase them automatically)
- [ ] No `table.string(...)` call specifies a database-level length
- [ ] `bun migrate` runs without errors
- [ ] `bun check` passes
- [ ] `bun lint` passes
