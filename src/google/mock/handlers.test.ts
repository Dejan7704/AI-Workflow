import { describe, expect, it } from 'vitest'
import { DATA_FILE_NAME, DRIVE_API, DRIVE_UPLOAD_API, USERINFO_URL } from '../config'
import { bearer, multipartBody, requestMockToken } from '../../test/mockGoogle'
import { mockDrive } from './driveStore'
import { fakeOauth2 } from './fakeTokenClient'
import { resetMockGoogle } from './reset'

const findUrl = `${DRIVE_API}/files?q=${encodeURIComponent(`name='${DATA_FILE_NAME}' and trashed=false`)}&fields=${encodeURIComponent('files(id,version,modifiedTime)')}`

async function createDataFile(token: string, content: string) {
  const { body, contentType } = multipartBody({ name: DATA_FILE_NAME, mimeType: 'application/json', parents: ['root'] }, content)
  const res = await fetch(`${DRIVE_UPLOAD_API}/files?uploadType=multipart&fields=id,version`, {
    method: 'POST',
    headers: { ...bearer(token), 'Content-Type': contentType },
    body,
  })
  return { status: res.status, json: (await res.json()) as { id: string; version: string } }
}

describe('S-000 AC 6: userinfo in mock mode', () => {
  it('answers owner@example.test for a token issued by the fake token client', async () => {
    const { access_token } = await requestMockToken()
    const res = await fetch(USERINFO_URL, { headers: bearer(access_token) })
    expect(res.status).toBe(200)
    expect(await res.json()).toMatchObject({ email: 'owner@example.test', email_verified: true })
  })

  it('rejects a missing, unknown or revoked token with 401', async () => {
    expect((await fetch(USERINFO_URL)).status).toBe(401)
    expect((await fetch(USERINFO_URL, { headers: bearer('mock-token-999') })).status).toBe(401)

    const { access_token } = await requestMockToken()
    await new Promise((resolve) => fakeOauth2.revoke(access_token, resolve))
    expect((await fetch(USERINFO_URL, { headers: bearer(access_token) })).status).toBe(401)
  })
})

describe('S-000 AC 8: Drive handlers on one in-memory file', () => {
  it('find → create → read → write → version check', async () => {
    const { access_token: token } = await requestMockToken()

    // Find: nothing yet
    let res = await fetch(findUrl, { headers: bearer(token) })
    expect(await res.json()).toEqual({ files: [] })

    // Create (multipart)
    const created = await createDataFile(token, '{"schemaVersion":1,"services":[]}')
    expect(created.status).toBe(200)
    expect(created.json.version).toBe('1')
    const id = created.json.id

    // Find: returns only the requested fields
    res = await fetch(findUrl, { headers: bearer(token) })
    const found = (await res.json()) as { files: Record<string, unknown>[] }
    expect(found.files).toHaveLength(1)
    expect(Object.keys(found.files[0]!).sort()).toEqual(['id', 'modifiedTime', 'version'])

    // Read content
    res = await fetch(`${DRIVE_API}/files/${id}?alt=media`, { headers: bearer(token) })
    expect(await res.text()).toBe('{"schemaVersion":1,"services":[]}')

    // Write whole file: version goes up
    res = await fetch(`${DRIVE_UPLOAD_API}/files/${id}?uploadType=media&fields=id,version`, {
      method: 'PATCH',
      headers: { ...bearer(token), 'Content-Type': 'application/json' },
      body: '{"schemaVersion":1,"services":[{"name":"x"}]}',
    })
    expect(await res.json()).toEqual({ id, version: '2' })

    // Version check (FR-019)
    res = await fetch(`${DRIVE_API}/files/${id}?fields=version`, { headers: bearer(token) })
    expect(await res.json()).toEqual({ version: '2' })
    res = await fetch(`${DRIVE_API}/files/${id}?alt=media`, { headers: bearer(token) })
    expect(await res.text()).toContain('"name":"x"')
  })

  it('every write raises version', async () => {
    const { access_token: token } = await requestMockToken()
    const { json } = await createDataFile(token, '{}')
    for (const expected of ['2', '3', '4']) {
      const res = await fetch(`${DRIVE_UPLOAD_API}/files/${json.id}?uploadType=media&fields=version`, {
        method: 'PATCH',
        headers: bearer(token),
        body: '{}',
      })
      expect(await res.json()).toEqual({ version: expected })
    }
  })

  it('returns 404 for an unknown file and 401 without a token', async () => {
    const { access_token: token } = await requestMockToken()
    expect((await fetch(`${DRIVE_API}/files/nope?alt=media`, { headers: bearer(token) })).status).toBe(404)
    expect((await fetch(findUrl)).status).toBe(401)
  })

  it('the file is gone after a reset (what a page reload does to module memory)', async () => {
    const { access_token: token } = await requestMockToken()
    await createDataFile(token, '{}')
    expect(mockDrive.list()).toHaveLength(1)

    resetMockGoogle()
    expect(mockDrive.list()).toHaveLength(0)
  })
})
