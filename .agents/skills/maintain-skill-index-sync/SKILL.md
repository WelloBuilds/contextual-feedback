---
name: maintain-skill-index-sync
description: Keep AGENTS skill index synchronized with actual files in .agents/skills after skill changes.
---


# Skill: Maintain Skill Index Sync

## When to Use
- Use this skill whenever a skill is added, removed, or renamed.

## Files to Update

```txt
AGENTS.md
```

## Rules
- Keep AGENTS index synchronized in the same commit as skill changes.
- Ensure names, descriptions, and paths match existing `.agents/skills/*` folders.
- Preserve ordering and formatting for readability.
- Remove stale entries for deleted skills.

## Checklist

- [ ] `bun run lint` passes
- [ ] `bun run check` passes
- [ ] `bun run typecheck` passes
- [ ] Updated `AGENTS.md` skill index
- [ ] Verified every listed path exists in `.agents/skills/`
- [ ] No duplicate or conflicting skill names
