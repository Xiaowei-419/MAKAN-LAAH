export interface HealthResponse {
  status: string
  service: string
  version: string
  timestamp: string
}

export type HealthState =
  | { status: 'checking' }
  | { status: 'online'; data: HealthResponse }
  | { status: 'offline'; reason: string }
