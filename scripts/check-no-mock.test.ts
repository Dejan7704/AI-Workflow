// @vitest-environment node
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, describe, expect, it } from 'vitest'

const script = fileURLToPath(new URL('./check-no-mock.mjs', import.meta.url))
const folders: string[] = []

function makeDist(files: Record<string, string>): string {
  const dir = mkdtempSync(path.join(tmpdir(), 'check-no-mock-'))
  folders.push(dir)
  for (const [name, content] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(dir, name)), { recursive: true })
    writeFileSync(path.join(dir, name), content)
  }
  return dir
}

const run = (dir: string) => spawnSync(process.execPath, [script, dir], { encoding: 'utf8' })

afterEach(() => {
  for (const dir of folders.splice(0)) rmSync(dir, { recursive: true, force: true })
})

describe('S-000 AC 11: check:no-mock', () => {
  it('passes for a build with no mock code', () => {
    const result = run(makeDist({ 'index.html': '<div id="root"></div>', 'assets/index.js': 'console.log("app")' }))
    expect(result.status).toBe(0)
    expect(result.stdout).toContain('OK')
  })

  it('fails when the MSW worker file is present', () => {
    const result = run(makeDist({ 'index.html': '', 'mockServiceWorker.js': 'self.addEventListener("fetch",()=>{})' }))
    expect(result.status).toBe(1)
    expect(result.stderr).toContain('mockServiceWorker')
  })

  it('fails when a bundle contains the fake token client', () => {
    const result = run(makeDist({ 'assets/browser-abc.js': 'const o={impl:"fakeTokenClient"}' }))
    expect(result.status).toBe(1)
    expect(result.stderr).toContain('fakeTokenClient')
  })

  it('fails clearly when the folder does not exist', () => {
    const result = run(path.join(tmpdir(), 'no-such-dist-folder-xyz'))
    expect(result.status).toBe(2)
    expect(result.stderr).toContain('npm run build')
  })
})
