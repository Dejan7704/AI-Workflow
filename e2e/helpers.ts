import { expect, type Page } from '@playwright/test'

/**
 * MSW's service worker (mock mode only) keeps the ids of its browser tabs in one
 * Cache API entry so it survives a worker restart. That entry is allowed, but
 * only if it holds nothing but tab ids (S-000 AC 12). Everything else must be
 * empty.
 */
const MSW_CLIENTS_CACHE = /^msw:active-clients:/

export async function browserStorage(page: Page) {
  const inPage = await page.evaluate(async () => {
    const cacheNames = await caches.keys()
    const mswEntries: string[] = []
    for (const name of cacheNames.filter((n) => n.startsWith('msw:active-clients:'))) {
      const cache = await caches.open(name)
      for (const request of await cache.keys()) {
        const response = await cache.match(request)
        mswEntries.push(`${new URL(request.url).pathname} ${await response!.text()}`)
      }
    }
    return {
      localStorage: localStorage.length,
      sessionStorage: sessionStorage.length,
      indexedDB: (await indexedDB.databases()).map((db) => db.name),
      cacheApi: cacheNames,
      mswEntries,
      documentCookie: document.cookie,
    }
  })
  return { ...inPage, cookies: await page.context().cookies() }
}

/** Asserts browser storage is empty apart from MSW's tab-id list, and that none of `forbidden` appears anywhere in it. */
export async function expectNoAppStorage(page: Page, forbidden: string[] = []) {
  const storage = await browserStorage(page)
  expect(storage.localStorage).toBe(0)
  expect(storage.sessionStorage).toBe(0)
  expect(storage.indexedDB).toEqual([])
  expect(storage.documentCookie).toBe('')
  expect(storage.cookies).toEqual([])
  expect(storage.cacheApi.every((name) => MSW_CLIENTS_CACHE.test(name)), storage.cacheApi.join()).toBe(true)
  for (const entry of storage.mswEntries) {
    const [path, body] = [entry.slice(0, entry.indexOf(' ')), entry.slice(entry.indexOf(' ') + 1)]
    expect(path).toBe('/__msw__/active-clients')
    const ids = JSON.parse(body) as unknown[]
    expect(ids.every((id) => typeof id === 'string' && /^[0-9a-f-]{36}$/i.test(id)), body).toBe(true)
  }
  const everything = JSON.stringify(storage)
  for (const text of forbidden) expect(everything).not.toContain(text)
}

export async function signIn(page: Page) {
  await page.getByRole('button', { name: 'Sign in with Google' }).click()
  await expect(page.getByRole('banner')).toContainText('Signed in as owner@example.test')
}
