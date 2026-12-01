import { createContext } from 'react'
import type { Session, User } from '@supabase/supabase-js'

export interface SignUpOutcome {
  needsEmailConfirmation: boolean
}

export interface AuthContextValue {
  configured: boolean
  loading: boolean
  session: Session | null
  user: User | null
  accessToken: string | null
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string) => Promise<SignUpOutcome>
  signOut: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
