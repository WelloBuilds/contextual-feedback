---
name: commit-message
description: Write, review, or suggest git commit messages following the project's conventional format.
---

# Skill: Commit Message Convention

## When to Use

- Before running `git commit`.
- When rewriting noisy or unclear commit messages.
- During PR review when commit history quality matters.

## Commit Format

```text
<type>: <short summary>
```

Optional extended format:

```text
<type>(<scope>): <short summary>

<body>
```

## Type Reference

| Type | Description | Example |
|------|-------------|---------|
| `feat` | Adds a new feature | `feat: add user authentication module` |
| `fix` | Fixes a bug | `fix: resolve broken login issue` |
| `chore` | Routine tasks with no behavior change | `chore: update npm dependencies` |
| `refactor` | Internal change with no external behavior change | `refactor: simplify authentication middleware` |
| `style` | Formatting or linting only, no logic change | `style: fix formatting issues in components` |
| `docs` | Documentation-only changes | `docs: update README with installation instructions` |
| `test` | Adds or updates tests | `test: add tests for user login flow` |
| `hotfix` | Urgent critical production fix | `hotfix: fix production server crash issue` |
| `revert` | Reverts a previous commit | `revert: revert commit 45b6e7d` |

## Writing Rules

- Use present tense, imperative mood (`add`, `fix`, `update` — not `added`, `fixes`).
- Keep summary short and specific (≤ 72 chars).
- Do not end summary with a period.
- Use scope only when it adds clarity (feature/module/domain).
- Ensure commit type matches the dominant change.
- Split unrelated changes into separate commits.

## Quick Selection Heuristic

1. User-facing capability added? → `feat`
2. Broken behavior corrected? → `fix`
3. No behavior change, code improved? → `refactor`
4. Formatting/linting only? → `style`
5. Documentation only? → `docs`
6. Tests only? → `test`
7. Tooling/deps/config only? → `chore`
8. Emergency production patch? → `hotfix`
9. Undoing a commit? → `revert`

## Examples

```text
feat(accounts): add account freeze endpoint
fix(auth): prevent token refresh for revoked sessions
refactor(transactions): extract balance recomputation service
docs: add setup steps for local redis
test(wallet): add integration tests for transfer rollback
```

## Checklist

- [ ] `bun run lint` passes
- [ ] `bun run check` passes
- [ ] `bun run typecheck` passes
- [ ] Type is valid and matches the dominant change
- [ ] Summary clearly states what changed
- [ ] Summary is concise, imperative, and ≤ 72 chars
- [ ] Scope is present only when it adds clarity
- [ ] Message matches staged changes
