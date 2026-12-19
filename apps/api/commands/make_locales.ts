import { BaseCommand, args, flags } from '@adonisjs/core/ace'
import { generateFiles } from '../scaffolding/feature_templates.js'

export default class MakeLocales extends BaseCommand {
	static commandName = 'make:locales'
	static description = 'Generate English and Arabic catalogs for a feature'

	@args.string({ description: 'Feature name in lower camel case' })
	declare name: string

	@flags.boolean({ description: 'Show paths without creating files' })
	declare dryRun: boolean

	async run() {
		try {
			const paths = await generateFiles(this.app.makePath(), this.name, ['locales'], this.dryRun)
			for (const path of paths) this.logger.info(`${this.dryRun ? 'Would create' : 'Created'} ${path}`)
		} catch (error) {
			this.logger.error(error instanceof Error ? error.message : String(error))
			this.exitCode = 1
		}
	}
}
