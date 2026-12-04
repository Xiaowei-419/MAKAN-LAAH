import { beforeEach, describe, expect, it, vi } from 'vitest'
import { clearResponseCache, getCached, setCached } from './responseCache'
import { searchNearby } from '../services/placesService'
import { fetchRecommendation } from '../services/recommendationService'

beforeEach(() => {
  clearResponseCache()
})

describe('responseCache', () => {
  it('returns a value only within its TTL', () => {
    setCached('t', 'a', { ok: 1 }, 10_000)
    expect(getCached('t', 'a')).toEqual({ ok: 1 })

    vi.useFakeTimers()
    try {
      vi.advanceTimersByTime(11_000)
      expect(getCached('t', 'a')).toBeNull()
    } finally {
      vi.useRealTimers()
    }
  })

  it('evicts the oldest entry beyond the size cap', () => {
    for (let index = 0; index < 60; index++) {
      setCached('cap', `entry-${index}`, index)
    }
    expect(getCached('cap', 'entry-0')).toBeNull()
    expect(getCached('cap', 'entry-59')).toBe(59)
  })

  it('keeps entries separate per prefix', () => {
    setCached('a', 'same', 1)
    setCached('b', 'same', 2)
    expect(getCached('a', 'same')).toBe(1)
    expect(getCached('b', 'same')).toBe(2)
  })
})

describe('searchNearby caching', () => {
  it('reuses one fetch for identical parameters and refetches after changes', async () => {
    const calls: string[] = []
    const originalFetch = globalThis.fetch
    globalThis.fetch = (async (input: RequestInfo | URL) => {
      calls.push(String(input))
      return new Response(JSON.stringify({ results: [], count: 0 }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    }) as typeof fetch

    try {
      const params = { lat: 3.139, lng: 101.6869, radiusMeters: 1500 }
      await searchNearby(params)
      await searchNearby(params)
      expect(calls).toHaveLength(1)

      await searchNearby({ ...params, budget: 2 })
      expect(calls).toHaveLength(2)
    } finally {
      globalThis.fetch = originalFetch
    }
  })
})

describe('fetchRecommendation caching', () => {
  it('does not re-bill an identical place recommendation', async () => {
    const calls: string[] = []
    const originalFetch = globalThis.fetch
    globalThis.fetch = (async (input: RequestInfo | URL) => {
      calls.push(String(input))
      return new Response(JSON.stringify({ place: {}, routes: [] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    }) as typeof fetch

    try {
      const params = { placeId: 'ChIJ-1', origin: { lat: 3.139, lng: 101.6869 } }
      await fetchRecommendation(params)
      await fetchRecommendation(params)
      expect(calls).toHaveLength(1)
    } finally {
      globalThis.fetch = originalFetch
    }
  })
})
