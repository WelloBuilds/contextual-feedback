import app from '@adonisjs/core/services/app'
import { defineConfig, formatters } from '@adonisjs/i18n'
import { loadProjectCatalogs, supportedLocales } from '../src/core/i18n/locale_catalog.js'

export default defineConfig({
	defaultLocale: 'en',
	supportedLocales: [...supportedLocales],
	fallbackLocales: { ar: 'en' },
	formatter: formatters.icu(),
	loaders: [() => ({ load: () => loadProjectCatalogs(app.makePath('locales'), app.makePath('src/features')) })],
})
