import { getCached, setCached } from '../lib/responseCache'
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
 *
 * Each recommendation bills one Places Details call plus up to three Routes
 * calls server-side, so identical requests within a session are served from a
 * short-lived cache. A retry after an error bypasses the cache by design:
 * only successful responses are cached.
 */
export async function fetchRecommendation(
  params: RecommendationParams,
  signal?: AbortSignal,
): Promise<PlaceRecommendation> {
  const cacheId = [
    params.placeId,
    params.origin ? `${params.origin.lat},${params.origin.lng}` : 'no-origin',
    params.budget ?? 'any',
    params.category ?? 'any',
    params.radiusMeters ?? 'any',
    (params.modes ?? []).slice().sort().join('+'),
  ].join('|')

  const cached = getCached<PlaceRecommendation>('recommendation', cacheId)
  if (cached) {
    return cached
  }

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

  const data = await apiRequest<PlaceRecommendation>('/api/v1/recommendations', {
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

  setCached('recommendation', cacheId, data)
  return data
}
