import { GOOGLE_SCOPES } from '../google/config'
import type { TokenResponse } from '../google/gisTypes'
import { fakeOauth2 } from '../google/mock/fakeTokenClient'

/** Test helper: gets a token from the fake token client, as the app will. */
export function requestMockToken(): Promise<TokenResponse> {
  return new Promise((resolve) => {
    fakeOauth2
      .initTokenClient({ client_id: 'test-client', scope: GOOGLE_SCOPES.join(' '), callback: resolve })
      .requestAccessToken()
  })
}

export function bearer(token: string): HeadersInit {
  return { Authorization: `Bearer ${token}` }
}

/** Builds a Drive `multipart/related` create body, as `google/drive.ts` will. */
export function multipartBody(metadata: object, content: string, boundary = 'mock-boundary') {
  const body =
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n` +
    `--${boundary}\r\nContent-Type: application/json\r\n\r\n${content}\r\n--${boundary}--`
  return { body, contentType: `multipart/related; boundary=${boundary}` }
}
