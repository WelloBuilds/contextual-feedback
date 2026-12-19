---
name: add-model
description: Add or update feature models using Ace generators and project ORM conventions.
---


# Skill: Add a Model

## When to Use
- Use this skill when creating or editing a model in `src/features/<feature>/models/`.
- Use when adding relations, query scopes, computed attributes, or soft-delete/UUID behavior.

## Ace Command
```bash
node ace make:model <feature>
# e.g.
node ace make:model transactions
```

## File Location

~~~ts
import { pgTable, uuid } from 'drizzle-orm/pg-core'

export const reportsTable = pgTable('reports', {
  id: uuid('id').primaryKey(),
  workspaceId: uuid('workspace_id').notNull(),
})
~~~
Define references, defaults and other columns according to the actual schema requirements.

```txt
src/features/<feature>/models/<Name>.ts
```

## Rules
- Keep model code focused on persistence concerns: table fields, relations, reusable query helpers.
- Follow naming conventions: DB columns in `snake_case`, model properties in `camelCase`.
- Add `MARK` comments for major model sections (fields, relations, hooks, scopes).
- Put request validation in validators, not model methods.
- Put cross-model business workflows in services.

## Checklist

- [ ] `bun run lint` passes
- [ ] `bun run check` passes
- [ ] `bun run typecheck` passes
- [ ] Model generated via AdonisJS Ace
- [ ] Fields and relation names align with migration schema
- [ ] `MARK` sections added and readable
- [ ] the TypeScript check passes
- [ ] the configured lint check passes
