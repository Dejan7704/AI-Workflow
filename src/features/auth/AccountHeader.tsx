import { googleMode } from '../../google/config'
import { useAuth } from '../../state/AuthProvider'

/** Shown on every signed-in screen (AC 3), with the mock badge in mock mode (AC 9). */
export function AccountHeader() {
  const { account, signOut } = useAuth()
  if (!account) return null

  return (
    <header className="border-b border-slate-300 bg-slate-50">
      <div className="mx-auto flex max-w-2xl flex-wrap items-center gap-x-4 gap-y-2 p-4">
        <p className="font-semibold">Service Migration Tracker</p>
        <p className="min-w-0 break-all">
          Signed in as <strong>{account.email}</strong>
        </p>
        {googleMode === 'mock' && (
          <p className="rounded border border-amber-700 bg-amber-100 px-2 py-0.5 text-sm font-medium text-amber-900">
            Mock mode — not saved to Google
          </p>
        )}
        <button
          type="button"
          onClick={signOut}
          className="ml-auto rounded border border-slate-500 px-3 py-1 hover:bg-slate-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900"
        >
          Sign out
        </button>
      </div>
    </header>
  )
}
