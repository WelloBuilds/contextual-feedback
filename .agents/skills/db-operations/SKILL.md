---
name: db-operations
description: Run database operational commands (seed, backup, restore, reset, status) with safe workflow checks.
---


# Skill: Database Operations

## When to Use
- Use this skill for non-feature DB operations: backup, restore, wipe/reset, migration status checks, and seeding flows.

## Common Commands
```bash
# Project template or workflow required for migrate:status.
# Project template or workflow required for db:seed.
# Project template or workflow required for db:seed.
# Project template or workflow required for db:backup.
# Project template or workflow required for db:restore.
# Project template or workflow required for db:size.
# Project template or workflow required for db:wipe.
# Project template or workflow required for db:reset.
```

## Safety Rules
- Confirm target environment before destructive commands (`wipe`, `reset`, `restore`).
- Prefer `migrate:status` before release/deploy tasks.
- Take a backup before risky schema or data operations.
- Record what was run and why in task/PR notes.

## Checklist

- [ ] `bun run lint` passes
- [ ] `bun run check` passes
- [ ] `bun run typecheck` passes
- [ ] Correct environment confirmed
- [ ] Backups taken when needed
- [ ] Destructive commands intentionally scoped
- [ ] Follow-up checks completed (`migrate:status`, app health, tests if needed)
