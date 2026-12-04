import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { PlaceRecommendation } from '../types/recommendation'
import { useRecommendation } from '../hooks/useRecommendation'
import RestaurantDetailsPage from './RestaurantDetailsPage'

vi.mock('../hooks/useAuth', () => ({
  useAuth: () => ({ user: null, accessToken: null }),
}))

vi.mock('../hooks/useRecommendation', () => ({
  useRecommendation: vi.fn(),
}))

const mockedRecommendation = vi.mocked(useRecommendation)

const data: PlaceRecommendation = {
  place: {
    placeId: 'ChIJ-1',
    name: 'Serai@KLCC',
    category: 'malaysian_restaurant',
    address: 'Lot 253, Level 2, Menara Berkembar Petronas',
    rating: 4.7,
    reviewCount: 2804,
    priceLevel: 2,
    distanceMeters: 139,
    openNow: true,
    photoUrl: null,
    lat: 3.1565797,
    lng: 101.7120266,
    openingHours: ['Monday: 10:00 AM - 10:00 PM'],
  },
  routes: [
    {
      mode: 'WALK',
      available: true,
      durationSeconds: 480,
      distanceMeters: 445,
      summary: null,
      message: null,
    },
  ],
  recommendation: {
    foodMatchScore: 97.4,
    components: { cuisine: 100, budget: 100, rating: 94, distance: 91 },
    finalScores: [
      { mode: 'WALK', accessibilityScore: 73.3, finalScore: 90.1 },
    ],
    reasons: [
      'Matches your malaysian restaurant search.',
      '8 min walking route.',
    ],
  },
}

beforeEach(() => {
  mockedRecommendation.mockReset()
})

describe('RestaurantDetailsPage', () => {
  it('renders the food match, component breakdown, reasons and final mode score', () => {
    mockedRecommendation.mockReturnValue({
      state: { status: 'success', data },
      isSlowLoading: false,
      retry: vi.fn(),
    })

    render(
      <MemoryRouter
        initialEntries={[
          '/restaurants/ChIJ-1?originLat=3.1578&originLng=101.7123&budget=2&category=malaysian_restaurant&radiusMeters=1500',
        ]}
      >
        <Routes>
          <Route path="/restaurants/:placeId" element={<RestaurantDetailsPage />} />
        </Routes>
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: 'Serai@KLCC' })).toBeInTheDocument()
    expect(screen.getAllByText('97% match').length).toBeGreaterThan(0)

    expect(screen.getByText('Cuisine match')).toBeInTheDocument()
    expect(screen.getAllByText('100/100')).toHaveLength(2)
    expect(screen.getByText('94/100')).toBeInTheDocument()
    expect(screen.getByText('91/100')).toBeInTheDocument()

    expect(
      screen.getByText('Matches your malaysian restaurant search.'),
    ).toBeInTheDocument()
    expect(screen.getByText('8 min walking route.')).toBeInTheDocument()
    expect(screen.getByText(/Overall 90% match/)).toBeInTheDocument()

    expect(
      screen.getByRole('link', { name: /open in google maps/i }),
    ).toBeInTheDocument()

    expect(mockedRecommendation).toHaveBeenCalledWith(
      expect.objectContaining({
        placeId: 'ChIJ-1',
        origin: { lat: 3.1578, lng: 101.7123 },
        budget: 2,
        category: 'malaysian_restaurant',
        radiusMeters: 1500,
      }),
    )
  })
})
