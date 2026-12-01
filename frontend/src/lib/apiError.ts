import { ApiError } from '../services/apiClient'

export function apiErrorStatus(error: unknown): number | null {
  return error instanceof ApiError ? error.status : null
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
    return error.message
  }
  return error instanceof Error ? error.message : fallback
}
