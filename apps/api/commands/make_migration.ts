import { BaseCommand, args, flags } from '@adonisjs/core/ace'
import { execFileSync } from 'node:child_process'

export default class MakeMigration extends BaseCommand {
  static commandName = 'make:migration'
  static description = 'Generate a named migration from the Drizzle schema'

  @args.string({ description: 'Migration name' })
  declare name: string

  @flags.boolean({ description: 'Create an empty SQL migration' })
  declare custom: boolean

  async run() {
    if (!/^[a-zA-Z0-9_-]+$/.test(this.name)) {
      this.logger.error('Use letters, numbers, underscores or hyphens in the migration name')
      this.exitCode = 1
      return
    }
    try {
      execFileSync('bun', ['run', 'db:generate', '--name', this.name, ...(this.custom ? ['--custom'] : [])], {
        cwd: this.app.makePath(), stdio: 'inherit',
      })
    } catch {
      this.exitCode = 1
    }
  }
}
