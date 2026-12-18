import { Env } from '@adonisjs/core/env'

const env = await Env.create(new URL('../', import.meta.url), {
	NODE_ENV: Env.schema.enum.optional(['development', 'production', 'test'] as const),
	HOST: Env.schema.string.optional({ format: 'host' }),
	PORT: Env.schema.number.optional(),
	APP_KEY: Env.schema.secret(),
})

process.env.NODE_ENV ??= env.get('NODE_ENV') ?? 'development'
process.env.HOST ??= env.get('HOST') ?? '127.0.0.1'
process.env.PORT ??= String(env.get('PORT') ?? 3011)

export default env
