import type { UpdatePreferencesInput, UserPreferences } from '../types/preferences'
import { apiRequest } from './apiClient'

/** `GET /api/v1/preferences` — requires a Supabase access token. */
export function getPreferences(
  accessToken: string,
  signal?: AbortSignal,
): Promise<UserPreferences> {
  return apiRequest<UserPreferences>('/api/v1/preferences', {
    accessToken,
    signal,
  })
}

/** `PUT /api/v1/preferences` — ownership comes from the token, never the body. */
export function updatePreferences(
  accessToken: string,
  input: UpdatePreferencesInput,
): Promise<UserPreferences> {
  return apiRequest<UserPreferences>('/api/v1/preferences', {
    method: 'PUT',
    accessToken,
    body: input,
  })
}
