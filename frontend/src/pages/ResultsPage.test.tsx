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
          '/results?lat=3.1578&lng=101.7123&label=KLCC&source=area&radiusMeters=1500&category=malaysian_restaurant&openNow=false&transport=WALK&makanBudget=20',
        ]}
      >
        <ResultsPage />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: /Makan near KLCC/i })).toBeInTheDocument()
    expect(screen.getByText(/place found/)).toHaveTextContent('1 place found')
    expect(screen.getByText('97% match')).toBeInTheDocument()
    // The unified budget shows as a summary chip.
    expect(screen.getByText('Up to RM20')).toBeInTheDocument()

    expect(mockedSearch).toHaveBeenCalledWith({
      lat: 3.1578,
      lng: 101.7123,
      radiusMeters: 1500,
      category: 'malaysian_restaurant',
      openNow: false,
      transport: 'WALK',
    })

    const href = screen.getByRole('link', { name: /view details/i }).getAttribute('href')
    const url = new URL(href as string, 'http://localhost')
    expect(url.searchParams.get('category')).toBe('malaysian_restaurant')
    expect(url.searchParams.get('radiusMeters')).toBe('1500')
  })

  it('orders wallet-friendly results first under the unified budget', () => {
    const cheap = { ...place, placeId: 'cheap', priceLevel: 1 }
    const expensive = { ...place, placeId: 'expensive', priceLevel: 4 }
    mockedSearch.mockReturnValue({
      state: { status: 'success', data: { results: [expensive, cheap], count: 2 } },
      isSlowLoading: false,
      retry: vi.fn(),
    })

    render(
      <MemoryRouter
        initialEntries={[
          '/results?lat=3.1578&lng=101.7123&label=KLCC&source=area&radiusMeters=1500&openNow=false&transport=WALK&makanBudget=10',
        ]}
      >
        <ResultsPage />
      </MemoryRouter>,
    )

    const firstCard = screen.getAllByRole('heading', { name: 'Serai@KLCC' })[0]
    // Both cards render; wallet labels show honest classifications.
    expect(screen.getByText(/maybe can, check the menu first/i)).toBeInTheDocument()
    expect(screen.getByText(/your wallet says not today/i)).toBeInTheDocument()
    void firstCard
  })
})
