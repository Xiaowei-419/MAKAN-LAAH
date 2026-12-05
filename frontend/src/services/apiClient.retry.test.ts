import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError, apiRequest, TimeoutError } from './apiClient'

const realFetch = globalThis.fetch

afterEach(() => {
  globalThis.fetch = realFetch
  vi.restoreAllMocks()
})

function mockFetchSequence(responses: Array<Response | (() => Response)>) {
  let call = 0
  const fetchMock = vi.fn(async () => {
    const current = responses[Math.min(call, responses.length - 1)]
    call++
    return typeof current === 'function' ? current() : current
  })
  globalThis.fetch = fetchMock as unknown as typeof fetch
  return fetchMock
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('apiRequest retry and timeout behaviour', () => {
  it('retries a GET once after a 503 and succeeds', async () => {
    const fetchMock = mockFetchSequence([
      () => jsonResponse({ message: 'unavailable' }, 503),
      () => jsonResponse({ ok: true }),
    ])

    const result = await apiRequest<{ ok: boolean }>('/api/v1/health')

    expect(result).toEqual({ ok: true })
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('retries a GET once after a network failure and surfaces the error if it persists', async () => {
    const fetchMock = mockFetchSequence([
      () => {
        throw new TypeError('fetch failed')
      },
      () => {
        throw new TypeError('fetch failed')
      },
    ])

    await expect(apiRequest('/api/v1/places/nearby?lat=3&lng=101')).rejects.toBeInstanceOf(ApiError)

    // Exactly two attempts: no endless retry loop.
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('never retries a POST', async () => {
    const fetchMock = mockFetchSequence([() => jsonResponse({ message: 'unavailable' }, 503)])

    await expect(
      apiRequest('/api/v1/recommendations', { method: 'POST', body: {} }),
    ).rejects.toBeInstanceOf(ApiError)

    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('does not retry client errors like 404', async () => {
    const fetchMock = mockFetchSequence([() => jsonResponse({ message: 'missing' }, 404)])

    await expect(apiRequest('/api/v1/places/unknown')).rejects.toBeInstanceOf(ApiError)

    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('maps a request that exceeds the timeout to TimeoutError', async () => {
    vi.useFakeTimers()
    try {
      const fetchMock = vi.fn(
        (_input: RequestInfo | URL, init?: RequestInit) =>
          new Promise<Response>((_resolve, reject) => {
            init?.signal?.addEventListener('abort', () => {
              const reason = init.signal?.reason
              reject(reason instanceof Error ? reason : new Error('Aborted'))
            })
          }),
      )
      globalThis.fetch = fetchMock as unknown as typeof fetch

      const request = apiRequest('/api/v1/health')
      const assertion = expect(request).rejects.toBeInstanceOf(TimeoutError)

      await vi.advanceTimersByTimeAsync(90_000)
      await assertion

      // The timeout aborted the first attempt; the retry also times out.
      await vi.advanceTimersByTimeAsync(120_000)
    } finally {
      vi.useRealTimers()
    }
  })
})
