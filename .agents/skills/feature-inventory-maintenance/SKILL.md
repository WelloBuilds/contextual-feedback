---
name: feature-inventory-maintenance
description: Keep documented feature inventory aligned with actual folders under src/features.
---


# Skill: Feature Inventory Maintenance

## When to Use
- Use this skill when features are added, removed, or renamed.
- Use when updating project overview documentation.

## Source of Truth

```txt
src/features/
```

## Rules
- Treat `src/features/*` as source of truth for inventory.
- Update feature lists in overview docs after structural changes.
- Include short, accurate descriptions for new features.
- Flag unknown/legacy features for follow-up instead of guessing descriptions.

## Checklist

- [ ] `bun run lint` passes
- [ ] `bun run check` passes
- [ ] `bun run typecheck` passes
- [ ] Compared documented list with current `src/features` directories
- [ ] Added missing features and removed stale ones in docs
- [ ] Descriptions are concise and correct
- [ ] Related onboarding docs remain consistent
