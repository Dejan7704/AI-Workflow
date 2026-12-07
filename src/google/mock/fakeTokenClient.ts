import type { Oauth2Api, TokenResponse } from '../gisTypes'
import { getMockScenario } from './scenario'

/**
 * Stands in for `google.accounts.oauth2` in mock Google mode. Same surface as
 * GIS; grants a fake token at once (no pop-up). Never in the real build: the
 * `impl` marker is what `npm run check:no-mock` looks for.
 */
export const FAKE_TOKEN_CLIENT_MARKER = 'fakeTokenClient'
export const MOCK_TOKEN_PREFIX = 'mock-token-'

const issuedTokens = new Set<string>()
let tokenCounter = 0

export const fakeOauth2: Oauth2Api & { readonly impl: string } = {
  impl: FAKE_TOKEN_CLIENT_MARKER,

  initTokenClient(config) {
    return {
      requestAccessToken(override) {
        // GIS answers asynchronously; keep that, but with no delay or pop-up.
        queueMicrotask(() => {
          if (getMockScenario() === 'consent-denied') {
            config.callback({
              access_token: '',
              expires_in: 0,
              scope: '',
              token_type: 'Bearer',
              error: 'access_denied',
              error_description: 'The owner cancelled the Google consent dialog (mock).',
            })
            return
          }
          tokenCounter += 1
          const token = `${MOCK_TOKEN_PREFIX}${tokenCounter}`
          issuedTokens.add(token)
          const response: TokenResponse = {
            access_token: token,
            expires_in: 3599,
            scope: override?.scope ?? config.scope,
            token_type: 'Bearer',
          }
          config.callback(response)
        })
      },
    }
  },

  revoke(accessToken, done) {
    const successful = issuedTokens.delete(accessToken)
    queueMicrotask(() => done?.(successful ? { successful } : { successful, error: 'invalid_token' }))
  },
}

export function isIssuedMockToken(token: string): boolean {
  return issuedTokens.has(token)
}

export function resetFakeTokenClient(): void {
  issuedTokens.clear()
  tokenCounter = 0
}

/** Makes `window.google.accounts.oauth2` the fake, so app code uses one path in both modes. */
export function installFakeGis(target: Window): void {
  target.google = { accounts: { oauth2: fakeOauth2 } }
}
