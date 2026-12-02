import { renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { PlaceRecommendation } from '../types/recommendation'
import { fetchRecommendation } from '../services/recommendationService'
import { useRecommendation } from './useRecommendation'

vi.mock('../services/recommendationService', () => ({
  fetchRecommendation: vi.fn(),
}))

const mockedFetch = vi.mocked(fetchRecommendation)

const recommendation: PlaceRecommendation = {
  place: { placeId: 'ChIJ-1', name: 'Serai@KLCC' },
  routes: [],
  recommendation: {
    foodMatchScore: 90,
    components: { cuisine: 100, budget: 100, rating: 94, distance: 91 },
    finalScores: [],
    reasons: ['Matches your malaysian restaurant search.'],
  },
}

beforeEach(() => {
  mockedFetch.mockReset()
})

describe('useRecommendation', () => {
  it('stays idle and makes no request without a place id', () => {
    const { result } = renderHook(() => useRecommendation(null))

    expect(result.current.state.status).toBe('idle')
    expect(mockedFetch).not.toHaveBeenCalled()
  })

  it('loads the recommendation and passes the user preferences', async () => {
    mockedFetch.mockResolvedValue(recommendation)

    const { result } = renderHook(() =>
      useRecommendation({
        placeId: 'ChIJ-1',
        origin: { lat: 3.1578, lng: 101.7123 },
        budget: 2,
        category: 'malaysian_restaurant',
        radiusMeters: 1500,
      }),
    )

    expect(result.current.state.status).toBe('loading')
    await waitFor(() => expect(result.current.state.status).toBe('success'))

    expect(result.current.state).toEqual({ status: 'success', data: recommendation })
    expect(mockedFetch).toHaveBeenCalledWith(
      {
        placeId: 'ChIJ-1',
        origin: { lat: 3.1578, lng: 101.7123 },
        budget: 2,
        category: 'malaysian_restaurant',
        radiusMeters: 1500,
      },
      expect.any(AbortSignal),
    )
  })

  it('surfaces provider errors to the page', async () => {
    mockedFetch.mockRejectedValue(new Error('The place provider is unavailable.'))

    const { result } = renderHook(() => useRecommendation({ placeId: 'ChIJ-1' }))

    await waitFor(() => expect(result.current.state.status).toBe('error'))
    if (result.current.state.status === 'error') {
      expect(result.current.state.error.message).toBe('The place provider is unavailable.')
    }
  })
})
