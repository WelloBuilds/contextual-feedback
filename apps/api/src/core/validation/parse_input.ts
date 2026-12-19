import type { ZodType } from 'zod'
import type { I18n } from '@adonisjs/i18n'
import { ValidationError } from '../errors/http_errors.js'
import { validationMessages } from './validation_messages.js'

export function parseInput<T>(schema: ZodType<T>, input: unknown, i18n?: I18n): T {
  const result = schema.safeParse(input, i18n ? { error: validationMessages(i18n) } : undefined)
  if (!result.success) throw new ValidationError(result.error.message)
  return result.data
}
