import type { Coordinates } from '../types/location'
import type { PlaceRecommendation } from '../types/recommendation'
import type { TransportMode } from '../types/transport'
import { apiRequest } from './apiClient'

export interface RecommendationParams {
  placeId: string
  origin?: Coordinates | null
  budget?: number | null
  /** A single selected food type; the API accepts a list. */
  category?: string | null
  radiusMeters?: number | null
  modes?: TransportMode[]
}

/**
 * `POST /api/v1/recommendations` — public.
 *
 * The backend fetches real place details, computes real routes and returns the
 * deterministic score with its reasons. Guests do not need an account.
 */
export function fetchRecommendation(
  params: RecommendationParams,
  signal?: AbortSignal,
): Promise<PlaceRecommendation> {
  const preferences: Record<string, unknown> = {}
  if (params.budget !== null && params.budget !== undefined) {
    preferences.budget = params.budget
  }
  if (params.category) {
    preferences.foodTypes = [params.category]
  }
  if (params.radiusMeters !== null && params.radiusMeters !== undefined) {
    preferences.radiusMeters = params.radiusMeters
  }

  return apiRequest<PlaceRecommendation>('/api/v1/recommendations', {
    method: 'POST',
    signal,
    body: {
      placeId: params.placeId,
      origin: params.origin
        ? { lat: params.origin.lat, lng: params.origin.lng }
        : undefined,
      preferences: Object.keys(preferences).length > 0 ? preferences : undefined,
      modes: params.modes,
    },
  })
}
