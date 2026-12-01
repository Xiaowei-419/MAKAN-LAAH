import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL ?? '').trim()
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim()

function looksLikePlaceholder(value: string): boolean {
  const upper = value.toUpperCase()
  return (
    upper.includes('YOUR-PROJECT-REF') ||
    upper.includes('YOUR-SUPABASE') ||
    upper.includes('YOUR_PROJECT') ||
    upper.includes('CHANGEME') ||
    upper.includes('REPLACE_ME')
  )
}

/**
 * True only when real-looking Supabase values are present. The anon key is safe
 * to ship to the browser; the service-role key must never appear here.
 */
export const isSupabaseConfigured =
  supabaseUrl.startsWith('https://') &&
  supabaseAnonKey.length > 20 &&
  !looksLikePlaceholder(supabaseUrl) &&
  !looksLikePlaceholder(supabaseAnonKey)

let client: SupabaseClient | null = null

export function getSupabase(): SupabaseClient {
  if (!isSupabaseConfigured) {
    throw new Error(
      'Supabase Auth is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to frontend/.env.local.',
    )
  }
  if (!client) {
    client = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  }
  return client
}
