import { readdir, readFile } from 'node:fs/promises'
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

async function readLocaleCatalogs(directory: string) {
	const catalogs: Record<string, unknown> = {}
	for (const locale of supportedLocales) {
		const file = join(directory, `${locale}.json`)
		catalogs[locale] = JSON.parse(await readFile(file, 'utf8'))
	}
	return catalogs
}

export async function loadLocaleCatalogs(directory: string) {
	const catalogs = await readLocaleCatalogs(directory)
	return Object.fromEntries(supportedLocales.map((locale) => [locale, flattenCatalog(catalogs[locale])]))
}

/** Discover feature catalog directories without requiring every feature to translate. */
export async function featureLocaleDirectories(features: string) {
	const entries = await readdir(features, { withFileTypes: true })
	const directories: string[] = []
	for (const entry of entries) {
		if (!entry.isDirectory()) continue
		const directory = join(features, entry.name, 'locales')
		try {
			await readdir(directory)
			directories.push(directory)
		} catch (error) {
			if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
		}
	}
	return directories
}

export async function loadProjectCatalogs(root: string, features: string) {
	const catalogs = await loadLocaleCatalogs(root)
	for (const directory of await featureLocaleDirectories(features)) {
		const feature = await loadLocaleCatalogs(directory)
		for (const locale of supportedLocales) {
			for (const [key, message] of Object.entries(feature[locale])) {
				if (key in catalogs[locale]) throw new Error(`Duplicate locale key ${key} in ${directory}`)
				catalogs[locale][key] = message
			}
		}
	}
	return catalogs
}

function catalogKeys(value: unknown, prefix = ''): string[] {
	if (!value || typeof value !== 'object' || Array.isArray(value)) return []
	return Object.entries(value).flatMap(([key, entry]) => {
		const path = prefix ? `${prefix}.${key}` : key
		return [path, ...catalogKeys(entry, path)]
	})
}

export async function localeKeyDifferences(directory: string) {
	const catalogs = await readLocaleCatalogs(directory)
	const reference = catalogKeys(catalogs.en)
	return supportedLocales.flatMap((locale) => {
		const keys = catalogKeys(catalogs[locale])
		return [
			...reference.filter((key) => !keys.includes(key)).map((key) => `${locale}.json is missing ${key}`),
			...keys.filter((key) => !reference.includes(key)).map((key) => `en.json is missing ${key}`),
		]
	})
}
