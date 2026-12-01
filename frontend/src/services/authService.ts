import type { Session } from '@supabase/supabase-js'
import { getSupabase } from '../lib/supabase'

export interface SignUpResult {
  session: Session | null
  needsEmailConfirmation: boolean
}

export async function signInWithEmail(email: string, password: string): Promise<Session> {
  const { data, error } = await getSupabase().auth.signInWithPassword({ email, password })
  if (error) {
    throw new Error(error.message)
  }
  if (!data.session) {
    throw new Error('Sign-in succeeded but no session was returned. Try again.')
  }
  return data.session
}

export async function signUpWithEmail(email: string, password: string): Promise<SignUpResult> {
  const { data, error } = await getSupabase().auth.signUp({ email, password })
  if (error) {
    throw new Error(error.message)
  }
  return {
    session: data.session,
    needsEmailConfirmation: data.session === null,
  }
}

export async function signOutUser(): Promise<void> {
  const { error } = await getSupabase().auth.signOut()
  if (error) {
    throw new Error(error.message)
  }
}
