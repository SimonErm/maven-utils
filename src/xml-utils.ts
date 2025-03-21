import { XMLParser } from 'fast-xml-parser'
export type Pom = {
  project: PomProject
}
type PomProject = {
  groupId: string
  version: string
  artifactId: string
  name: string
  properties: Record<string, string>
  dependencies: PomDependencies
  dependencyManagement: PomDependencies
  build: PomBuild
}
type PomDependencies = {
  dependency: PomDependency | PomDependency[]
}
type PomDependency = {
  groupId: string
  artifactId: string
  version: string
  scope: string
}
type PomPlugin = PomDependency & {
  configuration: Record<string, unknown>
}
type PomBuild = {
  plugins: PomPlugins
  pluginManagement: { plugins: PomPlugins }
}
type PomPlugins = {
  plugin: PomPlugin | PomPlugin[]
}

export function parseXml(input: string): Pom {
  const parser = new XMLParser()
  const pom: Pom = parser.parse(input)
  return pom
}
