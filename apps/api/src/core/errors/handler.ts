import { errors } from '@adonisjs/core'
import { ExceptionHandler, HttpContext } from '@adonisjs/core/http'

export default class HttpExceptionHandler extends ExceptionHandler {
	async handle(error: unknown, ctx: HttpContext) {
		if (error instanceof errors.E_ROUTE_NOT_FOUND) {
			return ctx.response.status(404).json({ message: 'Route not found' })
		}

		return super.handle(error, ctx)
	}
}
