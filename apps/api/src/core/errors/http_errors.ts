import { createError } from '@adonisjs/core/exceptions'

export const BadRequestError = createError('Bad request', 'E_BAD_REQUEST', 400)
export const NotFoundError = createError('Resource not found', 'E_RESOURCE_NOT_FOUND', 404)
export const ConflictError = createError('Resource conflict', 'E_RESOURCE_CONFLICT', 409)
export const ValidationError = createError('Validation failed', 'E_VALIDATION_FAILED', 422)
export const NotImplementedError = createError('Not implemented', 'E_NOT_IMPLEMENTED', 501)
