---
name: ace-cli
description: Complete reference for all AdonisJS Ace commands — generators, migrations, database, build, and app commands.
---


# Skill: AdonisJS Ace

Run Ace from `apps/api` with `node ace`. Use `node ace list` to see registered commands and `node ace <command> --help` for options.

## When to Use
- Use this skill as a reference when you need to know the correct Ace command for any task.
- Use when scaffolding features, generating individual files, running migrations, or managing the database.

## Individual Generators

Run from `apps/api`. The feature-file command uses the feature name to choose the output path. Preview with `--dry-run`. Select multiple files with `node ace make:feature events --only=controller,route` or generate all templates with `--all`.

| Artifact | Command | Output |
| --- | --- | --- |
| Feature | `node ace make:feature <feature>` | Route, controller, service and validator |
| Controller | `node ace make:controller <feature>` | `src/features/<feature>/controllers/` |
| Model | `node ace make:model <feature>` | `src/models/<feature>.model.ts` |
| Validator | `node ace make:validator <feature>` | `src/features/<feature>/validators/` |
| Serializer | `node ace make:serializer <feature>` | `src/features/<feature>/serializers/` |
| Service | `node ace make:service <feature>` | `src/features/<feature>/services/` |
| Seeder | `node ace make:seeder <feature>` | `scripts/seed<Feature>.ts` |
| Router | `node ace make:route <feature>` | `src/features/<feature>/routes/` |
| Enum | `node ace make:enum <feature>` | `src/features/<feature>/enums/` |
| Type | `node ace make:type <feature>` | `src/features/<feature>/types/` |

Feature templates do not register routes or generate migrations. Set UUID columns, references and soft deletion in the Drizzle schema when needed. Portal-specific scaffolds, factories, locale files, assertions and test templates can be added as project generators when their supporting components are available. Use `node ace list` to discover built-in generators and their `--help` options.

## Migration Commands

| Command | Description |
| --- | --- |
| `node ace make:migration <name>` | Generate named SQL and metadata from Drizzle tables |
| `bun run db:migrate` | Apply pending migrations |

Review generated SQL before applying it. Rollback, reset, status and version workflows require a separate operational procedure.

## Database Commands

| Current command | Purpose |
| --- | --- |
| `bun run db:studio` | Open Drizzle Studio |
| `bun run db:seed-templates` | Run the existing feedback template seed |
| `bun run db:push` | Apply schema changes directly to the selected database |
| `bun run db:drop` | Drop a generated migration through Drizzle Kit |

Drizzle does not provide a general seed dispatcher or a migration rollback command. Add explicit seed scripts for additional datasets. Database reset, database drop, backup and restore require separate database operations and an identified target. Review the target and backup before destructive operations.

If Lucid is adopted, its commands include `db:seed`, `migration:status`, `migration:rollback`, `migration:reset`, `migration:refresh` and `migration:fresh`. Confirm availability with `node ace list` after installation. Lucid is currently absent.

## Build Commands

~~~bash
node ace build
~~~

Inspect `node ace build --help` for build options. The production build is written under `build/`.

## App Commands

~~~bash
bun run dev:adonis
~~~

A full development reset and demo organization seeding require dedicated workflows. The demo example below describes a possible seed dataset, including brands, categories, products, options, SKUs, customers, addresses and staff.

## Common Workflows

```bash
# Add a new feature from scratch (also generates a migration)
node ace make:feature notes
node ace make:feature notes
bun run db:migrate

# Reset dev environment (wipe → migrate → seed all)
# Project template or workflow required for reset.

# Add a single file to an existing feature
node ace make:service accounts
node ace make:enum accounts
node ace make:validator accounts
node ace make:validator accounts

# Check pending migrations before deploying
# Project template or workflow required for migrate:status.
```

## Checklist

- [ ] `bun run lint` passes
- [ ] `bun run check` passes
- [ ] `bun run typecheck` passes
