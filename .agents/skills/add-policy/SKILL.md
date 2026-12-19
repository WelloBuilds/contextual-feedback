---
name: add-policy
description: Add an authorization policy to restrict access to controller actions.
---

# Skill: Add an Authorization Policy

## When to Use
- Use this skill when restricting access to controller actions based on the authenticated user or admin.
- Use when a feature needs per-action access control (list, show, create, update, delete).

## Axon Command
```bash
bun axon make:policy <feature> <name> [-p <portal>] [--feature]
# e.g.
bun axon make:policy accounts AccountPolicy
bun axon make:policy accounts AccountPolicy -p admin
bun axon make:policy accounts AccountPolicy --feature   # feature-scoped policy
```

> `-p` is short for `--portal` (defaults to `dashboard`).

## File Location

```
src/features/<name>/policies/<portal>/<Name>Policy.ts
# e.g.
# src/features/accounts/policies/dashboard/AccountPolicy.ts
# src/features/accounts/policies/admin/AccountPolicy.ts
```

## How Authorization Works

The `bouncer` service (injected into every controller via `HTTPContext`) checks policy methods and throws a `403 Forbidden` if the check fails:

```ts
await bouncer.authorize(AccountPolicy, 'canList')
```

Policies are plain classes with async methods that return `boolean`. The `Bouncer` instantiates the policy with a `BouncerContext` (which includes `authUser`, `authAdmin`, and `i18n`).

## Example

```ts
import type { BouncerContext } from '@/core/bouncer/types/BouncerContext'

export default class AccountPolicy {
	constructor(protected context: BouncerContext) {}

	public async canList(): Promise<boolean> {
		return this.context.authUser.check()
	}

	public async canShow(): Promise<boolean> {
		return this.context.authUser.check()
	}

	public async canCreate(): Promise<boolean> {
		return this.context.authUser.check()
	}

	public async canUpdate(): Promise<boolean> {
		return this.context.authUser.check()
	}

	public async canDelete(): Promise<boolean> {
		return this.context.authUser.check()
	}
}
```

## BouncerContext Properties

| Property    | Type                    | Description                  |
| ----------- | ----------------------- | ---------------------------- |
| `authUser`  | `Authentication<User>`  | Authenticated user context   |
| `authAdmin` | `Authentication<Admin>` | Authenticated admin context  |
| `i18n`      | `I18N`                  | Localization helper          |
| `cache`     | `Cache`                 | Cache service                |
| `env`       | `Environment`           | Environment config           |

## Authentication Helpers

| Method / Property   | Description                                             |
| ------------------- | ------------------------------------------------------- |
| `authUser.check()`  | Returns `true` if a valid user token is present         |
| `authAdmin.check()` | Returns `true` if a valid admin token is present        |
| `authUser.id`       | `Promise<string>` — resolves the current user's ID      |
| `authUser.entity()` | `Promise<User>` — resolves the full User model instance |

## Common Policy Patterns

```ts
// Allow only authenticated users
public async canList(): Promise<boolean> {
	return this.context.authUser.check()
}

// Allow only authenticated admins
public async canList(): Promise<boolean> {
	return this.context.authAdmin.check()
}

// Allow only the owner of the resource
public async canUpdate(): Promise<boolean> {
	const userId = await this.context.authUser.id
	const item = await Example.find(this.context.params.id)
	return item?.userId === userId
}

// Allow admins or the resource owner
public async canDelete(): Promise<boolean> {
	if (this.context.authAdmin.check()) return true
	const userId = await this.context.authUser.id
	const item = await Example.find(this.context.params.id)
	return item?.userId === userId
}
```

## Using Bouncer in Controllers

When calling `PermissionsService.hasPermission`, pass the authenticated model:
`PermissionsService.hasPermission(await this.context.authUser.getEntityOrFail(), permission)`.
The service accepts a User directly. Passing only `authUser.id` would load the
same account and role again, bypassing request-scoped authentication reuse.
Authorization still reads current account/role state on every new request.

```ts
import type { HTTPContext } from '@/core/http/types/HTTPContext'
import AccountPolicy from '../../policies/dashboard/AccountPolicy'

export default class AccountsController {
	// ------------------------------------------------------------
	// MARK: Index
	// ------------------------------------------------------------
	public static async index({ response, bouncer, validator, serializer }: HTTPContext) {
		await bouncer.authorize(AccountPolicy, 'canList')
		// ...
	}

	// ------------------------------------------------------------
	// MARK: Delete
	// ------------------------------------------------------------
	public static async delete({ response, bouncer, i18n }: HTTPContext) {
		await bouncer.authorize(AccountPolicy, 'canDelete')
		// ...
	}
}
```

## Bypass Authorization

For non-sensitive read-only lookup/dropdown endpoints, authorization can be bypassed:

```ts
await bouncer.authorize(AccountPolicy, 'canList', { canBypass: true })
```

> Only use `canBypass: true` for truly public/reference data endpoints where access control is not required.

## Checklist

- [ ] `bun run lint` passes
- [ ] `bun run check` passes
- [ ] `bun run typecheck` passes
- [ ] Policy file in `src/features/<name>/policies/<portal>/`
- [ ] Each policy method returns `Promise<boolean>`
- [ ] `bouncer.authorize(Policy, 'action')` called at the top of each protected controller method
- [ ] Policy uses `authUser.check()` or `authAdmin.check()` as appropriate
- [ ] `canBypass: true` only on truly non-sensitive endpoints
- [ ] `bun check` passes
- [ ] `bun lint` passes
