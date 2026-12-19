import * as coreCommands from '@adonisjs/core/commands'

// These project generators use the feature directory layout.
const replaced = new Set(['make:controller', 'make:service', 'make:validator'])

export async function getMetaData() {
  return (await coreCommands.getMetaData()).filter((command) => !replaced.has(command.commandName))
}

export const getCommand = coreCommands.getCommand
