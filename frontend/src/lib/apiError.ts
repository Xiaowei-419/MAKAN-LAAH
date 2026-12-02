import { ApiError } from '../services/apiClient'

export function apiErrorStatus(error: unknown): number | null {
  return error instanceof ApiError ? error.status : null
}

/** Stable machine-readable code from the API error envelope, when present. */
export function apiErrorCode(error: unknown): string | null {
  return error instanceof ApiError ? (error.code ?? null) : null
}

/** One friendly sentence per class of failure, for state panels and alerts. */
export function friendlyApiError(error: unknown, fallback: string): string {
  if (error instanceof ApiError) {
    if (error.status === 0) {
      return 'Could not reach the MAKAN LAAH API. Check that the backend is running.'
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
