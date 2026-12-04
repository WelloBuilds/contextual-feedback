---
name: db-operations
description: Run database operational commands (seed, backup, restore, reset, status) with safe workflow checks.
---

# Skill: Database Operations

## When to Use
- Use this skill for non-feature DB operations: backup, restore, wipe/reset, migration status checks, and seeding flows.

## Common Commands
```bash
bun axon migrate:status
bun axon db:seed
bun axon db:seed --all
bun axon db:backup
bun axon db:restore
bun axon db:size
bun axon db:wipe
bun axon db:reset
```

## Safety Rules
- Confirm target environment before destructive commands (`wipe`, `reset`, `restore`).
- Prefer `migrate:status` before release/deploy tasks.
- Take a backup before risky schema or data operations.
- Record what was run and why in task/PR notes.

## Checklist
- [ ] Correct environment confirmed
- [ ] Backups taken when needed
- [ ] Destructive commands intentionally scoped
- [ ] Follow-up checks completed (`migrate:status`, app health, tests if needed)
