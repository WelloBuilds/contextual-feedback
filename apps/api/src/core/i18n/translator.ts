export type Messages = Record<string, string>

/** Resolve a message from an explicit catalog with a fallback locale. */
export function createTranslator(catalogs: Record<string, Messages>, locale: string, fallback = 'en') {
  return (key: string, values: Record<string, string | number> = {}) => {
    const message = catalogs[locale]?.[key] ?? catalogs[fallback]?.[key] ?? key
    return message.replace(/\{(\w+)\}/g, (placeholder, name: string) => String(values[name] ?? placeholder))
  }
}
