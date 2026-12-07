import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { expectNoAppStorage } from './helpers'

// Runs against `vite preview` of the mock build (playwright.config.mts).

/** Uses the fake GIS + MSW worker from inside the page, as the app will. */
async function callMockGoogle(page: Page) {
  return page.evaluate(async () => {
    const oauth2 = window.google!.accounts.oauth2
    const token = await new Promise<string>((resolve) =>
      oauth2
        .initTokenClient({ client_id: 'e2e', scope: 'openid email', callback: (r) => resolve(r.access_token) })
        .requestAccessToken(),
    )
    const auth = { Authorization: `Bearer ${token}` }
    const user = (await (await fetch('https://www.googleapis.com/oauth2/v3/userinfo', { headers: auth })).json()) as {
      email: string
    }
    const q = encodeURIComponent("name='service-migration-tracker.json' and trashed=false")
    const list = (await (
      await fetch(`https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,version)`, { headers: auth })
    ).json()) as { files: { id: string }[] }
    const first = list.files[0]
    const content = first
      ? ((await (await fetch(`https://www.googleapis.com/drive/v3/files/${first.id}?alt=media`, { headers: auth })).json()) as {
          services: unknown[]
        })
      : null
    return { token, email: user.email, fileCount: list.files.length, serviceCount: content?.services.length ?? null }
  })
}

test.describe('S-000 smoke (mock build on vite preview)', () => {
  test('AC 5: the placeholder page loads and has no serious or critical axe violations', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1, name: 'Service Migration Tracker' })).toBeVisible()
    await expect(page.getByRole('alert')).toHaveCount(0)

    const results = await new AxeBuilder({ page }).analyze()
    const blocking = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
    expect(blocking, JSON.stringify(blocking, null, 2)).toEqual([])
  })

  test('AC 12: nothing is written to browser storage (apart from MSW\'s tab-id list)', async ({ page }) => {
    await page.goto('/?seed=sample')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    const { token } = await callMockGoogle(page) // exercise token, userinfo and Drive reads
    await expectNoAppStorage(page, [token, 'Example'])
  })

  test('AC 6: userinfo is answered in the browser by MSW for a fake token', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    const result = await callMockGoogle(page)
    expect(result.token).toMatch(/^mock-token-/)
    expect(result.email).toBe('owner@example.test')
  })

  test('AC 8 + AC 9: ?seed= fills the in-memory Drive file, and a reload empties it', async ({ page }) => {
    await page.goto('/?seed=sample')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    expect(await callMockGoogle(page)).toMatchObject({ fileCount: 1, serviceCount: 3 })

    await page.goto('/') // reload without seed
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    expect(await callMockGoogle(page)).toMatchObject({ fileCount: 0 })
  })

  test('AC 9: an unknown seed fixture shows a visible error', async ({ page }) => {
    await page.goto('/?seed=no-such-fixture')
    await expect(page.getByRole('alert')).toContainText('Unknown seed fixture "no-such-fixture"')
  })

  test('AC 10: ?mockScenario=userinfo-fails makes userinfo fail in the browser', async ({ page }) => {
    await page.goto('/?mockScenario=userinfo-fails')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    const status = await page.evaluate(async () => {
      const token = await new Promise<string>((resolve) =>
        window
          .google!.accounts.oauth2.initTokenClient({ client_id: 'e2e', scope: 'openid', callback: (r) => resolve(r.access_token) })
          .requestAccessToken(),
      )
      return (await fetch('https://www.googleapis.com/oauth2/v3/userinfo', { headers: { Authorization: `Bearer ${token}` } })).status
    })
    expect(status).toBe(500)
  })
})
