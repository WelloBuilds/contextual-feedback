---
name: ace-first-development
description: Always use AdonisJS Ace generators before writing any files manually.
---


# Skill: CLI First Development Workflow

## When to Use
- Use this skill for **any coding task that creates project files or scaffolds features**.
- Use before writing any boilerplate — check if Ace can generate it first.

## Core Rule

Always prefer **AdonisJS Ace generators** instead of manually creating files or directories. Only create files manually when no Ace generator exists for that artifact.


## When to Use Ace

Use Ace whenever the task involves any of these:

- New feature / module scaffolding
- New migration, model, controller, validator, serializer, or service
- New router, middleware, policy, enum, type, seeder, or factory
- New localization file
- New test, assertions, or response-type files

## Commands by Artifact

Run from `apps/api`. The feature generator creates a route, controller, service and validator. For individual files use the corresponding `make:<kind>` command.

| Artifact | Command |
| --- | --- |
| Feature | `node ace make:feature <feature>` |
| Controller | `node ace make:controller <feature>` |
| Validator | `node ace make:validator <feature>` |
| Serializer | `node ace make:serializer <feature>` |
| Service | `node ace make:service <feature>` |
| Router | `node ace make:route <feature>` |
| Model | `node ace make:model <feature>` |
| Seeder | `node ace make:seeder <feature>` |
| Enum | `node ace make:enum <feature>` |
| Type | `node ace make:type <feature>` |
| Migration | `bun run db:generate` after editing Drizzle tables |

Portal, factory, localization, assertion and test templates can be added when their supporting components are established. Create these files directly until a project generator exists. Preview feature templates with `--dry-run`. Select multiple templates with `node ace make:feature events --only=controller,route`.

## Implementation Flow

1. Identify what artifact is needed.
2. Generate it with the appropriate AdonisJS Ace command.
3. Edit the generated files to implement business logic.
4. Register routes or imports if required.
5. Run checks: `TypeScript check`, `configured lint command`.

## Checklist

- [ ] `bun run lint` passes
- [ ] `bun run check` passes
- [ ] `bun run typecheck` passes
- [ ] AdonisJS Ace used to generate all applicable files — nothing handcrafted that Ace can produce
- [ ] If Ace has no generator for a file type, the reason is documented and the file is created manually
- [ ] Generated structure followed — no custom layout deviations
- [ ] the TypeScript check passes
- [ ] the configured lint check passes
