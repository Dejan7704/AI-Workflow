import { GOOGLE_SCOPES, googleClientId, googleMode, USERINFO_URL } from './config'
import type { Oauth2Api, TokenClient, TokenClientError, TokenResponse } from './gisTypes'

/**
 * Google sign-in with the GIS token client (architecture.md → External
 * integrations, Security / auth). The access token lives in this module
 * only: never in React state, browser storage or logs (NFR-001).
 */

export interface GoogleAccount {
  email: string
  name?: string
}

export type AuthErrorCode = 'consent' | 'userinfo' | 'unavailable'

export class AuthError extends Error {
  readonly code: AuthErrorCode
  constructor(code: AuthErrorCode, message: string) {
    super(message)
    this.name = 'AuthError'
    this.code = code
  }
}

const GIS_SCRIPT_URL = 'https://accounts.google.com/gsi/client'

let accessToken: string | null = null
let oauth2: Oauth2Api | null = null
let tokenClient: TokenClient | null = null
let gisLoading: Promise<Oauth2Api> | null = null
let pending: { resolve: (r: TokenResponse) => void; reject: (e: AuthError) => void } | null = null

function loadGis(): Promise<Oauth2Api> {
  const existing = window.google?.accounts.oauth2
  if (existing) return Promise.resolve(existing)
  if (googleMode === 'mock') {
    return Promise.reject(new AuthError('unavailable', 'Mock Google sign-in is not running. Reload the page.'))
  }
  gisLoading ??= new Promise<Oauth2Api>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = GIS_SCRIPT_URL
    script.async = true
    script.onload = () => {
      const api = window.google?.accounts.oauth2
      if (api) resolve(api)
      else reject(new AuthError('unavailable', 'Google sign-in did not start. Reload the page and try again.'))
    }
    script.onerror = () => {
      gisLoading = null
      reject(new AuthError('unavailable', "Couldn't load Google sign-in. Check your connection and reload the page."))
    }
    document.head.appendChild(script)
  })
  return gisLoading
}

function settle(action: (p: NonNullable<typeof pending>) => void): void {
  const current = pending
  pending = null
  if (current) action(current)
}

function handleTokenResponse(response: TokenResponse): void {
  if (response.error || !response.access_token) {
    const cancelled = response.error === 'access_denied'
    settle((p) =>
      p.reject(
        new AuthError(
          'consent',
          cancelled
            ? 'Sign-in was cancelled. Choose "Sign in with Google" to try again.'
            : `Google sign-in failed (${response.error ?? 'no token'}). Please try again.`,
        ),
      ),
    )
    return
  }
  settle((p) => p.resolve(response))
}

function handleTokenError(error: TokenClientError): void {
  settle((p) =>
    p.reject(
      new AuthError(
        'consent',
        error.type === 'popup_closed'
          ? 'Sign-in was cancelled. Choose "Sign in with Google" to try again.'
          : 'The Google sign-in window could not open. Allow pop-ups for this site and try again.',
      ),
    ),
  )
}

/** Loads GIS (real mode) and prepares the token client. Makes no token request. */
export async function initAuth(): Promise<void> {
  if (googleMode === 'real' && !googleClientId) {
    throw new AuthError('unavailable', 'Google sign-in is not configured (VITE_GOOGLE_CLIENT_ID is empty).')
  }
  oauth2 = await loadGis()
  tokenClient = oauth2.initTokenClient({
    client_id: googleClientId,
    scope: GOOGLE_SCOPES.join(' '),
    callback: handleTokenResponse,
    error_callback: handleTokenError,
  })
}

async function fetchAccount(token: string): Promise<GoogleAccount> {
  const response = await fetch(USERINFO_URL, { headers: { Authorization: `Bearer ${token}` } })
  if (!response.ok) throw new Error(`userinfo ${response.status}`)
  const data = (await response.json()) as { email?: unknown; name?: unknown }
  if (typeof data.email !== 'string' || data.email === '') throw new Error('userinfo has no email')
  return { email: data.email, ...(typeof data.name === 'string' ? { name: data.name } : {}) }
}

/**
 * Asks Google for a token, then reads the account. Call it straight from a
 * click handler: the token request is made synchronously so the pop-up is not
 * blocked. The token is kept only once the account is known (AC 8).
 */
export function signIn(): Promise<GoogleAccount> {
  if (!tokenClient) {
    return Promise.reject(new AuthError('unavailable', 'Google sign-in is still loading. Please try again in a moment.'))
  }
  settle((p) => p.reject(new AuthError('consent', 'A newer sign-in attempt replaced this one.')))
  const tokenPromise = new Promise<TokenResponse>((resolve, reject) => {
    pending = { resolve, reject }
  })
  tokenClient.requestAccessToken()

  return tokenPromise.then(async (response) => {
    try {
      const account = await fetchAccount(response.access_token)
      accessToken = response.access_token
      return account
    } catch {
      oauth2?.revoke(response.access_token)
      throw new AuthError('userinfo', "Signed in with Google, but couldn't read your account details. Please try again.")
    }
  })
}

/** Clears the token at once, then revokes it with Google (AC 5). */
export async function signOut(): Promise<void> {
  const token = accessToken
  accessToken = null
  if (token && oauth2) {
    const api = oauth2
    await new Promise<void>((resolve) => api.revoke(token, () => resolve()))
  }
}

/** For `google/drive.ts` (S-002). Never store or log the result. */
export function getAccessToken(): string | null {
  return accessToken
}

/** Test helper: back to a fresh page load. */
export function resetAuthForTests(): void {
  accessToken = null
  oauth2 = null
  tokenClient = null
  gisLoading = null
  pending = null
}
