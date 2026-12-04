---
name: axon-first-development
description: Always use Axon CLI generators before writing any files manually.
---

# Skill: Axon-First Development Workflow

## When to Use
- Use this skill for **any coding task that creates project files or scaffolds features**.
- Use before writing any boilerplate — check if Axon can generate it first.

## Core Rule

Always prefer **Axon CLI generators** instead of manually creating files or directories. Only create files manually when no Axon generator exists for that artifact.

```bash
bun axon <command>
```

## When to Use Axon

Use Axon whenever the task involves any of these:

- New feature / module scaffolding
- New migration, model, controller, validator, serializer, or service
- New router, middleware, policy, enum, type, seeder, or factory
- New localization file
- New test, assertions, or response-type files

## Commands by Artifact

| Artifact           | Command                                                        |
| ------------------ | -------------------------------------------------------------- |
| Feature            | `bun axon make:feature <feature>` (includes a migration)       |
| Portal             | `bun axon make:portal <feature> <portal>`                      |
| Migration          | `bun axon make:migration <name>`                               |
| Model              | `bun axon make:model <feature> <name>`                         |
| Controller         | `bun axon make:controller <feature> <name> --portal=<portal>`  |
| Validator          | `bun axon make:validator <feature> <name>`                     |
| Serializer         | `bun axon make:serializer <feature> <portal>/<name>`           |
| Service            | `bun axon make:service <feature> <name>`                       |
| Router             | `bun axon make:router <feature> <name> --portal=<portal>`      |
| Seeder             | `bun axon make:seeder <feature> <name>`                        |
| Factory            | `bun axon make:factory <feature> <name>`                       |
| Policy             | `bun axon make:policy <feature> <name>`                        |
| Middleware         | `bun axon make:middleware <feature> <name>`                    |
| Enum               | `bun axon make:enum <feature> <name>`                          |
| Type               | `bun axon make:type <feature> <name>`                          |
| Localization       | `bun axon make:localization <name>`                            |
| Test               | `bun axon make:test <feature> <name> --portal=<portal>`        |

## Implementation Flow

1. Identify what artifact is needed.
2. Generate it with the appropriate Axon CLI command.
3. Edit the generated files to implement business logic.
4. Register routes or imports if required.
5. Run checks: `bun check`, `bun lint`.

## Checklist
- [ ] Axon CLI used to generate all applicable files — nothing handcrafted that Axon can produce
- [ ] If Axon has no generator for a file type, the reason is documented and the file is created manually
- [ ] Generated structure followed — no custom layout deviations
- [ ] `bun check` passes
- [ ] `bun lint` passes
