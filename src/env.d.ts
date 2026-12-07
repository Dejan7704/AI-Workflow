/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Set by vite.config.mts as a literal: `mock` or `real`. */
  readonly VITE_GOOGLE_MODE: 'mock' | 'real'
  /** OAuth 2.0 Web client ID. Public by design; only needed in real mode. */
  readonly VITE_GOOGLE_CLIENT_ID?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
