/**
 * Content-Security-Policy from architecture.md → Security / auth. Injected as a
 * `<meta http-equiv>` into the built index.html by `vite.config.mts` (build
 * only; the dev server needs inline scripts for hot reload).
 */
export const CSP_DIRECTIVES = [
  "default-src 'self'",
  "script-src 'self' https://accounts.google.com/gsi/client",
  "style-src 'self' https://accounts.google.com/gsi/style",
  "connect-src 'self' https://www.googleapis.com https://accounts.google.com/gsi/",
  'frame-src https://accounts.google.com/gsi/',
  "img-src 'self' data: https://*.googleusercontent.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
] as const

export const CONTENT_SECURITY_POLICY = CSP_DIRECTIVES.join('; ')
