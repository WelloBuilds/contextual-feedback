---
name: throw-errors
description: Always throw exception classes for HTTP errors — never use response.* error helpers.
---

# Skill: Throw Custom Errors

## When to Use
- Use this skill whenever you need to return an HTTP error response — in a controller, service, model hook, middleware, validator, job, or any other function.
- Use as a reference for which error class maps to which HTTP status.

## Golden Rule

> **Always `throw new XxxError(...)` for errors. Use `response.*` only for success responses (2xx).**

| Situation                        | Use                                |
| -------------------------------- | ---------------------------------- |
| Any error in any function        | `throw new BadRequestError(...)`   |
| Validator rule failure           | `throw new ValidationError(...)`   |
| Success response (controllers)   | `return response.ok(...)` / `response.created(...)` / `response.message(...)` |

```ts
// ❌ Wrong — never use response helpers for errors
return response.badRequest({ message: '...' })
return response.notFound({ message: '...' })
return response.unauthorized({ message: '...' })

// ✅ Correct — always throw the exception class
throw new BadRequestError({ message: i18n.t('...') })
throw new NotFoundError({ message: i18n.t('...') })
throw new UnauthorizedError({ message: i18n.t('...') })
```

## Available Error Classes

Import from `@/core/errors/classes/`:

| Class                   | HTTP Status | When to Use                                   |
| ----------------------- | ----------- | --------------------------------------------- |
| `BadRequestError`       | 400         | Invalid input, business rule violation        |
| `UnauthorizedError`     | 401         | Not authenticated                             |
| `ForbiddenError`        | 403         | Authenticated but not allowed                 |
| `NotFoundError`         | 404         | Resource not found                            |
| `ResourceNotFoundError` | 404         | Specific resource not found (model-level)     |
| `ValidationError`       | 422         | Validation failure with field-level issues    |
| `InternalServerError`   | 500         | Unexpected server error                       |

## Example

### In a controller

```ts
import NotFoundError from '@/core/errors/classes/NotFoundError'

public static async show({ response, authUser, i18n, serializer }: HTTPContext) {
	const user = await authUser.getEntity()

	if (!user) {
		throw new NotFoundError({
			message: i18n.t('Profile.User_Not_Found'),
		})
	}

	return response.ok(await serializer.serializeOne(UsersSerializer, 'full', user))
}
```

### In a service

```ts
import BadRequestError from '@/core/errors/classes/BadRequestError'

export default class ExampleService {
	static async ensureActive(userId: string, message: string): Promise<void> {
		const user = await User.findOrFail(userId)

		if (!user.isActive) {
			throw new BadRequestError({ message })
		}
	}
}
```

### Custom error on `findByOrFail`

Pass a custom error class to override the default 404:

```ts
const user = await User.findByOrFail('appleId', body.appleId, {
	message: i18n.t('Authentication.Apple_ID_Not_Exist_Message'),
	error: new BadRequestError({
		message: i18n.t('Authentication.Apple_ID_Not_Exist_Message'),
	}),
})
```

### `ValidationError` with field-level errors

```ts
import ValidationError from '@/core/errors/classes/ValidationError'

throw new ValidationError({
	message: 'Validation failed',
	errors: [{ field: 'email', message: 'Email is already taken' }],
})
```

## Checklist
- [ ] All errors use `throw new XxxError(...)` — no `response.*` error helpers anywhere
- [ ] Error messages are localized via `i18n.t(...)`
- [ ] The correct error class matches the intended HTTP status
- [ ] `response.*` is only used for success responses (2xx)
