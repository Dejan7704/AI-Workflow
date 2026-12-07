import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { expectNoAppStorage, signIn } from './helpers'

// S-001 — tests are named with the TC ids from docs/test-plans/S-001-google-sign-in.md.
// Runs against `vite preview` of the mock build, so the build-time CSP is active.

const signInButton = (page: Page) => page.getByRole('button', { name: 'Sign in with Google' })

/** The CSP code block in architecture.md → Security / auth. */
function architectureCsp(): string {
  const doc = readFileSync(path.resolve(process.cwd(), 'docs/architecture.md'), 'utf8')
  const block = /```[^\n]*\n\s*(default-src[\s\S]*?)```/.exec(doc)?.[1]
  if (!block) throw new Error('CSP block not found in docs/architecture.md')
  return block
}

const normaliseCsp = (policy: string) =>
  policy
    .split(';')
    .map((d) => d.trim().replace(/\s+/g, ' '))
    .filter(Boolean)
    .sort()

async function blockingAxeViolations(page: Page) {
  const results = await new AxeBuilder({ page }).analyze()
  return results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
}

test.describe('S-001 sign-in (mock build on vite preview)', () => {
  test('TC-015 smoke: the app loads and shows the sign-in button', async ({ page }) => {
    await page.goto('/')
    await expect(signInButton(page)).toBeEnabled()
  })

  test('TC-005: after sign-in no browser storage holds the access token', async ({ page }) => {
    await page.goto('/')
    await signIn(page)
    await expectNoAppStorage(page, ['mock-token-', 'access_token'])
  })

  test('TC-007: after sign-out the sign-in button is back, no account or data is in the DOM, storage is empty', async ({
    page,
  }) => {
    await page.goto('/?seed=sample')
    await signIn(page)
    await page.getByRole('button', { name: 'Sign out' }).click()

    await expect(signInButton(page)).toBeVisible()
    await expect(page.getByRole('banner')).toHaveCount(0)
    const text = await page.locator('body').innerText()
    for (const value of ['owner@example.test', 'Example Bank', 'me@example.com', 'member-123']) {
      expect(text).not.toContain(value)
    }
    await expectNoAppStorage(page, ['mock-token-', 'owner@example.test', 'Example Bank'])
  })

  test('TC-010: the CSP in the built page equals the policy in architecture.md', async ({ page }) => {
    await page.goto('/')
    const meta = await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content')
    expect(meta).not.toBeNull()
    expect(normaliseCsp(meta!)).toEqual(normaliseCsp(architectureCsp()))
  })

  test('TC-011: only same-origin scripts load and no CSP violation fires during sign-in and sign-out', async ({
    page,
    baseURL,
  }) => {
    await page.addInitScript(() => {
      const violations: string[] = []
      ;(window as unknown as { __cspViolations: string[] }).__cspViolations = violations
      document.addEventListener('securitypolicyviolation', (e) => violations.push(`${e.violatedDirective} ${e.blockedURI}`))
    })
    const scripts: string[] = []
    page.on('request', (request) => {
      if (request.resourceType() === 'script') scripts.push(request.url())
    })

    await page.goto('/')
    await signIn(page)
    await page.getByRole('button', { name: 'Sign out' }).click()
    await expect(signInButton(page)).toBeVisible()

    const origin = new URL(baseURL!).origin
    expect(scripts.length).toBeGreaterThan(0)
    expect(scripts.filter((url) => new URL(url).origin !== origin)).toEqual([])
    expect(await page.evaluate(() => (window as unknown as { __cspViolations: string[] }).__cspViolations)).toEqual([])
  })

  test('TC-014: no serious or critical axe violations signed out and signed in', async ({ page }) => {
    await page.goto('/')
    await expect(signInButton(page)).toBeEnabled()
    expect(await blockingAxeViolations(page)).toEqual([])

    await signIn(page)
    await expect(page.getByText('Mock mode — not saved to Google')).toBeVisible()
    expect(await blockingAxeViolations(page)).toEqual([])
  })

  test('TC-008 (browser): ?mockScenario=consent-denied shows the error and stays signed out', async ({ page }) => {
    await page.goto('/?mockScenario=consent-denied')
    await signInButton(page).click()
    await expect(page.getByRole('alert')).toContainText('Sign-in was cancelled')
    await expect(page.getByRole('banner')).toHaveCount(0)
  })
})
