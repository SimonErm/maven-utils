import * as core from '@actions/core'
import * as glob from '@actions/glob'
import * as fs from 'node:fs/promises'
import { parseXml, type Pom } from './xml-utils.js'
import { createHash } from 'node:crypto'
/**
 * The main function for the action.
 *
 * @returns Resolves when the action is complete.
 */
export async function run(): Promise<void> {
  try {
    const globber = await glob.create('**/pom.xml')
    const files = await globber.glob()
    const poms: Pom[] = await Promise.all(
      files.map((pom) => fs.readFile(pom, 'utf8').then(parseXml))
    )
    const cacheRelevant = poms.map(
      ({
        project: {
          properties,
          dependencies,
          dependencyManagement,
          build: { pluginManagement, plugins }
        }
      }) => ({
        properties,
        dependencies,
        dependencyManagement,
        pluginManagement,
        plugins
      })
    )
    const stringToCache = JSON.stringify(cacheRelevant)
    const hash = createHash('sha256')
    hash.update(stringToCache)

    // Set outputs for other workflow steps to use
    core.setOutput('cachingRelevantHash', hash.digest('hex'))
  } catch (error) {
    // Fail the workflow run if an error occurs
    if (error instanceof Error) core.setFailed(error.message)
  }
}
