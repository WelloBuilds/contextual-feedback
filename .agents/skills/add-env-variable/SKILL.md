---
name: add-env-variable
description: Add environment variables safely using Axon so schema and env files stay synchronized.
---

# Skill: Add an Environment Variable

## When to Use
- Use this skill when introducing, renaming, or removing environment variables.
- Use for app, integration, or infrastructure configuration changes.

## Axon Command
```bash
bun axon make:env
```

## Files Typically Updated

```txt
.env
.env.example
src/core/env/envSchema.ts
```

## Rules
- Use Axon interactive flow so env files and schema stay in sync.
- Provide sensible defaults only where safe.
- Keep secrets out of committed example values.
- Validate downstream config usage after schema changes.

## Checklist
- [ ] Env variable added/updated with `bun axon make:env`
- [ ] `.env.example` reflects required keys
- [ ] `envSchema.ts` validates expected type/shape
- [ ] `bun check` passes
- [ ] `bun lint` passes
