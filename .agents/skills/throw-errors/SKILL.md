---
name: throw-errors
description: Throw the project HTTP error classes for expected failures.
---

# Throw Custom Errors

## Golden Rule

Throw an error from `src/core/errors/http_errors.ts` for an expected failure. Controllers return successful responses through Adonis `response` methods. Let unexpected errors reach the exception handler.

| Class | Status | Use |
| --- | --- | --- |
| `BadRequestError` | 400 | Invalid operation or request |
| `NotFoundError` | 404 | Resource not found |
| `ConflictError` | 409 | Conflicting resource state |
| `ValidationError` | 422 | Invalid input |
| `NotImplementedError` | 501 | Unfinished scaffold |

## Example

~~~ts
import { NotFoundError } from '../../../core/errors/http_errors.js'

if (!event) throw new NotFoundError('Event not found')
~~~

## Validation

Use `parseInput(schema, input)` from `src/core/validation/parse_input.ts` for Zod schemas. It throws `ValidationError` when parsing fails. Preserve existing response contracts when migrating an endpoint.

Add a shared error class only when a repeated failure needs its own status or code. Adonis supplies `createError` in `@adonisjs/core/exceptions`.

## Checklist

- [ ] `bun run lint` passes
- [ ] `bun run check` passes
- [ ] `bun run typecheck` passes
