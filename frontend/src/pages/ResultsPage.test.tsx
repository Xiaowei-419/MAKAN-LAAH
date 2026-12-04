import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { NearbyPlace } from '../types/place'
import { useNearbySearch } from '../hooks/useNearbySearch'
import ResultsPage from './ResultsPage'

vi.mock('../hooks/useNearbySearch', () => ({
  useNearbySearch: vi.fn(),
}))

const mockedSearch = vi.mocked(useNearbySearch)

const place: NearbyPlace = {
  placeId: 'ChIJ-1',
  name: 'Serai@KLCC',
  category: 'malaysian_restaurant',
  rating: 4.7,
  reviewCount: 2804,
  priceLevel: 2,
  distanceMeters: 139,
  openNow: true,
  score: 97.4,
  reasons: ['Matches your malaysian restaurant search.'],
  lat: 3.1565797,
  lng: 101.7120266,
}

beforeEach(() => {
  mockedSearch.mockReset()
})

describe('ResultsPage', () => {
  it('passes the active filters into each restaurant card link', () => {
    mockedSearch.mockReturnValue({
      state: { status: 'success', data: { results: [place], count: 1 } },
      isSlowLoading: false,
      retry: vi.fn(),
    })

    render(
      <MemoryRouter
        initialEntries={[
          '/results?lat=3.1578&lng=101.7123&label=KLCC&source=area&radiusMeters=1500&budget=2&category=malaysian_restaurant&openNow=false&transport=WALK',
        ]}
      >
        <ResultsPage />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: /Makan near KLCC/i })).toBeInTheDocument()
    expect(screen.getByText(/place found/)).toHaveTextContent('1 place found')
    expect(screen.getByText('97% match')).toBeInTheDocument()

    expect(mockedSearch).toHaveBeenCalledWith({
      lat: 3.1578,
      lng: 101.7123,
      radiusMeters: 1500,
      budget: 2,
      category: 'malaysian_restaurant',
      openNow: false,
      transport: 'WALK',
    })

    const href = screen.getByRole('link', { name: /view details/i }).getAttribute('href')
    const url = new URL(href as string, 'http://localhost')
    expect(url.searchParams.get('budget')).toBe('2')
    expect(url.searchParams.get('category')).toBe('malaysian_restaurant')
    expect(url.searchParams.get('radiusMeters')).toBe('1500')
  })
})
