import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import * as auth from '../google/auth'

export type AuthStatus = 'loading' | 'signed-out' | 'signing-in' | 'signed-in'

interface AuthState {
  status: AuthStatus
  account: auth.GoogleAccount | null
  /** A readable message after a failed sign-in (AC 6, AC 8). */
  error: string | null
}

export interface AuthContextValue extends AuthState {
  signIn: () => void
  signOut: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

const errorMessage = (error: unknown) =>
  error instanceof auth.AuthError ? error.message : 'Google sign-in failed. Please try again.'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: 'loading', account: null, error: null })

  useEffect(() => {
    let active = true
    auth.initAuth().then(
      () => active && setState((s) => (s.status === 'loading' ? { ...s, status: 'signed-out' } : s)),
      (error: unknown) => active && setState({ status: 'signed-out', account: null, error: errorMessage(error) }),
    )
    return () => {
      active = false
    }
  }, [])

  const signIn = () => {
    setState({ status: 'signing-in', account: null, error: null })
    auth.signIn().then(
      (account) => setState({ status: 'signed-in', account, error: null }),
      (error: unknown) => setState({ status: 'signed-out', account: null, error: errorMessage(error) }),
    )
  }

  const signOut = () => {
    // Drop everything from the UI at once; revoking with Google finishes in the background.
    setState({ status: 'signed-out', account: null, error: null })
    void auth.signOut()
  }

  return <AuthContext.Provider value={{ ...state, signIn, signOut }}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside <AuthProvider>')
  return value
}
