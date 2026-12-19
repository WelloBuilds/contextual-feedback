import { indexEntities } from '@adonisjs/core/generators'
import { defineConfig } from '@adonisjs/core/app'

export default defineConfig({
	commands: [() => import('./scaffolding/ace_commands.js')],
	providers: [
		() => import('@adonisjs/core/providers/app_provider'),
		() => import('@adonisjs/cors/cors_provider'),
		() => import('@adonisjs/i18n/i18n_provider'),
	],
	preloads: [() => import('#start/routes'), () => import('#start/kernel')],
	metaFiles: [
		{ pattern: 'locales/*.json', reloadServer: false },
		{ pattern: 'src/features/*/locales/*.json', reloadServer: false },
	],
	hooks: {
		init: [indexEntities()],
	},
})
