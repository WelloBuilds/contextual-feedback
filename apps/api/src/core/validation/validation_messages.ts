import type { I18n } from '@adonisjs/i18n'
import type { z } from 'zod'

/** Create a per-parse error map so concurrent requests can use different locales. */
export function validationMessages(i18n: I18n): z.core.$ZodErrorMap {
	return (issue) => {
		switch (issue.code) {
			case 'invalid_type':
				return i18n.t('validation.invalid_type', { type: issue.expected })
			case 'invalid_format':
				return i18n.t('validation.invalid_format', { format: issue.format })
			case 'invalid_value':
				return i18n.t('validation.invalid_value')
			case 'too_small':
				if (issue.origin === 'string') return i18n.t('validation.string_min', { min: Number(issue.minimum) })
				if (issue.origin === 'number') {
					return i18n.t(issue.inclusive ? 'validation.number_min' : 'validation.number_greater', { min: Number(issue.minimum) })
				}
				return undefined
			case 'too_big':
				if (issue.origin === 'string') return i18n.t('validation.string_max', { max: Number(issue.maximum) })
				if (issue.origin === 'number') return i18n.t('validation.number_max', { max: Number(issue.maximum) })
				return undefined
			default:
				return undefined
		}
	}
}
