import { defineConfig } from '@adonisjs/cors'

export default defineConfig({
	enabled: true,
	origin: ['http://localhost:3000'],
	methods: ['GET', 'HEAD', 'POST'],
	headers: true,
	exposeHeaders: [],
	credentials: false,
	maxAge: 0,
})
