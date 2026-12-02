import type { SavePlaceInput, SavedPlace, SavedPlacesResponse } from '../types/saved'
import { apiRequest } from './apiClient'

/** `GET /api/v1/saved-places` — requires a Supabase access token. */
export function listSavedPlaces(
  accessToken: string,
  signal?: AbortSignal,
): Promise<SavedPlacesResponse> {
  return apiRequest<SavedPlacesResponse>('/api/v1/saved-places', {
    accessToken,
    signal,
  })
}

/** `POST /api/v1/saved-places` — ownership comes from the token, never the body. */
export function savePlace(accessToken: string, input: SavePlaceInput): Promise<SavedPlace> {
  return apiRequest<SavedPlace>('/api/v1/saved-places', {
    method: 'POST',
    accessToken,
    body: input,
  })
}

/** `DELETE /api/v1/saved-places/{placeId}`. */
export function removeSavedPlace(accessToken: string, placeId: string): Promise<void> {
  return apiRequest<void>(`/api/v1/saved-places/${encodeURIComponent(placeId)}`, {
    method: 'DELETE',
    accessToken,
  })
}
