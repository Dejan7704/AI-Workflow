import { describe, expect, it, vi } from 'vitest'
import { initAuth, signIn } from './auth'
import type { TokenClientConfig } from './gisTypes'
import { fakeOauth2 } from './mock/fakeTokenClient'

describe('S-001 AC 2: least-privilege scopes', () => {
  it('TC-003: the token client asks for exactly drive.file, openid, email and profile', async () => {
    const init = vi.spyOn(fakeOauth2, 'initTokenClient')
    await initAuth()

    const config = init.mock.calls[0]![0] as TokenClientConfig
    expect(config.scope.split(' ').sort()).toEqual(
      ['email', 'https://www.googleapis.com/auth/drive.file', 'openid', 'profile'].sort(),
    )
    expect(new Set(config.scope.split(' ')).size).toBe(4)
  })

  it('TC-003: signIn requests the token without widening the scopes', async () => {
    const requested: unknown[] = []
    const original = fakeOauth2.initTokenClient.bind(fakeOauth2)
    vi.spyOn(fakeOauth2, 'initTokenClient').mockImplementation((config) => {
      const client = original(config)
      return { requestAccessToken: (override) => (requested.push(override), client.requestAccessToken(override)) }
    })
    await initAuth()
    await signIn()
    expect(requested).toEqual([undefined])
  })
})
