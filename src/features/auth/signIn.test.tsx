import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { App } from '../../App'
import { getAccessToken } from '../../google/auth'
import type { TokenClientConfig } from '../../google/gisTypes'
import { fakeOauth2 } from '../../google/mock/fakeTokenClient'
import { scenarioHandlers } from '../../google/mock/handlers'
import { setMockScenario } from '../../google/mock/scenario'
import { AuthProvider } from '../../state/AuthProvider'
import { axe } from '../../test/axe'
import { server } from '../../test/server'
import { AccountHeader } from './AccountHeader'
import { SignedIn } from './SignedIn'
import { SignInScreen } from './SignInScreen'

// Tests are named with the TC ids from docs/test-plans/S-001-google-sign-in.md.

async function signInButton() {
  const button = await screen.findByRole('button', { name: 'Sign in with Google' })
  await waitFor(() => expect(button).toBeEnabled())
  return button
}

async function signInThroughUi(user = userEvent.setup()) {
  await user.click(await signInButton())
  await screen.findByText('Signed in as', { exact: false })
  return user
}

/** Wraps the fake token client so tests can see token requests. */
function spyOnTokenRequests() {
  const requests = vi.fn()
  const original = fakeOauth2.initTokenClient.bind(fakeOauth2)
  vi.spyOn(fakeOauth2, 'initTokenClient').mockImplementation((config: TokenClientConfig) => {
    const client = original(config)
    return {
      requestAccessToken: (override) => {
        requests(override)
        client.requestAccessToken(override)
      },
    }
  })
  return requests
}

describe('S-001 AC 1: signed-out start', () => {
  it('TC-001: shows "Sign in with Google" and no app UI', async () => {
    render(<App />)
    await signInButton()
    expect(screen.queryByRole('banner')).not.toBeInTheDocument()
    expect(screen.queryByText(/Signed in as/)).not.toBeInTheDocument()
    expect(screen.queryByText(/inventory will appear here/i)).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Sign out' })).not.toBeInTheDocument()
  })

  it('TC-002: makes no token request and no Google network call until the click', async () => {
    const requests = spyOnTokenRequests()
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
    const user = userEvent.setup()
    render(<App />)
    const button = await signInButton()

    expect(requests).not.toHaveBeenCalled()
    expect(fetchSpy).not.toHaveBeenCalled()

    await user.click(button)
    await screen.findByText('Signed in as', { exact: false })
    expect(requests).toHaveBeenCalledTimes(1)
  })
})

describe('S-001 AC 3: signed-in account is shown', () => {
  it('TC-004: the header shows "Signed in as owner@example.test"', async () => {
    render(<App />)
    await signInThroughUi()
    const header = screen.getByRole('banner')
    expect(header).toHaveTextContent('Signed in as owner@example.test')
    expect(screen.getByText(/inventory will appear here/i)).toBeInTheDocument()
  })
})

describe('S-001 AC 5: sign-out', () => {
  it('TC-006: revokes the token, clears it and shows the sign-in button again', async () => {
    const revoke = vi.spyOn(fakeOauth2, 'revoke')
    render(<App />)
    const user = await signInThroughUi()
    const token = getAccessToken()
    expect(token).toMatch(/^mock-token-/)

    await user.click(screen.getByRole('button', { name: 'Sign out' }))

    expect(revoke).toHaveBeenCalledWith(token, expect.any(Function))
    expect(getAccessToken()).toBeNull()
    expect(await signInButton()).toBeVisible()
    expect(screen.queryByRole('banner')).not.toBeInTheDocument()
  })

  it('TC-006: no service name or username remains in the DOM after sign-out (fixture data)', async () => {
    render(
      <AuthProvider>
        <AccountHeader />
        <SignedIn>
          <ul aria-label="Services">
            <li>Example Bank — me@example.com</li>
            <li>Example Gym — member-123</li>
          </ul>
        </SignedIn>
        <SignInScreen />
      </AuthProvider>,
    )
    const user = await signInThroughUi()
    expect(screen.getByRole('list', { name: 'Services' })).toHaveTextContent('Example Bank')

    await user.click(screen.getByRole('button', { name: 'Sign out' }))

    await signInButton()
    for (const text of ['Example Bank', 'me@example.com', 'Example Gym', 'member-123', 'owner@example.test']) {
      expect(document.body).not.toHaveTextContent(text)
    }
  })
})

describe('S-001 AC 6 / AC 8: sign-in failures', () => {
  it('TC-008: consent refused (access_denied) shows a readable error and stays signed out', async () => {
    setMockScenario('consent-denied')
    const user = userEvent.setup()
    render(<App />)
    await user.click(await signInButton())

    expect(await screen.findByRole('alert')).toHaveTextContent('Sign-in was cancelled')
    expect(screen.queryByRole('banner')).not.toBeInTheDocument()
    expect(getAccessToken()).toBeNull()
    expect(await signInButton()).toBeEnabled()
  })

  it('TC-008: consent pop-up closed (error_callback) shows a readable error and stays signed out', async () => {
    vi.spyOn(fakeOauth2, 'initTokenClient').mockImplementation((config: TokenClientConfig) => ({
      requestAccessToken: () => queueMicrotask(() => config.error_callback?.({ type: 'popup_closed' })),
    }))
    const user = userEvent.setup()
    render(<App />)
    await user.click(await signInButton())

    expect(await screen.findByRole('alert')).toHaveTextContent('Sign-in was cancelled')
    expect(screen.queryByRole('banner')).not.toBeInTheDocument()
    expect(getAccessToken()).toBeNull()
  })

  it('TC-008: a blocked pop-up gets its own message', async () => {
    vi.spyOn(fakeOauth2, 'initTokenClient').mockImplementation((config: TokenClientConfig) => ({
      requestAccessToken: () => queueMicrotask(() => config.error_callback?.({ type: 'popup_failed_to_open' })),
    }))
    const user = userEvent.setup()
    render(<App />)
    await user.click(await signInButton())
    expect(await screen.findByRole('alert')).toHaveTextContent('Allow pop-ups')
  })

  it('TC-009: token granted but userinfo fails → error, signed out, token not kept', async () => {
    server.use(...scenarioHandlers['userinfo-fails'])
    const revoke = vi.spyOn(fakeOauth2, 'revoke')
    const user = userEvent.setup()
    render(<App />)
    await user.click(await signInButton())

    expect(await screen.findByRole('alert')).toHaveTextContent("couldn't read your account details")
    expect(screen.queryByRole('banner')).not.toBeInTheDocument()
    expect(getAccessToken()).toBeNull()
    expect(revoke).toHaveBeenCalledWith(expect.stringMatching(/^mock-token-/))
  })
})

describe('S-001 AC 9: mock mode is marked', () => {
  it('TC-012: the header shows "Mock mode — not saved to Google" next to "Signed in as …"', async () => {
    render(<App />)
    await signInThroughUi()
    const header = screen.getByRole('banner')
    expect(within(header).getByText('Mock mode — not saved to Google')).toBeVisible()
    expect(header).toHaveTextContent(/Signed in as owner@example\.test.*Mock mode — not saved to Google/)
  })
})

describe('S-001 AC 1 / AC 3: accessibility', () => {
  it('TC-014: no axe violations signed out and signed in; sign in and out work by keyboard', async () => {
    const user = userEvent.setup()
    const { container } = render(<App />)
    await signInButton()
    expect(await axe(container)).toHaveNoViolations()

    await user.tab()
    expect(screen.getByRole('button', { name: 'Sign in with Google' })).toHaveFocus()
    await user.keyboard('{Enter}')
    await screen.findByText('Signed in as', { exact: false })
    expect(await axe(container)).toHaveNoViolations()

    await user.tab()
    expect(screen.getByRole('button', { name: 'Sign out' })).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(await signInButton()).toBeVisible()
  })
})
