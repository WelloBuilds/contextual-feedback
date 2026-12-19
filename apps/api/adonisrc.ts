import { indexEntities } from '@adonisjs/core/generators'
import { defineConfig } from '@adonisjs/core/app'

export default defineConfig({
	commands: [() => import('./scaffolding/ace_commands.js')],
	providers: [
		() => import('@adonisjs/core/providers/app_provider'),
		() => import('@adonisjs/cors/cors_provider'),
	],
	preloads: [() => import('#start/routes'), () => import('#start/kernel')],
	hooks: {
		init: [indexEntities()],
	},
})
