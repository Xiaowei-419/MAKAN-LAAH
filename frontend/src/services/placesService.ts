import { getCached, setCached } from '../lib/responseCache'
import { buildQuery } from '../lib/query'
import type { NearbySearchResponse, PlaceDetails } from '../types/place'
import type { TransportMode } from '../types/transport'
import { apiRequest } from './apiClient'

export interface NearbySearchParams {
  lat: number
  lng: number
  radiusMeters?: number
  budget?: number | null
  category?: string | null
  openNow?: boolean
  transport?: TransportMode
}

/**
 * Public `GET /api/v1/places/nearby` (guest discovery).
 *
 * Each search bills one Google Places nearby query server-side, so the same
 * filters within a session reuse the previous response for a few minutes.
 * Only successful responses are cached, so an error is always retried for real.
 */
export async function searchNearby(
  params: NearbySearchParams,
  signal?: AbortSignal,
): Promise<NearbySearchResponse> {
  const query = buildQuery({
    lat: params.lat,
    lng: params.lng,
    radiusMeters: params.radiusMeters,
    budget: params.budget,
    category: params.category,
    openNow: params.openNow,
    transport: params.transport,
  })

  const cached = getCached<NearbySearchResponse>('nearby', query)
  if (cached) {
    return cached
  }

  const data = await apiRequest<NearbySearchResponse>(`/api/v1/places/nearby${query}`, { signal })
  setCached('nearby', query, data)
  return data
}

/** Public `GET /api/v1/places/{placeId}` (curated details). */
export async function fetchPlaceDetails(
  placeId: string,
  signal?: AbortSignal,
): Promise<PlaceDetails> {
  const cached = getCached<PlaceDetails>('place-details', placeId)
  if (cached) {
    return cached
  }

  const data = await apiRequest<PlaceDetails>(
    `/api/v1/places/${encodeURIComponent(placeId)}`,
    { signal },
  )
  setCached('place-details', placeId, data)
  return data
}
