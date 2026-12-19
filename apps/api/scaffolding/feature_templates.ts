import { access, mkdir, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'

export const kinds = ['controller', 'route', 'service', 'validator', 'serializer', 'model', 'type', 'enum', 'seeder', 'locales'] as const
export type Kind = (typeof kinds)[number]
export const defaultKinds: Kind[] = ['controller', 'route', 'service', 'validator', 'locales']

function resourceNames(name: string) {
  const plural = name[0].toUpperCase() + name.slice(1)
  const singular = plural.endsWith('ies') ? `${plural.slice(0, -3)}y` : plural.endsWith('s') ? plural.slice(0, -1) : plural
  return { plural, singular }
}

function templates(name: string): Record<Kind, { path: string; content: string }[]> {
  const { plural, singular } = resourceNames(name)
  const base = `src/features/${name}`
  const actions = [
    ['List', plural, 'index'], ['Show', singular, 'show'], ['Create', singular, 'create'],
    ['Update', singular, 'update'], ['Delete', singular, 'delete'],
  ]
  const methods = actions.map(([verb, resource, action]) => `  // ------------------------------------------------------------\n  // MARK: ${verb} ${resource}\n  // ------------------------------------------------------------\n  async ${action}() {\n    throw new NotImplementedError()\n  }`).join('\n\n')
  const files: Record<Exclude<Kind, 'locales'>, { path: string; content: string }> = {
    controller: { path: `${base}/controllers/${plural}Controller.ts`, content: `import type { HttpContext } from '@adonisjs/core/http'\nimport { NotImplementedError } from '../../../core/errors/http_errors.js'\n\nexport default class ${plural}Controller {\n${methods.replaceAll('() {', '(_ctx: HttpContext) {')}\n}\n` },
    route: { path: `${base}/routes/${name}Route.ts`, content: `import router from '@adonisjs/core/services/router'\nimport ${plural}Controller from '../controllers/${plural}Controller.js'\n\nrouter.group(() => {\n  router.get('/', [${plural}Controller, 'index'])\n  router.get('/:id', [${plural}Controller, 'show'])\n  router.post('/', [${plural}Controller, 'create'])\n  router.patch('/:id', [${plural}Controller, 'update'])\n  router.delete('/:id', [${plural}Controller, 'delete'])\n}).prefix('/${name}')\n` },
    service: { path: `${base}/services/${plural}Service.ts`, content: `import { NotImplementedError } from '../../../core/errors/http_errors.js'\n\nexport default class ${plural}Service {\n  static async create() {\n    throw new NotImplementedError()\n  }\n\n  static async update() {\n    throw new NotImplementedError()\n  }\n\n  static async delete() {\n    throw new NotImplementedError()\n  }\n}\n` },
    validator: { path: `${base}/validators/${name}Validator.ts`, content: `import z from 'zod'\nimport { listQuery } from '../../../core/queries/list_query.js'\n\nexport default class ${plural}Validator {\n  static list() { return listQuery(['id'] as const).extend({}) }\n  static show() { return z.object({ id: z.uuid() }) }\n  static create() { return z.object({}) }\n  static update() { return z.object({}) }\n}\n` },
    serializer: { path: `${base}/serializers/${plural}Serializer.ts`, content: `import { NotImplementedError } from '../../../core/errors/http_errors.js'\n\nexport default class ${plural}Serializer {\n${['summary', 'brief', 'full', 'upserted'].map((method) => `  static ${method}(_value: unknown): unknown {\n    throw new NotImplementedError()\n  }`).join('\n\n')}\n}\n` },
    model: { path: `src/models/${name}.model.ts`, content: `import { pgTable, uuid } from 'drizzle-orm/pg-core'\n\nexport const ${name}Table = pgTable('${name}', {\n  id: uuid('id').primaryKey(),\n})\n` },
    type: { path: `${base}/types/${name}Type.ts`, content: `export type ${singular} = {\n  id: string\n}\n` },
    enum: { path: `${base}/enums/${name}Status.ts`, content: `export enum ${singular}Status {\n}\n` },
    seeder: { path: `scripts/seed${plural}.ts`, content: `import 'dotenv/config'\nimport { NotImplementedError } from '../src/core/errors/http_errors.js'\n\nexport async function seed${plural}() {\n  throw new NotImplementedError()\n}\n` },
  }
  return {
    ...Object.fromEntries(Object.entries(files).map(([kind, file]) => [kind, [file]])),
    locales: ['en', 'ar'].map((locale) => ({
      path: `${base}/locales/${locale}.json`,
      content: `${JSON.stringify({ [plural]: {} }, null, 2)}\n`,
    })),
  } as Record<Kind, { path: string; content: string }[]>
}

export async function generateFiles(root: string, name: string, selected: readonly Kind[], dryRun: boolean) {
  if (!/^[a-z][a-zA-Z0-9]*$/.test(name)) throw new Error('Use a lower camel case feature name')
  const available = templates(name)
  const files = [...new Set(selected)].flatMap((kind) => {
    if (!kinds.includes(kind)) throw new Error(`Unknown kind: ${kind}. Choose ${kinds.join(', ')}`)
    return available[kind]
  })
  for (const file of files) {
    try {
      await access(join(root, file.path))
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') continue
      throw error
    }
    throw new Error(`File already exists: ${file.path}`)
  }
  if (!dryRun) {
    for (const file of files) {
      const path = join(root, file.path)
      await mkdir(dirname(path), { recursive: true })
      await writeFile(path, file.content, { flag: 'wx' })
    }
  }
  return files.map((file) => file.path)
}
