import { API_BASE_URL } from '../lib/env'

/** A failed API call. `status` is 0 when the backend could not be reached. */
export class ApiError extends Error {
  readonly status: number
  readonly code?: string

  constructor(status: number, message: string, code?: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
  accessToken?: string
  signal?: AbortSignal
}

interface ProblemBody {
  message?: string
  error?: string
  code?: string
}

/**
 * The only place the frontend calls fetch. Adds JSON headers, an optional
 * Supabase bearer token, and maps every failure to an `ApiError`.
 */
export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' }

  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }
  if (options.accessToken) {
    headers.Authorization = `Bearer ${options.accessToken}`
  }

  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: options.signal,
    })
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw error
    }
    throw new ApiError(
      0,
      'Could not reach the MAKAN LAAH API. Check that the backend is running.',
      'NETWORK_ERROR',
    )
  }

  if (!response.ok) {
    let message = `The API responded with status ${response.status}.`
    let code: string | undefined

    try {
      const problem = (await response.json()) as ProblemBody
      message = problem.message ?? problem.error ?? message
      code = problem.code
    } catch {
      // Some errors (including the current default-deny 403) have no JSON body.
    }

    throw new ApiError(response.status, message, code)
  }

  if (response.status === 204) {
    return undefined as T
  }

  const text = await response.text()
  if (!text) {
    return undefined as T
  }
  return JSON.parse(text) as T
}
