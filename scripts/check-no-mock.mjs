#!/usr/bin/env node
// Fails if a build folder contains mock Google code (architecture.md → Mock Google mode).
// Usage: node scripts/check-no-mock.mjs [dir]   (default: dist)
import { readdir, readFile, stat } from 'node:fs/promises'
import path from 'node:path'

const MARKERS = ['mockServiceWorker', 'fakeTokenClient']
const dir = path.resolve(process.argv[2] ?? 'dist')

async function* walk(folder) {
  for (const entry of await readdir(folder, { withFileTypes: true })) {
    const full = path.join(folder, entry.name)
    if (entry.isDirectory()) yield* walk(full)
    else yield full
  }
}

try {
  if (!(await stat(dir)).isDirectory()) throw new Error('not a directory')
} catch {
  console.error(`check:no-mock: ${dir} not found. Run "npm run build" first.`)
  process.exit(2)
}

const hits = []
for await (const file of walk(dir)) {
  const relative = path.relative(dir, file)
  const content = await readFile(file, 'latin1')
  for (const marker of MARKERS) {
    if (relative.includes(marker) || content.includes(marker)) hits.push(`${relative}: contains "${marker}"`)
  }
}

if (hits.length > 0) {
  console.error(`check:no-mock: FAILED. Mock Google code found in ${dir}:`)
  for (const hit of hits) console.error(`  - ${hit}`)
  process.exit(1)
}
console.log(`check:no-mock: OK. No mock Google code in ${dir}.`)
