import type {
  SavePlaceInput,
  SavedPlace,
  SavedPlacesResponse,
} from '../types/saved'
import { apiRequest } from './apiClient'

/**
 * Planned `GET /api/saved` — requires a Supabase access token (Phase 9).
 * Accepts either `{ results, count }` or a bare array so the UI is resilient to
 * a simple backend implementation of the same documented contract.
 */
export async function listSavedPlaces(
  accessToken: string,
  signal?: AbortSignal,
): Promise<SavedPlacesResponse> {
  const response = await apiRequest<SavedPlacesResponse | SavedPlace[]>('/api/saved', {
    accessToken,
    signal,
  })

  if (Array.isArray(response)) {
    return { results: response, count: response.length }
  }
  return response
}

/** Planned `POST /api/saved` — ownership comes from the token, never the body. */
export function savePlace(accessToken: string, input: SavePlaceInput): Promise<void> {
  return apiRequest<void>('/api/saved', {
    method: 'POST',
    accessToken,
    body: input,
  })
}

/** Planned `DELETE /api/saved/{placeId}`. */
export function removeSavedPlace(accessToken: string, placeId: string): Promise<void> {
  return apiRequest<void>(`/api/saved/${encodeURIComponent(placeId)}`, {
    method: 'DELETE',
    accessToken,
  })
}
