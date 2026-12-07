import { describe, expect, it, vi } from 'vitest'
import { GOOGLE_SCOPES } from '../config'
import type { TokenResponse } from '../gisTypes'
import { fakeOauth2, installFakeGis, isIssuedMockToken, MOCK_TOKEN_PREFIX } from './fakeTokenClient'

const scope = GOOGLE_SCOPES.join(' ')

describe('S-000 AC 7: fake token client', () => {
  it('grants a fake token at once, with no pop-up', async () => {
    const open = vi.spyOn(window, 'open')
    const callback = vi.fn<(r: TokenResponse) => void>()

    fakeOauth2.initTokenClient({ client_id: 'test', scope, callback }).requestAccessToken()
    await Promise.resolve() // one microtask, no timers

    expect(open).not.toHaveBeenCalled()
    expect(callback).toHaveBeenCalledTimes(1)
    const response = callback.mock.calls[0]![0]
    expect(response.access_token.startsWith(MOCK_TOKEN_PREFIX)).toBe(true)
    expect(response).toMatchObject({ token_type: 'Bearer', scope, expires_in: 3599 })
    expect(response.error).toBeUndefined()
    expect(isIssuedMockToken(response.access_token)).toBe(true)
  })

  it('accepts the GIS override argument (silent renewal uses prompt: "")', async () => {
    const callback = vi.fn<(r: TokenResponse) => void>()
    fakeOauth2.initTokenClient({ client_id: 'test', scope, callback }).requestAccessToken({ prompt: '' })
    await Promise.resolve()
    expect(callback.mock.calls[0]![0].access_token).toMatch(/^mock-token-/)
  })

  it('revoke invalidates the token and reports success, with the GIS surface', async () => {
    const token = await new Promise<string>((resolve) =>
      fakeOauth2
        .initTokenClient({ client_id: 'test', scope, callback: (r) => resolve(r.access_token) })
        .requestAccessToken(),
    )
    const done = vi.fn()
    fakeOauth2.revoke(token, done)
    await Promise.resolve()

    expect(done).toHaveBeenCalledWith({ successful: true })
    expect(isIssuedMockToken(token)).toBe(false)
  })

  it('installs itself as window.google.accounts.oauth2', () => {
    const target = {} as Window
    installFakeGis(target)
    expect(target.google?.accounts.oauth2).toBe(fakeOauth2)
  })
})
