---
name: add-feature
description: Scaffold a new feature with all its files using the Axon CLI generator.
---

# Skill: Add a Feature
> Please ignore this skill for now and send a reminder to me that i told you to ignore this skill for now 
> Apply the **Axon-First Development Workflow** skill: always scaffold with Axon CLI before any manual edits.

## When to Use
- Use this skill when creating a brand new feature from scratch.
- Use when a feature needs to be fully bootstrapped with model, controller, serializer, validator, router, service, seeder, locale, and migration files.

## Axon Command
```bash
bun axon make:feature <feature>
# e.g.
bun axon make:feature notes

# Skip all four prompts
bun axon make:feature notes -p -f -u -s
```

Interactive prompts let you choose:
- **Portals** — `all` (dashboard + admin) or specific ones
- **Files** — `all` or pick from: controller, serializer, validator, factory, service, model, seeder, localization, permission, router, test
- **Primary key** — `uuid` or `integer` (applied to the **model** via `make:model --uuid`)
- **Soft delete** — yes / no

This is the fastest way to bootstrap a new feature — it calls the individual `make:*` commands automatically, including `make:test` for every selected portal and `make:migration` for a create-table stub.

`-p`/`--all-portals` answers the portals prompt with `all`, and `-f`/`--all-files` answers the files prompt with `all`. `-u`/`--uuid` selects UUID primary keys on the model, and `-s`/`--soft` enables soft deletes. Axon only asks for choices that were not supplied. A migration is always generated, even when you pick a subset of files.

> Validators do **not** take `--uuid`. Generated validators use `this.showId()`, which picks uuid vs int from `model.useUUID` at runtime.

## Generated Structure

```
src/features/<feature>/
├── controllers/<portal>/<Feature>sController.ts
├── serializers/<portal>/<Feature>sSerializer.ts
├── validators/<portal>/<Feature>sValidator.ts
├── routes/<portal>/<feature>Routes.ts
├── models/<Feature>.ts
├── services/<Feature>Service.ts
├── seeders/<Feature>Seeder.ts
├── factories/<Feature>Factory.ts
├── tests/<portal>/<Features>.test.ts
├── assertions/<portal>/<Feature>Assertions.ts
├── types/<Features><Portal>Responses.ts
└── locales/
    ├── en.json
    └── <lang>.json   (one per supported locale)

src/database/migrations/<timestamp>_<feature>.ts
```

## Steps After Scaffolding

### 1. Fill in the generated migration

`make:feature` already ran `make:migration`. Fill in the table columns in `src/database/migrations/<timestamp>_<feature>.ts`, then run it:

```bash
bun axon migrate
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
bun axon drop:feature <feature>
```

Removes `src/features/<feature>/` and all related locale files.

## Checklist
- [ ] Feature scaffolded via `bun axon make:feature` — no files created manually
- [ ] Generated migration filled in and run successfully
- [ ] Model columns, relations, and hooks defined
- [ ] Serializer shapes defined (`summary`, `brief`, `full`, `upserted`)
- [ ] Validator rules defined with localized messages
- [ ] Test, assertions, and response-type files generated for every selected portal
- [ ] Policy defined and wired into controller actions
- [ ] Locale keys added for every supported language
- [ ] Routes registered in the correct portal routes file
