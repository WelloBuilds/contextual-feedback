import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

export const supportedLocales = ['en', 'ar'] as const

function flattenCatalog(value: unknown, prefix = ''): Record<string, string> {
	if (!value || typeof value !== 'object' || Array.isArray(value)) {
		throw new Error(`Invalid locale object at ${prefix || 'root'}`)
	}
	const result: Record<string, string> = {}
	for (const [key, entry] of Object.entries(value)) {
		const path = prefix ? `${prefix}.${key}` : key
		if (key.includes('.')) throw new Error(`Locale keys cannot contain dots: ${path}`)
		if (typeof entry === 'string') result[path] = entry
		else Object.assign(result, flattenCatalog(entry, path))
	}
	return result
}

export async function loadLocaleCatalogs(directory: string) {
	const catalogs: Record<string, Record<string, string>> = {}
	for (const locale of supportedLocales) {
		const file = join(directory, `${locale}.json`)
		catalogs[locale] = flattenCatalog(JSON.parse(await readFile(file, 'utf8')))
	}
	return catalogs
}

export function localeKeyDifferences(catalogs: Record<string, Record<string, string>>) {
	const reference = Object.keys(catalogs.en)
	return supportedLocales.flatMap((locale) => {
		const keys = Object.keys(catalogs[locale])
		return [
			...reference.filter((key) => !keys.includes(key)).map((key) => `${locale}.json is missing ${key}`),
			...keys.filter((key) => !reference.includes(key)).map((key) => `en.json is missing ${key}`),
		]
	})
}
