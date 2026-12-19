import app from '@adonisjs/core/services/app'
import { defineConfig, formatters } from '@adonisjs/i18n'
import { loadLocaleCatalogs, supportedLocales } from '../src/core/i18n/locale_catalog.js'

export default defineConfig({
	defaultLocale: 'en',
	supportedLocales: [...supportedLocales],
	fallbackLocales: { ar: 'en' },
	formatter: formatters.icu(),
	loaders: [() => ({ load: () => loadLocaleCatalogs(app.makePath('locales')) })],
})
