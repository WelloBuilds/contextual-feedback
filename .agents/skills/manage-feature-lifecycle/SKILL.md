---
name: manage-feature-lifecycle
description: Safely create, evolve, and remove features using Ace commands and cleanup checklists.
---


# Skill: Manage Feature Lifecycle

## When to Use
- Use this skill when adding, renaming, or removing full features.
- Use Ace to create features and review the cleanup checklist when removing them.

## Ace Commands

Run from `apps/api`.

~~~bash
node ace make:feature <feature>
~~~

The command creates the route, controller, service and validator. After defining a new Drizzle table, generate its migration with `bun run db:generate`.

## Safe Removal Checklist

- [ ] Remove the feature route import from `start/routes.ts` and any other route modules.
- [ ] Check other features, services and jobs for imports before removing feature files.
- [ ] Review related seed data, locale files and dependent records.
- [ ] Preserve migration history and plan any required schema changes through Drizzle.
- [ ] Run the configured TypeScript and lint checks when applicable.

## Rules
- Prefer explicit cleanup commits over silent destructive changes.
- If production data is involved, coordinate migration strategy before feature removal.
- Keep feature list documentation up to date after create/remove operations.

## Checklist

- [ ] `bun run lint` passes
- [ ] `bun run check` passes
- [ ] `bun run typecheck` passes
