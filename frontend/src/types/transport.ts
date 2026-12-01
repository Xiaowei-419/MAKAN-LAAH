export type TransportMode = 'WALK' | 'DRIVE' | 'TRANSIT'

export interface TransportRoute {
  mode: TransportMode
  available: boolean
  durationSeconds?: number | null
  distanceMeters?: number | null
  summary?: string | null
  message?: string | null
}

export interface RouteComparisonResponse {
  modes: TransportRoute[]
}
