import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import ts from 'typescript'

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
for (const directory of ['src', 'start', 'config', 'exceptions', 'commands', 'scaffolding', 'scripts']) {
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
