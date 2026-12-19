---
name: add-enum
description: Brief description of what this Skill does and when to use it
---


# Skill: Add Enum
Detailed instructions for the agent.

## When to Use
- Use this skill when working on **add-enum** tasks.
- This skill is helpful for applying the project’s conventions consistently.

## Instructions
- Follow step-by-step guidance for the agent.
- Apply domain-specific conventions.
- Use best practices and patterns.
- Use the ask questions tool if you need to clarify requirements with the user.

## Ace Command
```bash
node ace make:enum <feature>
# e.g.
node ace make:enum episodeStatus
```

## Example
```ts
// src/features/episode/enums/EpisodeStatus.ts
export const EpisodeStatus = {
    Pending: 'pending',
    InProgress: 'in_progress',
    Completed: 'completed',
} as const

export type EpisodeStatus = (typeof EpisodeStatus)[keyof typeof EpisodeStatus]
```

## Naming Conventions
| What         | Convention         | Example              |
| ------------ | ------------------ | -------------------- |
| File name    | PascalCase         | `TransactionType.ts` |
| Object name  | PascalCase         | `TransactionType`    |
| Type name    | Same as object     | `TransactionType`    |
| Object keys  | PascalCase         | `InProgress`         |
| Object values| snake_case strings | `'in_progress'`      |

Fixed values that are **not** a closed set of named variants (dummy data, numeric defaults, regex maps, permission arrays) are camelCase constants — see the **Name Constants** skill. Do not name those exports PascalCase.

## Localization

If enum values are displayed to users, define translations in the feature locale file:

```json
{
  "Transactions": {
    "Type": {
      "income": "Income",
      "expense": "Expense"
    }
  }
}
```

Then use `localizeValue` in the serializer:

```ts
type: this.context.i18n.localizeValue('Transactions.Type', item.type)
// Returns: { id: 'income', title: 'Income' }
```

See the **Add / Update Translations** skill for locale key conventions.

## Checklist

- [ ] `bun run lint` passes
- [ ] `bun run check` passes
- [ ] `bun run typecheck` passes
- [ ] File in `src/features/<name>/enums/<name>`
- [ ] Uses `as const` object + companion type (not TypeScript `enum`)
- [ ] Object keys are PascalCase; values are snake_case strings
- [ ] Locale keys added if enum values are displayed to users
