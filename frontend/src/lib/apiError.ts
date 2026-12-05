import { ApiError, TimeoutError } from '../services/apiClient'

export function apiErrorStatus(error: unknown): number | null {
  return error instanceof ApiError ? error.status : null
}

/** Stable machine-readable code from the API error envelope, when present. */
export function apiErrorCode(error: unknown): string | null {
  return error instanceof ApiError ? (error.code ?? null) : null
}

/** True when the failure looks like the backend was still waking up. */
export function isColdStartLike(error: unknown): boolean {
  return (
    error instanceof TimeoutError ||
    (error instanceof ApiError && (error.status === 0 || error.status === 502))
  )
}

/** One friendly sentence per class of failure, for state panels and alerts. */
export function friendlyApiError(error: unknown, fallback: string): string {
  if (error instanceof TimeoutError) {
    return 'The request took too long — the backend may still be waking up. Please try again in a moment.'
  }
  if (error instanceof ApiError) {
    if (error.status === 0) {
      return 'Could not reach the MAKAN LAAH API. It may be waking up from sleep — please try again in a moment.'
    }
    if (error.status === 401) {
      return 'Your session has expired. Please log in again.'
    }
    if (error.status === 403) {
      return 'This API endpoint is not open yet.'
    }
    if (error.status === 404) {
      return 'The requested item could not be found.'
    }
    if (error.status === 429) {
      return 'The map data provider is rate-limiting us right now. Please wait a moment and try again.'
    }
    if (error.status === 502) {
      return 'The restaurant data provider is unavailable right now. Please try again shortly.'
    }
    if (error.status === 503) {
      return 'Live restaurant data is not configured on this server yet.'
    }
    return error.message
  }
  return error instanceof Error ? error.message : fallback
}
