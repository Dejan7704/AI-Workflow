import type { ReactNode } from 'react'
import { useAuth } from '../../state/AuthProvider'

/**
 * Renders its children only while someone is signed in. Every app view
 * (inventory, summary, settings) goes inside, so signing out removes all
 * of it from the DOM (AC 1, AC 5).
 */
export function SignedIn({ children }: { children: ReactNode }) {
  const { status, account } = useAuth()
  return status === 'signed-in' && account ? <>{children}</> : null
}
