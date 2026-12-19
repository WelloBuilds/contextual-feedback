import { ilike, or, type AnyColumn } from 'drizzle-orm'

/** Match a search term across the supplied columns. */
export function search(term: string | undefined, ...columns: AnyColumn[]) {
  if (!term || columns.length === 0) return undefined
  return or(...columns.map((column) => ilike(column, `%${term}%`)))
}
