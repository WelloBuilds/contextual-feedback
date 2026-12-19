---
name: add-type
description: Add a TypeScript type definition file to a feature.
---


# Skill: Add a Type

## When to Use
- Use this skill when a feature needs a standalone TypeScript type definition file.
- Use for input shapes, output shapes, or any reusable type that doesn't fit in an enum.

## Rule

- Always use the `type` keyword — never `interface` for data shapes.
- One type per file, file name matches the type name.
- Type name must be **singular PascalCase** (e.g. `CreateAccountInput`, not `createAccountInput` or `CreateAccountInputs`).
- Always import types with `import type`.

## Ace Command
```bash
node ace make:type <feature>
# e.g.
node ace make:type accounts
```

## File Location

```
src/features/<name>/types/<TypeName>.ts
```

## Example

```ts
// src/features/accounts/types/CreateAccountInput.ts
export type CreateAccountInput = {
	name: string
	balance: number
	currencyId: number
}
```

```ts
// src/features/settings/types/Settings.ts
export type Settings = {
	latestVersion?: string
	supportEmail?: string
	termsLink?: string
	privacyPolicyLink?: string
}
```

## Importing Types

Always use type-only imports:

```ts
import type { CreateAccountInput } from '@/features/accounts/types/CreateAccountInput'
```

## Checklist

- [ ] `bun run lint` passes
- [ ] `bun run check` passes
- [ ] `bun run typecheck` passes
- [ ] File in `src/features/<name>/types/<TypeName>.ts`
- [ ] Type name is singular PascalCase
- [ ] Uses `type` keyword — not `interface`
- [ ] One type per file, file name matches the type name
- [ ] Imported with `import type` wherever used
- [ ] the TypeScript check passes
