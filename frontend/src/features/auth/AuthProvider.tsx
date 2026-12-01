import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { getSupabase, isSupabaseConfigured } from '../../lib/supabase'
import { signInWithEmail, signOutUser, signUpWithEmail } from '../../services/authService'
import { AuthContext, type AuthContextValue } from './authContext'

/**
 * Owns the Supabase Auth session. Guest browsing works even when Supabase is
 * not configured: `configured` is false and the auth pages show setup steps.
 */
export default function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(isSupabaseConfigured)

  useEffect(() => {
    if (!isSupabaseConfigured) {
      return
    }

    const supabase = getSupabase()
    let active = true

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (active) {
          setSession(data.session)
          setLoading(false)
        }
      })
      .catch(() => {
        if (active) {
          setLoading(false)
        }
      })

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      setLoading(false)
    })

    return () => {
      active = false
      subscription.subscription.unsubscribe()
    }
  }, [])

  const signIn = useCallback(async (email: string, password: string) => {
    const nextSession = await signInWithEmail(email, password)
    setSession(nextSession)
  }, [])

  const signUp = useCallback(async (email: string, password: string) => {
    const result = await signUpWithEmail(email, password)
    setSession(result.session)
    return { needsEmailConfirmation: result.needsEmailConfirmation }
  }, [])

  const signOut = useCallback(async () => {
    await signOutUser()
    setSession(null)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      configured: isSupabaseConfigured,
      loading,
      session,
      user: session?.user ?? null,
      accessToken: session?.access_token ?? null,
      signIn,
      signUp,
      signOut,
    }),
    [loading, session, signIn, signUp, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
