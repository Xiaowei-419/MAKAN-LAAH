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

/** Planned `GET /api/places/nearby` — public in Phase 7. */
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

  return apiRequest<NearbySearchResponse>(`/api/places/nearby${query}`, { signal })
}

/** Planned `GET /api/places/{placeId}` — public in Phase 7. */
export async function fetchPlaceDetails(
  placeId: string,
  signal?: AbortSignal,
): Promise<PlaceDetails> {
  return apiRequest<PlaceDetails>(`/api/places/${encodeURIComponent(placeId)}`, { signal })
}
