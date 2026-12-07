import { describe, expect, it, vi } from 'vitest'
import { server } from '../../test/server'
import { bearer, requestMockToken } from '../../test/mockGoogle'
import { DRIVE_API, DRIVE_UPLOAD_API, USERINFO_URL } from '../config'
import type { TokenResponse } from '../gisTypes'
import { mockDrive } from './driveStore'
import { fakeOauth2 } from './fakeTokenClient'
import { scenarioHandlers } from './handlers'
import { setMockScenario } from './scenario'

describe('S-000 AC 10: mock failure scenarios', () => {
  it('consent-denied: the token client returns access_denied and no token', async () => {
    setMockScenario('consent-denied')
    const callback = vi.fn<(r: TokenResponse) => void>()
    fakeOauth2.initTokenClient({ client_id: 't', scope: 'openid', callback }).requestAccessToken()
    await Promise.resolve()
    expect(callback.mock.calls[0]![0]).toMatchObject({ error: 'access_denied', access_token: '' })
  })

  it('userinfo-fails: userinfo answers 500 even with a valid token', async () => {
    const { access_token } = await requestMockToken()
    server.use(...scenarioHandlers['userinfo-fails'])
    expect((await fetch(USERINFO_URL, { headers: bearer(access_token) })).status).toBe(500)
  })

  it('drive-5xx: every Drive endpoint answers 503', async () => {
    const { access_token } = await requestMockToken()
    const file = mockDrive.seed({ schemaVersion: 1 })
    server.use(...scenarioHandlers['drive-5xx'])
    const urls: [string, RequestInit][] = [
      [`${DRIVE_API}/files?q=x`, {}],
      [`${DRIVE_API}/files/${file.id}?alt=media`, {}],
      [`${DRIVE_UPLOAD_API}/files?uploadType=multipart`, { method: 'POST', body: '' }],
      [`${DRIVE_UPLOAD_API}/files/${file.id}?uploadType=media`, { method: 'PATCH', body: '{}' }],
    ]
    for (const [url, init] of urls) {
      const res = await fetch(url, { ...init, headers: bearer(access_token) })
      expect(res.status, url).toBe(503)
    }
  })

  it('drive-401: Drive rejects the token while userinfo still works', async () => {
    const { access_token } = await requestMockToken()
    const file = mockDrive.seed({ schemaVersion: 1 })
    server.use(...scenarioHandlers['drive-401'])
    expect((await fetch(`${DRIVE_API}/files/${file.id}?alt=media`, { headers: bearer(access_token) })).status).toBe(401)
    expect((await fetch(USERINFO_URL, { headers: bearer(access_token) })).status).toBe(200)
  })

  it('conflict: the version check always shows a newer version than the one loaded', async () => {
    const { access_token } = await requestMockToken()
    const file = mockDrive.seed({ schemaVersion: 1 })
    server.use(...scenarioHandlers.conflict)
    const loaded = file.version
    const res = await fetch(`${DRIVE_API}/files/${file.id}?fields=version`, { headers: bearer(access_token) })
    const { version } = (await res.json()) as { version: string }
    expect(Number(version)).toBeGreaterThan(loaded)
  })
})
