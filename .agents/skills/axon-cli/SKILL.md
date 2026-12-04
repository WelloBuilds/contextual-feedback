---
name: axon-cli
description: Complete reference for all Axon CLI commands — generators, migrations, database, build, and app commands.
---

# Skill: Axon CLI

Axon is the project's built-in CLI tool (entry point: `axon.ts`). Run all commands with:

```bash
bun axon <command>
```

## When to Use
- Use this skill as a reference when you need to know the correct Axon CLI command for any task.
- Use when scaffolding features, generating individual files, running migrations, or managing the database.

## Individual Generators

| Generator      | Command                                                                    | Output                                                     |
| -------------- | -------------------------------------------------------------------------- | ---------------------------------------------------------- |
| Feature        | `make:feature <feature> [-p] [-f] [-u] [-s]`                             | Feature files + a create-table migration                   |
| Drop feature   | `drop:feature <feature>`                                                   | Removes feature folder + unregisters routes/permissions |
| Controller     | `make:controller <feature> <name> [-p <portal>] [--sd]`                   | `controllers/<portal>/<Name>sController.ts`                |
| Model          | `make:model <feature> <name> [--uuid] [--sd]`                             | `models/<Name>.ts`                                         |
| Validator      | `make:validator <feature> <name> [-p <portal>]`                           | `validators/<portal>/<Name>sValidator.ts`                  |
| Serializer     | `make:serializer <feature> <name> [-p <portal>]`                          | `serializers/<portal>/<Name>sSerializer.ts`                |
| Service        | `make:service <feature> <name>`                                            | `services/<Name>Service.ts`                                |
| Seeder         | `make:seeder <feature> <name>`                                             | `seeders/<Name>Seeder.ts`                                  |
| Factory        | `make:factory <feature> <name>`                                            | `factories/<Name>Factory.ts`                               |
| Portal         | `make:portal <feature> <portal>`                                           | All portal-specific files interactively                    |
| Permission     | `make:permission <feature>`                                                | `constants/<feature>Permissions.ts` + keys enum + seeder/group wiring |
| Router         | `make:router <feature> <name> [-p <portal>]`                              | `routes/<portal>/<name>Routes.ts` + auto-registers in top-level routes |
| Enum           | `make:enum <feature> <name>`                                               | `enums/<Name>.ts`                                          |
| Type           | `make:type <feature> <name>`                                               | `types/<Name>.ts`                                          |
| Policy         | `make:policy <feature> <name> [--feature] [-p <portal>]`                  | `policies/<portal>/<Name>Policy.ts`                        |
| Middleware     | `make:middleware <feature> <name> [-p <portal>]`                          | `middlewares/<portal>/<Name>Middleware.ts`                  |
| Localization   | `make:localization <name>`                                                 | `src/locales/<lang>/<name>.json` (one per locale)          |
| Env variable   | `make:env`                                                                 | Interactive — updates `.env`, `.env.example`, `envSchema.ts` |
| Migration      | `make:migration <name> [--table <table>]`                                  | `src/database/migrations/<timestamp>_<name>.ts`            |
| Test           | `make:test <feature> <name> [-p <portal>]`                                 | `tests/<portal>/<Name>s.test.ts`, `assertions/<portal>/<Name>Assertions.ts`, `types/<Name>s<Portal>Responses.ts` |

> **Option aliases:** `-p` is short for `--portal`; `--sd` is short for `--soft-delete`.
> `--portal` defaults to `dashboard` when omitted for all commands that support it (`make:controller`, `make:router`, `make:validator`, `make:serializer`, `make:policy`, `make:middleware`).
> For `make:feature`, `-p`/`--all-portals` selects dashboard and admin, while `-f`/`--all-files` selects every feature artifact. `-u`/`--uuid` selects UUID primary keys on the **model** (`make:model --uuid`), and `-s`/`--soft` enables soft deletes. Any unanswered choices remain interactive. `make:feature` always runs `make:migration <feature>` after the selected files.
> `make:validator` has no `--uuid` flag — generated validators use `BaseValidator.showId()`, which reads `model.useUUID`.

## Migration Commands

| Command                     | Description                                   |
| --------------------------- | --------------------------------------------- |
| `bun axon migrate`          | Run all pending migrations                    |
| `bun axon migrate:fresh`    | Wipe DB + re-run all migrations               |
| `bun axon migrate:refresh`  | Rollback all + re-run all                     |
| `bun axon migrate:reset`    | Rollback all migrations                       |
| `bun axon migrate:rollback` | Rollback last batch only                      |
| `bun axon migrate:status`   | Print a table of completed/pending migrations |
| `bun axon migrate:version`  | Show current migration version                |

## Database Commands

| Command                          | Description                                          |
| -------------------------------- | ---------------------------------------------------- |
| `bun axon db:seed`               | Interactive seeder picker                            |
| `bun axon db:seed --all`         | Run all seeders                                      |
| `bun axon db:create`             | Create the database                                  |
| `bun axon db:drop`               | Drop the database                                    |
| `bun axon db:wipe`               | Drop all tables (`DROP SCHEMA public CASCADE`)       |
| `bun axon db:reset`              | Drop + recreate the database (no migrations)         |
| `bun axon db:backup`             | Dump DB to `src/database/backups/backup_<date>.sql`  |
| `bun axon db:backup -f <path>`   | Dump to a specific file                              |
| `bun axon db:restore`            | Restore from most recent backup                      |
| `bun axon db:restore -f <path>`  | Restore from a specific file                         |
| `bun axon db:size`               | Show database and tables size                        |

## Build Commands

| Command                 | Description                                         |
| ----------------------- | --------------------------------------------------- |
| `bun axon build`        | Clean + build for production → `./build/server.js`  |
| `bun axon build:clean`  | Delete `./build/` directory                         |
| `bun axon build:start`  | Build + start the production server                 |

## App Commands

| Command           | Description                                |
| ----------------- | ------------------------------------------ |
| `bun axon reset`  | Full dev reset: wipe + migrate + seed all  |
| `bun axon start`  | Start dev server with `--watch`            |
| `bun axon demo` | Alias for `demo:org`; asks for confirmation in production |
| `bun axon demo:org` | Generate the Acme demo org with full catalog (brands, category tree, products/options/SKUs, customers+addresses, staff) |

### Demo org

Requires global seed data first (`bun axon db:seed --all` or `bun axon reset`):

```bash
bun axon demo:org
bun axon demo:org --slug acme-2 --products 60
```

With `NODE_ENV=production`, both `demo` and `demo:org` require a `y/n`
confirmation before generating data. The default answer is `n`.

Default logins (password `Password@@1020`):

| Email | Role |
|---|---|
| `owner@acme.test` | Super Admin (owner) |
| `staff@acme.test` | Super Admin |
| `catalog@acme.test` | Catalog Manager |
| `orders@acme.test` | Orders Manager |
| `support@acme.test` | Support |

Storefront header: `x-store-subdomain: acme`.

Store setup includes **en + ar** languages, **EGP (main) + USD** currencies (1 USD = 50 EGP), **flat + weight** Egypt shipping rates, a **14% VAT** tax, discounts across all types (`order_amount`, `products_amount`, `free_shipping`), cancel-order reasons (public/private + active/inactive), and **4 roles** with distinct permission sets.

## Common Workflows

```bash
# Add a new feature from scratch (also generates a migration)
bun axon make:feature notes
bun axon make:feature notes -p -f -u -s
bun axon migrate

# Reset dev environment (wipe → migrate → seed all)
bun axon reset

# Add a single file to an existing feature
bun axon make:service accounts AccountsService
bun axon make:enum accounts NoteStatus
bun axon make:validator accounts NoteFilters
bun axon make:validator accounts NoteFilters -p admin

# Check pending migrations before deploying
bun axon migrate:status
```
