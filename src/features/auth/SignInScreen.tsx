import { useAuth } from '../../state/AuthProvider'

/** Shown whenever nobody is signed in (AC 1). No app data is rendered here. */
export function SignInScreen() {
  const { status, error, signIn } = useAuth()
  const busy = status === 'loading' || status === 'signing-in'

  return (
    <section aria-labelledby="sign-in-heading" className="mt-6">
      <h1 id="sign-in-heading" className="text-2xl font-semibold">
        Service Migration Tracker
      </h1>
      <p className="mt-2">
        Sign in with your <strong>private</strong> Google account. Your inventory is saved in that account's Google
        Drive.
      </p>
      {error && (
        <p role="alert" className="mt-4 rounded border border-red-700 bg-red-50 p-3 text-red-900">
          {error}
        </p>
      )}
      <button
        type="button"
        onClick={signIn}
        disabled={busy}
        className="mt-4 rounded bg-blue-700 px-4 py-2 font-medium text-white hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900 disabled:opacity-60"
      >
        Sign in with Google
      </button>
      {status === 'signing-in' && (
        <p role="status" className="mt-2">
          Waiting for Google…
        </p>
      )}
    </section>
  )
}
