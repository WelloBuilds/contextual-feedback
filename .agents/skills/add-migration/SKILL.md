---
name: add-migration
description: Create or alter database tables using the AdonisJS Ace migration generator.
---


# Skill: Add a Database Migration

## When to Use
- Use this skill when creating a new database table.
- Use when altering an existing table (adding/dropping columns, indexes, etc.).
- Use when creating a pivot/join table for a many-to-many relationship.

## Ace Command

~~~bash
node ace make:migration create_examples
node ace make:migration update_examples
node ace make:migration create_examples_tags
~~~

Run from `apps/api` after editing the Drizzle table definitions. The name labels the generated migration. Drizzle generates SQL for schema changes and writes it under `drizzle/`. Use `--custom` for an empty SQL migration. `make:feature` does not generate migrations.

## String Columns

Use PostgreSQL `text()` for strings without a database length limit. Apply length rules in Zod validators. Use `varchar` with a length when the schema explicitly requires a database constraint.

## MARK Structure

Group related table columns and indexes with `MARK` comments where they help navigation. Drizzle generates SQL from the table definitions. Review the generated SQL for each change, including any data migration or rollback requirements.

## Example

After editing the table definitions, run `node ace make:migration create_examples` from `apps/api`. The command passes the name to Drizzle Kit. Use `--custom` for an empty SQL migration.

### Create Table

~~~ts
import { pgTable, uuid, text, integer, real, boolean, timestamp, index } from 'drizzle-orm/pg-core'
import { users } from './user.model'

export const examples = pgTable('examples', {
  id: uuid('id').primaryKey(),
  name: text('name').notNull(),
  description: text('description'),
  userId: integer('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  status: text('status').default('active').notNull(),
  amount: real('amount').default(0).notNull(),
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  deletedAt: timestamp('deleted_at', { withTimezone: true }),
}, (table) => [index('examples_user_id_idx').on(table.userId)])
~~~

Use the actual referenced table and key type in the feature. Add a deleted timestamp only for features that use soft deletion.

### Alter Table

Add `newColumn: text('new_column')` to the existing table, remove the old column when appropriate, and add or remove indexes in the table's index callback. Generate the migration and inspect the SQL. A reverse change can restore a column definition, but it cannot recover deleted data. Plan a separate data migration when necessary.

### Pivot / Join Table

~~~ts
import { pgTable, uuid, integer, primaryKey, timestamp } from 'drizzle-orm/pg-core'
import { examples } from './example.model'
import { tags } from './tag.model'

export const examplesTags = pgTable('examples_tags', {
  exampleId: uuid('example_id').references(() => examples.id, { onDelete: 'cascade' }).notNull(),
  tagId: integer('tag_id').references(() => tags.id, { onDelete: 'cascade' }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
}, (table) => [primaryKey({ columns: [table.exampleId, table.tagId] })])
~~~

## Naming Conventions

| Operation | Schema name |
| --- | --- |
| Create table | `src/models/<name>.model.ts` |
| Update table | Edit the existing table definition |
| Pivot table | `<table_a>_<table_b>` |

Drizzle chooses migration filenames and records metadata under `drizzle/`.

## Column Reference

| Type | Drizzle method |
| --- | --- |
| UUID PK | `uuid('id').primaryKey()` |
| Auto-increment PK | `serial('id').primaryKey()` |
| String / text | `text('col')` |
| Integer | `integer('col')` |
| Float | `real('col')` |
| Boolean | `boolean('col')` |
| Date | `date('col')` |
| Timestamp with TZ | `timestamp('col', { withTimezone: true })` |
| JSON | `jsonb('col')` |
| Foreign key | `.references(() => table.id, { onDelete: 'cascade' })` |
| Index | `index('name').on(table.col)` |
| Soft delete | `timestamp('deleted_at', { withTimezone: true })` |
| Timestamps | `created_at` and `updated_at` timestamp columns |

## Running Migrations

```bash
bun run db:migrate    # Run all pending migrations
```

## Checklist

- [ ] `bun run lint` passes
- [ ] `bun run check` passes
- [ ] `bun run typecheck` passes
- [ ] File was generated with `node ace make:migration <name>` — never created manually
- [ ] `MARK: Configuration`, `MARK: Migration Up`, `MARK: Migration Down` are present
- [ ] `up()` is fully reversible by `down()`
- [ ] Foreign keys use `.onDelete('cascade')` or `.onDelete('set null')` as appropriate
- [ ] UUID primary keys match `useUUID = true` in the model
- [ ] Column names are `snake_case` (model will camelCase them automatically)
- [ ] No `table.string(...)` call specifies a database-level length
- [ ] `bun migrate` runs without errors
- [ ] the TypeScript check passes
- [ ] the configured lint check passes

## Lucid migration format

Lucid is AdonisJS's optional ORM. It is not installed in this application. If the project adopts Lucid, its `make:migration` produces a `BaseSchema` class with `up` and `down` methods. The following illustrates the equivalent create and rollback structure after integration.

~~~ts
import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'examples'

  // ------------------------------------------------------------
  // MARK: Migration Up
  // ------------------------------------------------------------
  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.uuid('id').primary()
      table.text('name').notNullable()
      table.timestamp('created_at', { useTz: true })
      table.timestamp('updated_at', { useTz: true })
    })
  }

  // ------------------------------------------------------------
  // MARK: Migration Down
  // ------------------------------------------------------------
  async down() {
    this.schema.dropTable(this.tableName)
  }
}
~~~

Lucid supports `migration:rollback`, `migration:reset`, `migration:refresh` and `migration:fresh`. Current Drizzle migrations have no automatic `down` method. Review and author a reverse migration when a rollback is needed. Dropped data cannot be recovered by recreating a column.
