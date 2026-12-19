---
name: add-i18n
description: Add or update English and Arabic translations using AdonisJS i18n.
---

# Skill: Add / Update Translations (i18n)

Use the AdonisJS i18n manager with shared and feature-specific catalogs.

## When to Use

- Use when adding or updating user-facing messages.
- Use when adding validation messages for a feature.
- Use when preparing labels for localized enum values.

## File Locations

```text
apps/api/
├── locales/
│   ├── en.json                  # Shared English 
│   └── ar.json                  # Shared Arabic 
├── src/features/<feature>/locales/
│   ├── en.json                  # Feature English 
│   └── ar.json                  # Feature Arabic 
├── config/i18n.ts
└── src/core/i18n/
```

English and Arabic are the supported languages. Root catalogs contain words and messages shared across features, such as “at”, “in”, “sort”, and “filter”. Keep feature-specific messages in that feature's own catalogs.

Run `node ace make:locales <feature>` from `apps/api` to create the feature's two catalogs. Use `--dry-run` to preview the paths. `node ace make:feature <feature> --only=locales` also generates them.

## Catalog Rules

- Add every key to both `en.json` and `ar.json` with identical nesting.
- Translate values into Arabic and English while preserving product names.
- Keep interpolation placeholders identical, including their spelling.
- Use a feature namespace matching the feature name. Nest objects as needed, including `Validations` for validation messages and `Statuses` for status labels. Further nesting is supported.
- Keep validation keys descriptive, such as `Name_Min_Error`.
- Run `bun run lint` to check matching keys in each English and Arabic catalog pair.

## Example

The following files belong to the accounts feature.

`src/features/accounts/locales/en.json`

```json
{
  "Accounts": {
    "Account_Not_Found_Message": "Account not found.",
    "Validations": {
      "Name_Min_Error": "Name must contain at least {min} characters."
    }
  }
}
```

`src/features/accounts/locales/ar.json`

```json
{
  "Accounts": {
    "Account_Not_Found_Message": "الحساب غير موجود.",
    "Validations": {
      "Name_Min_Error": "يجب أن يحتوي الاسم على {min} أحرف على الأقل."
    }
  }
}
```

Nested status labels can follow the same structure in both files.

```json
{
  "Accounts": {
    "Statuses": {
      "active": "Active",
      "inactive": "Inactive"
    }
  }
}
```

Use a dotted key such as `Accounts.Statuses.active` to resolve a nested value.

## Using Translations in Code

Resolve the request locale where translated content is needed.

```ts
import { requestI18n } from '../core/i18n/request_i18n.js'

const i18n = requestI18n(request)
i18n.t('Accounts.Account_Not_Found_Message')
i18n.t('Accounts.Validations.Name_Min_Error', { min: 2 })
```

`requestI18n` uses the request's accepted languages and falls back to English. For work without a request, use the AdonisJS i18n manager's `locale()` method.

### Validation

Pass the request's i18n instance to `parseInput` for shared Zod validation messages.

```ts
const input = parseInput(AccountsValidator.create(), request.body(), i18n)
```

Generic messages live under `validation` in both catalogs. Add feature-specific keys under the feature's `Validations` group when a generic message is insufficient.

### Enum labels

Keep enum labels in both catalogs under the feature or shared namespace. Localized enum response helpers can be introduced when the response contract needs them.

## Translation Workflow

1. Choose the shared catalogs or the feature catalogs and find the relevant namespace in `en.json`.
2. Add or update the corresponding keys in both catalogs.
3. Translate the values and preserve all placeholders.
4. Check the wording and key parity with `bun run lint`.

### AI-Assisted Translation

Translate the requested values into English and Arabic. Preserve keys, nesting, placeholders, and product names. Review any intentionally untranslated values.

## Checklist

- [ ] Both `en.json` and `ar.json` contain the same keys and nesting.
- [ ] Arabic and English values are translated appropriately.
- [ ] Interpolation placeholders match across languages.
- [ ] Feature and validation messages use the appropriate namespace.
- [ ] `bun run lint` passes.
- [ ] `bun run check` passes.
- [ ] `bun run typecheck` passes.
