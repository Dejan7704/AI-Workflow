/**
 * Seed fixtures for `?seed=<name>` in mock Google mode and for tests.
 * Every `*.json` file in this folder is a fixture named after the file.
 */
const modules = import.meta.glob<unknown>('./*.json', { eager: true, import: 'default' })

export const fixtures: Readonly<Record<string, unknown>> = Object.fromEntries(
  Object.entries(modules).map(([path, data]) => [path.replace(/^\.\//, '').replace(/\.json$/, ''), data]),
)
