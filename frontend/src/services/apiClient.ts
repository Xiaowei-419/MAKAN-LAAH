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
 * Generous timeout that still covers a Render free-tier cold start (~50 s).
 * Beyond this the request is aborted and surfaced as a timeout error.
 */
const REQUEST_TIMEOUT_MS = 90_000

/** Retry once, after a short pause, for temporary failures only. */
const RETRY_DELAY_MS = 1_500
const RETRYABLE_STATUS = new Set([502, 503, 504])

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, ms)
    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(timer)
        const reason = signal.reason instanceof Error ? signal.reason : new Error('Aborted')
        reject(reason)
      },
      { once: true },
    )
  })
}

function combineSignals(external: AbortSignal | undefined, timeoutMs: number) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(new TimeoutError()), timeoutMs)
  const onAbort = () => {
    clearTimeout(timer)
    const reason = external?.reason instanceof Error ? external?.reason : new Error('Aborted')
    controller.abort(reason)
  }
  if (external) {
    if (external.aborted) {
      onAbort()
    } else {
      external.addEventListener('abort', onAbort, { once: true })
    }
  }
  return {
    signal: controller.signal,
    cleanup: () => clearTimeout(timer),
  }
}

/** Timeout marker so callers can tell "too slow" from "offline". */
export class TimeoutError extends Error {
  constructor() {
    super('The request timed out.')
    this.name = 'TimeoutError'
  }
}

function isAbortLike(error: unknown): boolean {
  return error instanceof Error && (error.name === 'AbortError' || error.name === 'TimeoutError')
}

/**
 * The only place the frontend calls fetch. Adds JSON headers, an optional
 * Supabase bearer token, and maps every failure to an `ApiError`.
 *
 * GET requests get exactly one automatic retry for temporary failures
 * (network drop, 502/503/504) — enough to bridge a Render cold start,
 * never an endless loop. Non-GET verbs are never retried automatically
 * because a repeat could duplicate a server-side action.
 */
export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const method = options.method ?? 'GET'
  if (method === 'GET') {
    try {
      return await requestOnce<T>(path, options)
    } catch (error) {
      const retryable =
        (error instanceof ApiError && RETRYABLE_STATUS.has(error.status)) ||
        error instanceof TimeoutError ||
        (error instanceof ApiError && error.status === 0)
      if (!retryable || isAbortLike(error) || options.signal?.aborted) {
        throw error
      }
      await sleep(RETRY_DELAY_MS, options.signal)
      return requestOnce<T>(path, options)
    }
  }
  return requestOnce<T>(path, options)
}

async function requestOnce<T>(path: string, options: RequestOptions): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' }

  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }
  if (options.accessToken) {
    headers.Authorization = `Bearer ${options.accessToken}`
  }

  const { signal, cleanup } = combineSignals(options.signal, REQUEST_TIMEOUT_MS)

  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      signal,
    })
  } catch (error) {
    if (error instanceof Error && (error.name === 'AbortError' || error.name === 'TimeoutError')) {
      if (error instanceof TimeoutError) {
        throw error
      }
      // Distinguish a caller cancellation from our own timeout: our timeout
      // aborts the combined controller with a TimeoutError reason, which some
      // fetch implementations surface as AbortError without the reason.
      if (options.signal?.aborted) {
        throw error
      }
      throw new TimeoutError()
    }
    throw new ApiError(
      0,
      'Could not reach the MAKAN LAAH API. Check that the backend is running.',
      'NETWORK_ERROR',
    )
  } finally {
    cleanup()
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
