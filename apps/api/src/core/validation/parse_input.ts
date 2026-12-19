import type { ZodType } from 'zod'
import { ValidationError } from '../errors/http_errors.js'

export function parseInput<T>(schema: ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input)
  if (!result.success) throw new ValidationError(result.error.message)
  return result.data
}
