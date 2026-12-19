---
name: add-middleware
description: Add guard logic that runs before a group of routes (auth checks, permission checks, etc.).
---

# Skill: Add a Middleware

## When to Use
- Use when adding guard logic that runs before a group of routes.
- Use for authentication checks, permission checks, or any pre-route validation.

## Axon Command
```bash
bun axon make:middleware <feature> <name> [-p <portal>]
# e.g.
bun axon make:middleware authentication AuthenticationMiddleware
bun axon make:middleware authentication AuthenticationMiddleware -p admin
```

> `-p` is short for `--portal` (defaults to `dashboard`).

## File Location

```
src/features/<name>/middlewares/<portal>/<Name>Middleware.ts
# e.g.
# src/features/authentication/middlewares/dashboard/AuthenticationMiddleware.ts
# src/features/authentication/middlewares/admin/AuthenticationMiddleware.ts
```

## Example

Middlewares are plain classes with `static async` methods that receive an `HTTPContext`. They throw an error to abort the request, or return nothing to allow it through.

```ts
import UnauthorizedError from '@/core/errors/classes/UnauthorizedError'
import type { HTTPContext } from '@/core/http/types/HTTPContext'

export default class AuthenticationMiddleware {
	static async checkAuth({ authUser, i18n }: HTTPContext) {
		const user = await authUser.getEntity()

		if (!user) {
			throw new UnauthorizedError({
				message: i18n.t('Authentication.Unauthorized_Message'),
			})
		}

		if (!user.isActive) {
			throw new UnauthorizedError({
				message: i18n.t('Authentication.User_Deactivated_Message'),
			})
		}
	}
}
```

## Applying a Middleware as a Route Guard

Middlewares are applied in the portal routes file (`dashboardRoutes.ts`, `adminRoutes.ts`, etc.) using Elysia's `.guard()`. Wrap any routes that require the middleware inside the guard callback:

```ts
import AuthenticationMiddleware from '@/features/authentication/middlewares/dashboard/AuthenticationMiddleware'

export const dashboardRoutes = new Elysia()
	// Public routes (no guard)
	.use(authenticationRoutes)
	.use(settingsRoutes)

	// Auth-protected routes
	.guard(
		{
			beforeHandle: async (context) => {
				await AuthenticationMiddleware.checkAuth(context as unknown as HTTPContext)
			},
		},
		(router) =>
			router
				.use(accountsRoutes)
				.use(transactionsRoutes)
	)
```

The `beforeHandle` callback runs before every route inside the `.guard()` block. If it throws, the request is aborted with that error's status code.

## Checklist

- [ ] `bun run lint` passes
- [ ] `bun run check` passes
- [ ] `bun run typecheck` passes
- [ ] Middleware file in `src/features/<name>/middlewares/<portal>/`
- [ ] Middleware class has a `static async` method receiving `HTTPContext`
- [ ] Throws an appropriate error class (`UnauthorizedError`, `ForbiddenError`, etc.) on failure
- [ ] Returns `void` on success — Elysia proceeds to the route handler
- [ ] Applied via `.guard({ beforeHandle: ... })` in the portal routes file
- [ ] Error messages are localized via `i18n.t(...)`
- [ ] `bun check` passes
- [ ] `bun lint` passes
