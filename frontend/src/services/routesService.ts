import type { RouteComparisonResponse, TransportMode } from '../types/transport'
import { apiRequest } from './apiClient'

export interface RouteComparisonParams {
  originLat: number
  originLng: number
  destLat: number
  destLng: number
  modes?: TransportMode[]
}

/** `POST /api/v1/routes/compare` — public. */
export function compareRoutes(
  params: RouteComparisonParams,
  signal?: AbortSignal,
): Promise<RouteComparisonResponse> {
  return apiRequest<RouteComparisonResponse>('/api/v1/routes/compare', {
    method: 'POST',
    signal,
    body: {
      origin: { lat: params.originLat, lng: params.originLng },
      destination: { lat: params.destLat, lng: params.destLng },
      modes: params.modes,
    },
  })
}
