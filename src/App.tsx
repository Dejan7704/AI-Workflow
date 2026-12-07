import { AccountHeader } from './features/auth/AccountHeader'
import { SignedIn } from './features/auth/SignedIn'
import { SignInScreen } from './features/auth/SignInScreen'
import { AuthProvider, useAuth } from './state/AuthProvider'

interface AppProps {
  /** Problems with `?seed=` or `?mockScenario=` in mock Google mode. */
  mockErrors?: readonly string[]
}

export function App({ mockErrors = [] }: AppProps) {
  return (
    <AuthProvider>
      <Shell mockErrors={mockErrors} />
    </AuthProvider>
  )
}

function Shell({ mockErrors }: { mockErrors: readonly string[] }) {
  const { status } = useAuth()

  return (
    <div className="min-h-screen text-slate-900">
      <AccountHeader />
      <main className="mx-auto max-w-2xl p-4">
        {mockErrors.length > 0 && (
          <div role="alert" className="rounded border border-red-700 bg-red-50 p-3 text-red-900">
            <p className="font-semibold">Mock Google mode problem</p>
            <ul className="mt-1 list-disc pl-5">
              {mockErrors.map((message) => (
                <li key={message}>{message}</li>
              ))}
            </ul>
          </div>
        )}
        {status === 'signed-in' ? (
          <SignedIn>
            <MainView />
          </SignedIn>
        ) : (
          <SignInScreen />
        )}
      </main>
    </div>
  )
}

/** Placeholder until the inventory list arrives (S-003). */
function MainView() {
  return (
    <section aria-labelledby="main-heading" className="mt-6">
      <h1 id="main-heading" className="text-2xl font-semibold">
        Service Migration Tracker
      </h1>
      <p className="mt-2">You're signed in. Your inventory will appear here.</p>
    </section>
  )
}
