import { http, HttpResponse, type HttpHandler } from 'msw/http'
import { DRIVE_API, DRIVE_UPLOAD_API, USERINFO_URL } from '../config'
import { isIssuedMockToken } from './fakeTokenClient'
import { mockDrive, type MockDriveFile } from './driveStore'
import type { MockScenario } from './scenario'

/**
 * MSW handlers for Google userinfo and Drive v3 (architecture.md → Data stores).
 * The same handlers serve Vitest (msw/node), Playwright and the browser in
 * mock Google mode (msw/browser).
 */

export const MOCK_ACCOUNT = {
  sub: 'mock-owner',
  email: 'owner@example.test',
  email_verified: true,
  name: 'Mock Owner',
} as const

function googleError(code: number, message: string, status = 'ERROR') {
  return HttpResponse.json({ error: { code, message, status } }, { status: code })
}

function hasValidToken(request: Request): boolean {
  const token = /^Bearer (\S+)$/.exec(request.headers.get('authorization') ?? '')?.[1]
  return token !== undefined && isIssuedMockToken(token)
}

const unauthorized = () => googleError(401, 'Request had invalid authentication credentials.', 'UNAUTHENTICATED')

const DEFAULT_FILE_FIELDS = ['kind', 'id', 'name', 'mimeType']

function toResource(file: MockDriveFile): Record<string, unknown> {
  return {
    kind: 'drive#file',
    id: file.id,
    name: file.name,
    mimeType: file.mimeType,
    parents: file.parents,
    version: String(file.version),
    modifiedTime: file.modifiedTime,
    trashed: file.trashed,
  }
}

function pick(file: MockDriveFile, fields: string[]): Record<string, unknown> {
  const resource = toResource(file)
  return Object.fromEntries(fields.filter((f) => f in resource).map((f) => [f, resource[f]]))
}

/** `files(id,version)` → `['id', 'version']`; for a single file, `id,version` → same. */
function parseFields(fields: string | null, listWrapper: boolean): string[] {
  if (!fields) return DEFAULT_FILE_FIELDS
  const inner = listWrapper ? /files\(([^)]*)\)/.exec(fields)?.[1] : fields
  return inner ? inner.split(',').map((f) => f.trim()).filter(Boolean) : DEFAULT_FILE_FIELDS
}

/** Supports the query the app uses: `name='…' and trashed=false`. */
function matchesQuery(file: MockDriveFile, q: string | null): boolean {
  if (!q) return true
  const name = /name\s*=\s*'((?:\\'|[^'])*)'/.exec(q)?.[1]?.replace(/\\'/g, "'")
  return name === undefined || file.name === name
}

/** Parses a Drive `multipart/related` upload: part 1 = JSON metadata, part 2 = content. */
function parseMultipart(contentType: string, body: string): { metadata: Record<string, unknown>; content: string } | null {
  const boundary = /boundary="?([^";]+)"?/.exec(contentType)?.[1]
  if (!boundary) return null
  const parts = body
    .split(`--${boundary}`)
    .slice(1, -1)
    .map((part) => {
      const separator = part.search(/\r?\n\r?\n/)
      const raw = separator === -1 ? '' : part.slice(separator).replace(/^\r?\n\r?\n/, '')
      return raw.replace(/\r?\n$/, '')
    })
  if (parts.length < 2) return null
  try {
    return { metadata: JSON.parse(parts[0] ?? '{}') as Record<string, unknown>, content: parts[1] ?? '' }
  } catch {
    return null
  }
}

export const handlers: HttpHandler[] = [
  http.get(USERINFO_URL, ({ request }) => {
    if (!hasValidToken(request)) return unauthorized()
    return HttpResponse.json(MOCK_ACCOUNT)
  }),

  // Find
  http.get(`${DRIVE_API}/files`, ({ request }) => {
    if (!hasValidToken(request)) return unauthorized()
    const url = new URL(request.url)
    const fields = parseFields(url.searchParams.get('fields'), true)
    const files = mockDrive.list().filter((f) => matchesQuery(f, url.searchParams.get('q')))
    return HttpResponse.json({ files: files.map((f) => pick(f, fields)) })
  }),

  // Create (multipart: metadata + content)
  http.post(`${DRIVE_UPLOAD_API}/files`, async ({ request }) => {
    if (!hasValidToken(request)) return unauthorized()
    const url = new URL(request.url)
    if (url.searchParams.get('uploadType') !== 'multipart') {
      return googleError(400, 'This mock supports uploadType=multipart only.', 'INVALID_ARGUMENT')
    }
    const parsed = parseMultipart(request.headers.get('content-type') ?? '', await request.text())
    if (!parsed || typeof parsed.metadata.name !== 'string') {
      return googleError(400, 'Malformed multipart body.', 'INVALID_ARGUMENT')
    }
    const file = mockDrive.create({
      name: parsed.metadata.name,
      mimeType: typeof parsed.metadata.mimeType === 'string' ? parsed.metadata.mimeType : undefined,
      parents: Array.isArray(parsed.metadata.parents) ? (parsed.metadata.parents as string[]) : undefined,
      content: parsed.content,
    })
    return HttpResponse.json(pick(file, parseFields(url.searchParams.get('fields'), false)))
  }),

  // Read content (alt=media) or metadata (fields=…)
  http.get(`${DRIVE_API}/files/:id`, ({ request, params }) => {
    if (!hasValidToken(request)) return unauthorized()
    const file = mockDrive.get(String(params.id))
    if (!file) return googleError(404, `File not found: ${String(params.id)}.`, 'NOT_FOUND')
    const url = new URL(request.url)
    if (url.searchParams.get('alt') === 'media') {
      return new HttpResponse(file.content, { headers: { 'content-type': file.mimeType } })
    }
    return HttpResponse.json(pick(file, parseFields(url.searchParams.get('fields'), false)))
  }),

  // Write whole file (uploadType=media)
  http.patch(`${DRIVE_UPLOAD_API}/files/:id`, async ({ request, params }) => {
    if (!hasValidToken(request)) return unauthorized()
    const url = new URL(request.url)
    if (url.searchParams.get('uploadType') !== 'media') {
      return googleError(400, 'This mock supports uploadType=media only.', 'INVALID_ARGUMENT')
    }
    const file = mockDrive.update(String(params.id), await request.text())
    if (!file) return googleError(404, `File not found: ${String(params.id)}.`, 'NOT_FOUND')
    return HttpResponse.json(pick(file, parseFields(url.searchParams.get('fields'), false)))
  }),
]

const driveUrls = [`${DRIVE_API}/files`, `${DRIVE_API}/files/:id`, `${DRIVE_UPLOAD_API}/files`, `${DRIVE_UPLOAD_API}/files/:id`]

function failAllDrive(response: () => Response): HttpHandler[] {
  return driveUrls.map((url) => http.all(url, response))
}

/**
 * Failure scenarios as handler overrides. Use them in tests with
 * `server.use(...scenarioHandlers['drive-5xx'])`; the browser applies them for
 * `?mockScenario=`. `consent-denied` lives in the fake token client instead.
 */
export const scenarioHandlers: Record<Exclude<MockScenario, 'consent-denied'>, HttpHandler[]> = {
  'userinfo-fails': [http.get(USERINFO_URL, () => googleError(500, 'Internal error (mock).', 'INTERNAL'))],
  'drive-5xx': failAllDrive(() => googleError(503, 'Backend Error (mock).', 'UNAVAILABLE')),
  'drive-401': failAllDrive(unauthorized),
  // Another device writes the file just before every version check (FR-019),
  // so the version this device last saw is always out of date.
  conflict: [
    http.get(`${DRIVE_API}/files/:id`, ({ request, params }) => {
      const url = new URL(request.url)
      if (url.searchParams.get('alt') !== 'media' && url.searchParams.get('fields')?.includes('version')) {
        mockDrive.touchFromAnotherDevice(String(params.id))
      }
      return undefined // fall through to the normal handler
    }),
  ],
}
