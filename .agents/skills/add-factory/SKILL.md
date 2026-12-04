---
name: add-factory
description: Add or update feature factories for deterministic and reusable test/dev data creation.
---

# Skill: Add a Factory

## When to Use
- Use this skill when creating test/dev data builders in `src/features/<feature>/factories/`.
- Use when seeders or tests need reusable data generation.

## Axon Command
```bash
bun axon make:factory <feature> <name>
# e.g.
bun axon make:factory users UserFactory
```

## File Location

```txt
src/features/<feature>/factories/<Name>Factory.ts
```

## Rules
- Extend the project's `BaseFactory` and set the model explicitly.
- Keep `definition()` realistic and minimal; override fields in tests as needed.
- Keep factories deterministic where possible for stable tests.
- Reuse factories in seeders/tests instead of duplicating object builders.

## Checklist
- [ ] Factory generated via Axon CLI
- [ ] Factory extends `BaseFactory` and sets `model`
- [ ] `definition()` returns valid shape for model creation
- [ ] Factory is used by seeder/tests where appropriate
- [ ] `bun check` passes
- [ ] `bun lint` passes
