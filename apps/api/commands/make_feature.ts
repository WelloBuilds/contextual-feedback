import { BaseCommand, args, flags } from '@adonisjs/core/ace'
import { defaultKinds, generateFiles, kinds, type Kind } from '../scaffolding/feature_templates.js'

export default class MakeFeature extends BaseCommand {
  static commandName = 'make:feature'
  static description = 'Generate selected feature files'

  @args.string({ description: 'Feature name in lower camel case' })
  declare name: string

  @flags.string({ description: `Comma separated kinds: ${kinds.join(', ')}` })
  declare only?: string

  @flags.boolean({ description: 'Generate every feature template' })
  declare all: boolean

  @flags.boolean({ description: 'Show paths without creating files' })
  declare dryRun: boolean

  async run() {
    try {
      if (this.all && this.only) throw new Error('Choose either --all or --only')
      const selected = this.all ? kinds : this.only ? this.only.split(',').map((kind) => kind.trim() as Kind) : defaultKinds
      const paths = await generateFiles(this.app.makePath(), this.name, selected, this.dryRun)
      for (const path of paths) this.logger.info(`${this.dryRun ? 'Would create' : 'Created'} ${path}`)
    } catch (error) {
      this.logger.error(error instanceof Error ? error.message : String(error))
      this.exitCode = 1
    }
  }
}
