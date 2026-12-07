/**
 * The subset of Google Identity Services `google.accounts.oauth2` that the app
 * uses (token client model). The real GIS script and the mock
 * (`mock/fakeTokenClient.ts`) both provide this surface.
 */
export interface TokenResponse {
  access_token: string
  expires_in: number
  scope: string
  token_type: 'Bearer'
  error?: string
  error_description?: string
}

export interface TokenClientError {
  type: 'popup_closed' | 'popup_failed_to_open' | 'unknown'
  message?: string
}

export interface TokenClientConfig {
  client_id: string
  scope: string
  callback: (response: TokenResponse) => void
  error_callback?: (error: TokenClientError) => void
  prompt?: '' | 'none' | 'consent' | 'select_account'
}

export interface OverridableTokenClientConfig {
  prompt?: TokenClientConfig['prompt']
  scope?: string
}

export interface TokenClient {
  requestAccessToken(override?: OverridableTokenClientConfig): void
}

export interface RevokeResponse {
  successful: boolean
  error?: string
}

export interface Oauth2Api {
  initTokenClient(config: TokenClientConfig): TokenClient
  revoke(accessToken: string, done?: (response: RevokeResponse) => void): void
}

declare global {
  interface Window {
    google?: { accounts: { oauth2: Oauth2Api } }
  }
}
