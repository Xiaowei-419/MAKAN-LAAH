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

/** Public `GET /api/v1/places/nearby` (guest discovery). */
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

  return apiRequest<NearbySearchResponse>(`/api/v1/places/nearby${query}`, { signal })
}

/** Public `GET /api/v1/places/{placeId}` (curated details). */
export async function fetchPlaceDetails(
  placeId: string,
  signal?: AbortSignal,
): Promise<PlaceDetails> {
  return apiRequest<PlaceDetails>(`/api/v1/places/${encodeURIComponent(placeId)}`, { signal })
}
