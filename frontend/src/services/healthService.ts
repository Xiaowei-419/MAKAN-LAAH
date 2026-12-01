import { API_BASE_URL } from '../lib/env'
import type { HealthResponse } from '../types/health'

export async function fetchHealth(signal?: AbortSignal): Promise<HealthResponse> {
  const response = await fetch(`${API_BASE_URL}/api/v1/health`, {
    headers: { Accept: 'application/json' },
    signal,
  })

  if (!response.ok) {
    throw new Error(`API responded with ${response.status}`)
  }

  return (await response.json()) as HealthResponse
}
