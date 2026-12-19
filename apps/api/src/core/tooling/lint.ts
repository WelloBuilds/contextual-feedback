import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import ts from 'typescript'
import { featureLocaleDirectories, loadProjectCatalogs, localeKeyDifferences } from '../i18n/locale_catalog.js'

// Keep these rules small and independent of formatting preferences.
async function filesIn(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true })
  const files: string[] = []
  for (const entry of entries) {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) files.push(...await filesIn(path))
    else if (entry.isFile() && path.endsWith('.ts')) files.push(path)
  }
  return files
}

let errors = 0
try {
	const root = join(process.cwd(), 'locales')
	const features = join(process.cwd(), 'src/features')
	for (const directory of [root, ...await featureLocaleDirectories(features)]) {
		const differences = await localeKeyDifferences(directory)
		for (const difference of differences) console.error(`${directory}: ${difference}`)
		errors += differences.length
	}
	await loadProjectCatalogs(root, features)
} catch (error) {
  console.error('Invalid locale catalogs:', error)
  errors++
}
for (const directory of ['src', 'start', 'config', 'commands', 'scaffolding', 'scripts']) {
  for (const file of await filesIn(directory)) {
    const source = ts.createSourceFile(file, await readFile(file, 'utf8'), ts.ScriptTarget.Latest, true)
    function visit(node: ts.Node) {
      const rule = ts.isDebuggerStatement(node) ? 'no debugger statements'
        : ts.isVariableDeclarationList(node) && !(node.flags & (ts.NodeFlags.Let | ts.NodeFlags.Const)) ? 'use let or const instead of var'
        : undefined
      if (rule) {
        const position = source.getLineAndCharacterOfPosition(node.getStart(source))
        console.error(`${file}:${position.line + 1}:${position.character + 1} ${rule}`)
        errors++
      }
      ts.forEachChild(node, visit)
    }
    visit(source)
  }
}
if (errors) process.exitCode = 1
else console.log('Lint passed')
