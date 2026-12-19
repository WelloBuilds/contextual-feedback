import type { HttpContext } from '@adonisjs/core/http'
import i18nManager from '@adonisjs/i18n/services/main'

export function requestI18n(request: HttpContext['request']) {
	const locale = i18nManager.getSupportedLocaleFor(request.languages())
	return i18nManager.locale(locale ?? i18nManager.defaultLocale)
}
