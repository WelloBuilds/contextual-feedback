---
name: name-constants
description: Name backend constants in camelCase — not PascalCase and not SCREAMING_SNAKE_CASE.
---


# Skill: Name Constants

## When to Use

- Use this skill when adding or renaming `export const` values under `src/features/<feature>/constants/` or `src/constants/`.
- Use whenever a new fixed value, lookup map, dummy record, or permission list would otherwise be named like a class or enum.

## Rule

Constant **identifiers** and **file names** are **camelCase**. The file name matches the primary export.

PascalCase is for enums, types, and classes — never for constants. SCREAMING_SNAKE_CASE is also wrong.

Object keys inside constant objects are camelCase (`minLength`, not `MinLength`).

There is no Axon `make:constant` generator. Create constant files by hand, except permission lists (the planned make:permission workflow).

## Naming Conventions

| What | Convention | Example |
| ---- | ---------- | ------- |
| File name | camelCase | `dummyUser.ts` |
| Export name | camelCase | `dummyUser` |
| Object keys | camelCase | `minLength` |
| Enums / types / classes | PascalCase — not this skill | `TransactionType` |

## Constants vs Enums

| Artifact | Naming | Location | Skill |
| -------- | ------ | -------- | ----- |
| Constant | camelCase (`dummyUser`) | `constants/` | this skill |
| Enum object + type | PascalCase (`TransactionType`) | `enums/` | **Add Enum** |

Use an enum when the value is a closed set of named variants (`pending` / `in_progress`). Use a constant for dummy data, numeric defaults, regex maps, permission arrays, and other fixed values that are not an enum.

## Examples

```ts
// Correct
export const dummyUser = {
	fullName: 'John Doe',
	email: 'john.doe@example.com',
}

export const defaultVolumetricDivisor = 5000

export const regexPatterns = {
	otp: /^\d{6}$/,
	color: /^#[\dA-Fa-f]{6}$/,
}

export const subdomainRules = {
	regex: /^[\da-z](?:[\da-z-]{1,61}[\da-z])?$/,
	minLength: 3,
	maxLength: 63,
}
```

```ts
// Wrong — PascalCase (looks like an enum or class)
export const DummyUser = { ... }
export const DefaultVolumetricDivisor = 5000

// Wrong — SCREAMING_SNAKE_CASE
export const DEFAULT_VOLUMETRIC_DIVISOR = 5000
export const REGEX_PATTERNS = { ... }
```

## File Location

```
src/features/<feature>/constants/<exportName>.ts
src/constants/<exportName>.ts
```

Examples:

```
src/features/users/constants/dummyUser.ts
src/features/organizations/constants/subdomainRules.ts
src/constants/regexPatterns.ts
```

## Permissions

Permission constant files are generated, not hand-written:

```bash
# Project template or workflow required for make:permission.
# e.g.
# Project template or workflow required for make:permission.
```

Axon already emits a camelCase export (`vendorsPermissions`) in `src/features/<feature>/constants/` and a PascalCase keys enum (`VendorsPermissionKeys`) in `enums/`. Do not rename the generated constant to PascalCase.

## Checklist

- [ ] `bun run lint` passes
- [ ] `bun run check` passes
- [ ] `bun run typecheck` passes
- [ ] Export name is camelCase — not PascalCase, not SCREAMING_SNAKE_CASE
- [ ] File name is camelCase and matches the primary export
- [ ] Object keys inside the constant are camelCase
- [ ] Closed named variants live in `enums/` as PascalCase (see **Add Enum**)
- [ ] Permission lists use the planned make:permission workflow, not a hand-named file
- [ ] the TypeScript check passes
- [ ] the configured lint check passes
