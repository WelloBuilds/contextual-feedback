---
name: add-model
description: Add or update feature models using Axon generators and project ORM conventions.
---

# Skill: Add a Model

## When to Use
- Use this skill when creating or editing a model in `src/features/<feature>/models/`.
- Use when adding relations, query scopes, computed attributes, or soft-delete/UUID behavior.

## Axon Command
```bash
bun axon make:model <feature> <name> [--uuid] [--soft-delete]
# e.g.
bun axon make:model transactions Transaction --uuid --soft-delete
```

## File Location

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
- [ ] Model generated via Axon CLI
- [ ] Fields and relation names align with migration schema
- [ ] `MARK` sections added and readable
- [ ] `bun check` passes
- [ ] `bun lint` passes
