import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import type { NearbyPlace } from '../types/place'
import RestaurantCard from './RestaurantCard'

const place: NearbyPlace = {
  placeId: 'ChIJ-1',
  name: 'Serai@KLCC',
  category: 'malaysian_restaurant',
  address: 'Lot 253, Level 2, Menara Berkembar Petronas',
  rating: 4.7,
  reviewCount: 2804,
  priceLevel: 2,
  distanceMeters: 139,
  openNow: true,
  score: 97.4,
  reasons: [
    'Matches your malaysian restaurant search.',
    'Fits your moderate budget (Google price level 2).',
  ],
  lat: 3.1565797,
  lng: 101.7120266,
}

function renderCard(overrides: Partial<NearbyPlace> = {}) {
  return render(
    <MemoryRouter>
      <RestaurantCard
        place={{ ...place, ...overrides }}
        origin={{ lat: 3.1578, lng: 101.7123 }}
        rank={1}
        budget={2}
        category="malaysian_restaurant"
        radiusMeters={1500}
      />
    </MemoryRouter>,
  )
}

describe('RestaurantCard', () => {
  it('shows the real score, rating, price, distance and reasons', () => {
    renderCard()

    expect(screen.getByRole('heading', { name: 'Serai@KLCC' })).toBeInTheDocument()
    expect(screen.getByText('97% match')).toBeInTheDocument()
    expect(screen.getByText('4.7')).toBeInTheDocument()
    expect(screen.getByText('(2,804)')).toBeInTheDocument()
    expect(screen.getByText('Moderate')).toBeInTheDocument()
    expect(screen.getByText('139 m')).toBeInTheDocument()
    expect(
      screen.getByText('Matches your malaysian restaurant search.'),
    ).toBeInTheDocument()
  })

  it('passes the origin and discovery filters into the details link', () => {
    renderCard()

    const href = screen.getByRole('link', { name: /view details/i }).getAttribute('href')
    expect(href).not.toBeNull()

    const url = new URL(href as string, 'http://localhost')
    expect(url.pathname).toBe('/restaurants/ChIJ-1')
    expect(url.searchParams.get('originLat')).toBe('3.1578')
    expect(url.searchParams.get('originLng')).toBe('101.7123')
    expect(url.searchParams.get('destLat')).toBe('3.1565797')
    expect(url.searchParams.get('destLng')).toBe('101.7120266')
    expect(url.searchParams.get('budget')).toBe('2')
    expect(url.searchParams.get('category')).toBe('malaysian_restaurant')
    expect(url.searchParams.get('radiusMeters')).toBe('1500')
  })

  it('still renders a zero score instead of hiding it', () => {
    renderCard({ score: 0 })

    expect(screen.getByText('0% match')).toBeInTheDocument()
  })

  it('does not render a score badge when the score is missing', () => {
    renderCard({ score: null, reasons: null })

    expect(screen.queryByText(/% match/)).not.toBeInTheDocument()
    expect(screen.queryByText('Matches your malaysian restaurant search.')).not.toBeInTheDocument()
  })
})
