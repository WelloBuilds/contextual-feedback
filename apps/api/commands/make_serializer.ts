import { BaseCommand, args, flags } from '@adonisjs/core/ace'
import { generateFiles } from '../scaffolding/feature_templates.js'

export default class MakeSerializer extends BaseCommand {
  static commandName = 'make:serializer'
  static description = 'Generate a feature serializer'

  @args.string({ description: 'Feature name in lower camel case' })
  declare name: string

  @flags.boolean({ description: 'Show the path without creating a file' })
  declare dryRun: boolean

  async run() {
    try {
      const paths = await generateFiles(this.app.makePath(), this.name, ['serializer'], this.dryRun)
      for (const path of paths) this.logger.info(`${this.dryRun ? 'Would create' : 'Created'} ${path}`)
    } catch (error) {
      this.logger.error(error instanceof Error ? error.message : String(error))
      this.exitCode = 1
    }
  }
}
