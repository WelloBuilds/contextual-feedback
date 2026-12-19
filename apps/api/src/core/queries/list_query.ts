import z from 'zod'
import { systemDefaults } from '../config/system_defaults.js'

/** Build shared list parameters using the feature's allowed sort columns. */
export function listQuery<const T extends readonly [string, ...string[]]>(sortable: T) {
  return z.object({
    sortBy: z.union([z.enum(sortable), z.literal(systemDefaults.sortBy)]).default(systemDefaults.sortBy),
    orderBy: z.enum(['asc', 'desc']).default(systemDefaults.orderBy),
    page: z.coerce.number().int().positive().default(systemDefaults.page),
    perPage: z.coerce.number().int().positive().max(systemDefaults.maxPerPage).default(systemDefaults.perPage),
    search: z.string().trim().optional(),
  })
}
