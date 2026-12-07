import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { msw } from 'msw/vite'
import type { Plugin } from 'vite'
import { CONTENT_SECURITY_POLICY } from './src/google/csp.ts'

export type GoogleMode = 'mock' | 'real'

/**
 * architecture.md → Environment contract: `VITE_GOOGLE_MODE` defaults to `mock`
 * in `vite` dev, Vitest and `vite build --mode mock`, and to `real` in the
 * production build (`vite build`). An explicit value always wins.
 */
export function resolveGoogleMode(
  command: 'serve' | 'build',
  mode: string,
  explicit: string | undefined,
): GoogleMode {
  if (explicit === 'mock' || explicit === 'real') return explicit
  if (explicit) {
    throw new Error(`VITE_GOOGLE_MODE must be "mock" or "real", got "${explicit}"`)
  }
  return command === 'serve' || mode === 'mock' || mode === 'test' ? 'mock' : 'real'
}

/**
 * Puts the CSP (architecture.md → Security / auth) into the built index.html,
 * first in <head>. Build only: the dev server needs inline scripts for hot reload.
 */
export function cspMetaPlugin(): Plugin {
  return {
    name: 'csp-meta',
    apply: 'build',
    transformIndexHtml: {
      order: 'pre',
      handler: (html) =>
        html.replace(
          '<head>',
          `<head>\n    <meta http-equiv="Content-Security-Policy" content="${CONTENT_SECURITY_POLICY}" />`,
        ),
    },
  }
}

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  const googleMode = resolveGoogleMode(
    command,
    mode,
    process.env.VITE_GOOGLE_MODE || env.VITE_GOOGLE_MODE || undefined,
  )

  return {
    plugins: [
      react({ babel: { plugins: ['babel-plugin-react-compiler'] } }),
      tailwindcss(),
      cspMetaPlugin(),
      // Serves /mockServiceWorker.js in dev and emits it in mock builds only.
      // The real build never contains the worker (architecture.md → Mock Google mode).
      ...(googleMode === 'mock' ? [msw({ mode: 'worker-only' })] : []),
    ],
    define: {
      // A literal, so `if (import.meta.env.VITE_GOOGLE_MODE === 'mock')` is
      // removed from the real build together with the mock imports.
      'import.meta.env.VITE_GOOGLE_MODE': JSON.stringify(googleMode),
    },
    server: { port: 5173, strictPort: true },
    preview: { port: 4173, strictPort: true },
  }
})
