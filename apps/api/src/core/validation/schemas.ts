import { z } from 'zod'

type TextOptions = { min?: number; max?: number }

/** Trim text and apply the bounds selected by the feature. */
export function text({ min = 1, max }: TextOptions = {}) {
	const schema = z.string().trim().min(min)
	return max === undefined ? schema : schema.max(max)
}

export const email = () => z.string().trim().toLowerCase().pipe(z.email())
export const uuid = () => z.uuid()
export const url = () => z.url()
export const dateTime = () => z.iso.datetime({ offset: true })
export const integer = () => z.number().int()
export const positiveInteger = () => z.number().int().positive()
export const boolean = () => z.boolean()

export function enumValue<const T extends readonly [string, ...string[]]>(values: T) {
	return z.enum(values)
}
