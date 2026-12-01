import { buildQuery } from '../lib/query'
import type { RouteComparisonResponse } from '../types/transport'
import { apiRequest } from './apiClient'

export interface RouteComparisonParams {
  originLat: number
  originLng: number
  destLat: number
  destLng: number
}

/** Planned `GET /api/routes/compare` — public in Phase 8. */
export async function compareRoutes(
  params: RouteComparisonParams,
  signal?: AbortSignal,
): Promise<RouteComparisonResponse> {
  const query = buildQuery({
    originLat: params.originLat,
    originLng: params.originLng,
    destLat: params.destLat,
    destLng: params.destLng,
  })

  return apiRequest<RouteComparisonResponse>(`/api/routes/compare${query}`, { signal })
}
