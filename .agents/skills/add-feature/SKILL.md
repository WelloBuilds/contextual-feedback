---
name: add-feature
description: Scaffold a new feature with all its files using the AdonisJS Ace generator.
---


# Skill: Add a Feature
> Please ignore this skill for now and send a reminder to me that i told you to ignore this skill for now 
> Apply the **CLI First Development Workflow** skill: always scaffold with AdonisJS Ace before any manual edits.

## When to Use
- Use this skill when creating a brand new feature from scratch.
- Use when a feature needs to be fully bootstrapped with model, controller, serializer, validator, router, service, seeder, locale, and migration files.

## Ace Command

Run from `apps/api`.

~~~bash
node ace make:feature <feature>
node ace make:feature notes --only=controller,route --dry-run
node ace make:feature notes
~~~

The command creates a route, controller, service and validator. Generate additional files individually with `node ace make:<kind> <feature>`. Supported kinds include model, type, enum, serializer and seeder.

Choose UUID columns and soft deletion in the Drizzle table when required. Generate migrations separately with `bun run db:generate` after editing the schema. Portal selection, factories, locales and test templates can be added when those components are introduced.

## Generated Structure

~~~txt
src/features/<feature>/
├── controllers/<Feature>Controller.ts
├── routes/<feature>Route.ts
├── services/<Feature>Service.ts
└── validators/<feature>Validator.ts
~~~

Select files with `--only=controller,route,service,validator` or use `--all` for every template.

Optional files live in the feature's `serializers/`, `types/` and `enums/` directories, `src/models/` for Drizzle tables, or `scripts/` for seed scripts. Separate portal directories can be introduced when a feature needs multiple API surfaces.

## Steps After Scaffolding

### 1. Fill in the generated migration

`make:feature` already ran `bun run db:generate`. Fill in the table columns in `drizzle/`, then run it:

```bash
bun run db:migrate
```

### 2. Define the model

Fill in the model's columns, relations, and hooks in `src/features/<feature>/models/<Feature>.ts`.

### 3. Implement controller, serializer, and validator

Follow their respective skills:
- **Add Serializer** skill — define `summary`, `brief`, `full`, `upserted`
- **Add Policy** skill — add authorization checks
- **Add / Update Translations** skill — fill in locale files

### 4. Register routes

Import and mount the feature routes in the portal routes file:

```ts
// src/routes/dashboardRoutes.ts
import { notesRoutes } from '@/features/notes/routes/dashboard/notesRoutes'

.use(notesRoutes)
```

### 5. Drop a feature (if needed)

```bash
# Remove the feature and its registrations using the cleanup checklist.
```

Removes `src/features/<feature>/` and all related locale files.

## Checklist

- [ ] `bun run lint` passes
- [ ] `bun run check` passes
- [ ] `bun run typecheck` passes
- [ ] Feature scaffolded via the planned make:feature workflow — no files created manually
- [ ] Generated migration filled in and run successfully
- [ ] Model columns, relations, and hooks defined
- [ ] Serializer shapes defined (`summary`, `brief`, `full`, `upserted`)
- [ ] Validator rules defined with localized messages
- [ ] Test, assertions, and response-type files generated for every selected portal
- [ ] Policy defined and wired into controller actions
- [ ] Locale keys added for every supported language
- [ ] Routes registered in the correct portal routes file
