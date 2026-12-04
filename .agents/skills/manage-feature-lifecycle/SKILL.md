---
name: manage-feature-lifecycle
description: Safely create, evolve, and remove features using Axon commands and cleanup checklists.
---

# Skill: Manage Feature Lifecycle

## When to Use
- Use this skill when adding, renaming, or removing full features.
- Use when running `make:feature` and `drop:feature` with cleanup validation.

## Axon Commands
```bash
bun axon make:feature <feature>   # also generates src/database/migrations/<timestamp>_<feature>.ts
bun axon drop:feature <feature>
```

## Safe Removal Checklist
- [ ] Prefer `bun axon drop:feature <feature>` — it removes the feature folder and unregisters dashboard/admin routes plus permission seeder/group entries
- [ ] Verify no leftover imports in `src/routes/dashboardRoutes.ts` or `src/routes/adminRoutes.ts`
- [ ] Remove feature imports/usages from other features/services/jobs
- [ ] Remove or deprecate related migrations/seeders as needed
- [ ] Remove locale keys/files that are now orphaned
- [ ] Run `bun check` and `bun lint`

## Rules
- Prefer explicit cleanup commits over silent destructive changes.
- If production data is involved, coordinate migration strategy before feature removal.
- Keep feature list documentation up to date after create/remove operations.
