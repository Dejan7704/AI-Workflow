// @vitest-environment node
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import viteConfig, { resolveGoogleMode } from '../../vite.config.mts'

const root = fileURLToPath(new URL('../../', import.meta.url))
const read = (file: string) => readFileSync(path.join(root, file), 'utf8')
const pkg = JSON.parse(read('package.json')) as {
  engines: { node: string }
  scripts: Record<string, string>
  dependencies: Record<string, string>
  devDependencies: Record<string, string>
}

describe('S-000 AC 1: dev server on a fixed port', () => {
  it('uses port 5173 with strictPort, so a taken port fails instead of moving', () => {
    const config = viteConfig({ command: 'serve', mode: 'development' })
    expect(config).toMatchObject({ server: { port: 5173, strictPort: true } })
    expect(pkg.scripts.dev).toBe('vite')
  })
})

describe('S-000 AC 2: Node version is enforced on install', () => {
  it('declares engines.node ">24.0" and makes npm treat a mismatch as an error', () => {
    expect(pkg.engines.node).toBe('>24.0')
    expect(read('.npmrc')).toMatch(/^engine-strict=true$/m)
  })
})

describe('S-000 AC 3: dependencies match the pinned stack', () => {
  it('runtime dependencies are React 19.2 only', () => {
    expect(pkg.dependencies).toEqual({ react: expect.stringMatching(/^19\.2\./), 'react-dom': expect.stringMatching(/^19\.2\./) })
  })

  it('dev dependencies include the pinned tooling', () => {
    const dev = pkg.devDependencies
    expect(dev.vite).toMatch(/^7\.3\./)
    for (const name of [
      '@vitejs/plugin-react',
      'babel-plugin-react-compiler',
      'tailwindcss',
      '@tailwindcss/vite',
      'typescript',
      'vitest',
      '@testing-library/react',
      '@testing-library/user-event',
      'msw',
      'vitest-axe',
      '@playwright/test',
      '@axe-core/playwright',
    ]) {
      expect(dev, name).toHaveProperty([name])
    }
  })

  it('has no Google API client library', () => {
    const all = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies })
    expect(all.filter((name) => /gapi|googleapis|google-auth|@react-oauth/.test(name))).toEqual([])
  })

  it('TypeScript is strict', () => {
    expect(JSON.parse(read('tsconfig.json')).compilerOptions.strict).toBe(true)
  })
})

describe('S-000 AC 12 (real mode): app code never uses browser storage', () => {
  const STORAGE_APIS = /\b(localStorage|sessionStorage|indexedDB|document\.cookie|caches\.)/

  function sourceFiles(dir: string): string[] {
    return readdirSync(dir).flatMap((entry) => {
      const full = path.join(dir, entry)
      if (statSync(full).isDirectory()) return entry === 'mock' || entry === 'test' ? [] : sourceFiles(full)
      return /\.(ts|tsx)$/.test(entry) && !/\.test\.tsx?$/.test(entry) ? [full] : []
    })
  }

  it('no file in src/ outside mock and test code references a storage API', () => {
    const offenders = sourceFiles(path.join(root, 'src')).filter((file) => STORAGE_APIS.test(readFileSync(file, 'utf8')))
    expect(offenders.map((f) => path.relative(root, f))).toEqual([])
  })
})

describe('S-000 AC 13: environment file and folder layout', () => {
  it('.env.example sets mock mode and an empty client id', () => {
    const env = read('.env.example')
    expect(env).toMatch(/^VITE_GOOGLE_MODE=mock$/m)
    expect(env).toMatch(/^VITE_GOOGLE_CLIENT_ID=$/m)
  })

  it('.env.local is git-ignored', () => {
    const ignore = read('.gitignore')
    expect(ignore).toMatch(/^\*\.local$/m)
  })

  it('src/ has the folders from architecture.md → Repository layout', () => {
    for (const folder of [
      'src/domain',
      'src/google',
      'src/google/mock',
      'src/state',
      'src/features/auth',
      'src/features/inventory',
      'src/features/service-form',
      'src/features/summary',
      'src/features/settings',
      'src/features/import',
      'src/ui',
      'src/test/fixtures',
      'e2e',
    ]) {
      expect(existsSync(path.join(root, folder)), folder).toBe(true)
    }
    for (const file of ['src/main.tsx', 'src/App.tsx', 'src/google/config.ts', 'src/google/mock/fakeTokenClient.ts', 'src/google/mock/handlers.ts', 'src/google/mock/browser.ts', 'src/test/setup.ts']) {
      expect(existsSync(path.join(root, file)), file).toBe(true)
    }
  })
})

describe('S-000 env contract: VITE_GOOGLE_MODE defaults', () => {
  it('is mock in dev, tests and --mode mock; real in the production build; explicit value wins', () => {
    expect(resolveGoogleMode('serve', 'development', undefined)).toBe('mock')
    expect(resolveGoogleMode('serve', 'test', undefined)).toBe('mock')
    expect(resolveGoogleMode('build', 'mock', undefined)).toBe('mock')
    expect(resolveGoogleMode('build', 'production', undefined)).toBe('real')
    expect(resolveGoogleMode('build', 'production', 'mock')).toBe('mock')
    expect(() => resolveGoogleMode('build', 'production', 'fake')).toThrow(/mock" or "real/)
  })
})
