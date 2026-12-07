import { defineConfig, mergeConfig } from 'vitest/config'
import viteConfig from './vite.config.mts'

// testing-guide.md → Vitest + Vite alignment: reuse the Vite config (React
// Compiler, Tailwind, define) with the same configEnv.
export default defineConfig((configEnv) =>
  mergeConfig(
    viteConfig(configEnv),
    defineConfig({
      test: {
        environment: 'jsdom',
        setupFiles: ['src/test/setup.ts'],
        include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.ts'],
        clearMocks: true,
        restoreMocks: true,
      },
    }),
  ),
)
