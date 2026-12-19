---
name: add-i18n
description: Add or update translations (i18n) for a feature or globally across the project.
---


# Skill: Add / Update Translations (i18n)

The supported languages are defined in `src/config/i18nConfig.ts` (`supportedLocales`). Always check that file for the current list — do not assume a fixed set of languages.

The underlying library is **i18xs** (not i18next). Locale files are auto-discovered at request init via `preloadLocalizations: true` — no manual registration needed.

## When to Use
- Use this skill when adding or updating translation keys in any locale file.
- Use when scaffolding a new language across the entire project.
- Use when localizing enum values for API responses.

## Ace Command
```bash
# Creates locale JSON files for a NEW feature (run once during feature scaffolding)
node ace make:feature <feature>

# Creates GLOBAL locale JSON files (for shared/cross-feature strings)
# Project template or workflow required for make:localization.
# e.g.
# Project template or workflow required for make:localization.
# Output: src/locales/<lang>/<name>.json  (one file per supported locale)
```

> Feature locales (`src/features/<name>/locales/`) are created by `make:feature`, not `make:localization`.

## File Locations

### Feature-level (preferred for feature-specific strings)
```
src/features/<name>/locales/<lang>.json   (one file per locale in src/config/i18nConfig.ts)
```

### Global-level (shared strings, shared enums)
```
src/locales/<lang>/
```

Use for strings shared across multiple features (e.g. `common.json` for shared enum labels).

## Locale Detection

The current locale is resolved per-request from the `Accept-Language` HTTP header (first value before the comma). Falls back to `en` if the header is absent or the locale is unsupported.

## Naming Conventions

| What                    | Convention                              | Example                          |
| ----------------------- | --------------------------------------- | -------------------------------- |
| Top-level namespace key | PascalCase, matches feature dir name    | `"Transactions"`                 |
| All keys                | PascalCase separated by underscores     | `"Example_Not_Found_Message"`    |
| Validation group key    | `"Validations"` (plural, nested)        | `"Validations"`                  |
| Validation key suffix   | `Field_Condition_Error` — condition can be multi-word | `"Name_Required_Error"`, `"Name_Min_Length_Error"`, `"Color_Regex_Error"` |
| Enum label group key    | Short PascalCase — no entity prefix unless ambiguous | `"Type"`, `"Status"`, `"Rewards_Type"` |
| Interpolation variables | `{variable}` — English identifiers only | `{min}`, `{max}`, `{length}`     |

## Example

```json
// src/features/transactions/locales/en.json
{
  "Transactions": {
    "Transaction_Not_Found_Message": "Transaction not found.",
    "Transaction_Deleted_Successfully_Message": "Transaction deleted successfully.",
    "Type": {
      "income": "Income",
      "expense": "Expense"
    },
    "Status": {
      "pending": "Pending",
      "cleared": "Cleared",
      "failed": "Failed"
    },
    "Validations": {
      "Amount_Required_Error": "Amount is required.",
      "Amount_Min_Length_Error": "Amount must be at least {min} characters long.",
      "Amount_Max_Length_Error": "Amount must be less than {max} characters long.",
      "Amount_Positive_Error": "Amount must be greater than 0.",
      "Title_Regex_Error": "Title contains invalid characters."
    }
  }
}
```

## Using Translations in Code

### In controllers / validators
```ts
// Feature message
i18n.t('Transactions.Transaction_Not_Found_Message')

// Validation key — nested under the feature namespace
i18n.t('Transactions.Validations.Amount_Required_Error')
i18n.t('Transactions.Validations.Amount_Min_Length_Error', { min: 1 })

// Global validation keys (generic Zod constraints — from src/locales/)
this.context.i18n.t('validation.string.min', { min: 1 })
this.context.i18n.t('validation.string.max', { max: 255 })
this.context.i18n.t('validation.string.length', { length: 7 })
this.context.i18n.t('validation.string.regex')
this.context.i18n.t('validation.number.min', { min: 0 })
this.context.i18n.t('validation.number.max', { max: 100 })
```

### Localizing enum values (serializers only)
```ts
// Returns: { id: 'income', title: 'Income' }
this.context.i18n.localizeValue('Transactions.Type', item.type)
```

Return type is `LocalizedEnum` (`{ id: string, title: string }`), defined in `src/core/serializer/types/LocalizedEnum.ts`.

The enum value is matched **case-insensitively** — enum value `'income'` matches key `'income'` or `'Income'`.

### Global shared enum example
```json
// src/locales/en/common.json
{
  "Enums": {
    "Order_By": {
      "asc": "Ascending",
      "desc": "Descending"
    }
  }
}
```
Usage: `i18n.localizeValue('Enums.Order_By', value)`

## Adding a New Language

1. **Register the locale** in `src/config/i18nConfig.ts`:
   ```ts
   supportedLocales: ['en', 'ar', 'fr']  // add new code here
   ```
2. **Add global locale files** — mirror every file in `src/locales/en/` under `src/locales/<lang>/`.
3. **Add feature locale files** — for every feature with a `locales/` directory, create `<lang>.json` alongside the existing ones.
4. **Translate all values** — do not copy English strings into non-English files.
5. **Run a heuristic scan** for accidental English leftovers.

> No code changes are needed beyond the config and locale files — i18xs discovers files automatically.

## AI-Assisted Translation Workflow

Use when an AI agent handles translation. Use this prompt template:

```md
Add locale `<lang>` to this project.

Rules:
1) Keep JSON keys and nesting identical to `en` files.
2) Translate all user-facing values to `<target language>`.
3) Keep placeholders unchanged (`{min}`, `{max}`, `{verificationCode}`).
   - Placeholder identifiers must stay English (e.g. keep `{number}` as-is in every locale).
4) Keep brand/product names unchanged.
5) Return a coverage report with files scanned, files translated, and intentionally untranslated values with reasons.
```

### Validation commands
```bash
# Count locale files for the target language
find src/locales/<lang> src/features -path "*/locales/<lang>.json" -type f | wc -l

# Detect likely English leftovers (heuristic)
rg -n "\".*\b(the|and|or|is|are|not|required|successfully|invalid|please)\b.*\"" \
  src/locales/<lang> src/features/**/locales/<lang>.json
```

## Checklist

- [ ] `bun run lint` passes
- [ ] `bun run check` passes
- [ ] `bun run typecheck` passes
- [ ] Key added to a locale file for every language in `src/config/i18nConfig.ts` → `supportedLocales`
- [ ] New locale values are translated (not copied English placeholders)
- [ ] Feature namespace (top-level JSON key) matches the feature directory name in PascalCase
- [ ] All keys are PascalCase separated by underscores (e.g. `Hello_World`, `Example_Type`)
- [ ] Validation messages are nested under `"Validations"` (plural) inside the feature namespace
- [ ] Validation key suffix is short: `Field_Condition_Error` (e.g. `Name_Min_Error`)
- [ ] Enum localization uses `i18n.localizeValue(...)` in serializers only (not controllers or validators)
- [ ] Interpolation placeholders use `{variable}` format
- [ ] Placeholder identifiers are preserved in English across all locale files
- [ ] AI translation used strict prompt + produced coverage report (if AI-assisted)
- [ ] Post-translation heuristic scan completed for accidental English leftovers
- [ ] the TypeScript check passes
- [ ] the configured lint check passes
