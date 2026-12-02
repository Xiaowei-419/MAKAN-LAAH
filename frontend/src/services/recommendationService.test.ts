import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { PlaceRecommendation } from '../types/recommendation'
import { apiRequest } from './apiClient'
import { fetchRecommendation } from './recommendationService'

vi.mock('./apiClient', () => ({
  apiRequest: vi.fn(),
}))

const mockedApi = vi.mocked(apiRequest)

beforeEach(() => {
  mockedApi.mockReset()
})

describe('fetchRecommendation', () => {
  it('posts place, origin, preferences and modes to the public endpoint', async () => {
    mockedApi.mockResolvedValue({} as PlaceRecommendation)

    await fetchRecommendation({
      placeId: 'ChIJ-1',
      origin: { lat: 3.1578, lng: 101.7123 },
      budget: 2,
      category: 'malaysian_restaurant',
      radiusMeters: 1500,
      modes: ['WALK', 'DRIVE'],
    })

    expect(mockedApi).toHaveBeenCalledWith('/api/v1/recommendations', {
      method: 'POST',
      signal: undefined,
      body: {
        placeId: 'ChIJ-1',
        origin: { lat: 3.1578, lng: 101.7123 },
        preferences: {
          budget: 2,
          foodTypes: ['malaysian_restaurant'],
          radiusMeters: 1500,
        },
        modes: ['WALK', 'DRIVE'],
      },
    })
  })

  it('omits empty preferences and origin instead of sending fake values', async () => {
    mockedApi.mockResolvedValue({} as PlaceRecommendation)

    await fetchRecommendation({ placeId: 'ChIJ-1' })

    expect(mockedApi).toHaveBeenCalledWith('/api/v1/recommendations', {
      method: 'POST',
      signal: undefined,
      body: {
        placeId: 'ChIJ-1',
        origin: undefined,
        preferences: undefined,
        modes: undefined,
      },
    })
  })
})
