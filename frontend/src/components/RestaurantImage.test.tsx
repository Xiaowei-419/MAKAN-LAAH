import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import RestaurantImage from './RestaurantImage'

describe('RestaurantImage', () => {
  it('renders the real photo when a photoUrl exists', () => {
    render(<RestaurantImage photoUrl="https://example.test/photo.jpg" alt="Photo of Example" />)
    const img = screen.getByAltText('Photo of Example') as HTMLImageElement
    expect(img.getAttribute('src')).toBe('https://example.test/photo.jpg')
    expect(img.getAttribute('loading')).toBe('lazy')
  })

  it('renders a map preview from the backend map endpoint when there is no photo', () => {
    render(
      <RestaurantImage photoUrl={null} seed="ChIJ-1" category="cafe" alt="At Example" />,
    )
    const img = screen.getByAltText(/map location of at example/i) as HTMLImageElement
    expect(img.getAttribute('src')).toBe('http://localhost:8080/api/v1/places/ChIJ-1/map?width=400&height=250')
    expect(img.getAttribute('loading')).toBe('lazy')
  })

  it('url-encodes the placeId in the map preview URL', () => {
    render(
      <RestaurantImage photoUrl={null} seed="ChIJ 1/2" alt="At Example" />,
    )
    const img = screen.getByAltText(/map location of at example/i) as HTMLImageElement
    expect(img.getAttribute('src')).toBe(
      'http://localhost:8080/api/v1/places/ChIJ%201%2F2/map?width=400&height=250',
    )
  })

  it('falls back to the icon placeholder when no seed is available', () => {
    const { container } = render(
      <RestaurantImage photoUrl={null} category="martian_restaurant" alt="At Example" />,
    )
    expect(container.querySelectorAll('img').length).toBe(0)
    expect(container.querySelector('.ml-image-placeholder')).not.toBeNull()
    expect(container.querySelector('.ml-image-placeholder .bi')).not.toBeNull()
  })

  it('uses a cuisine-specific icon on the placeholder', () => {
    const { container } = render(
      <RestaurantImage photoUrl={null} category="dessert_shop" alt="At Example" />,
    )
    expect(container.querySelector('.ml-image-placeholder .bi-cake2')).not.toBeNull()
  })

  it('drops to the map tier when the real photo fails to load', () => {
    render(
      <RestaurantImage
        photoUrl="https://broken.example/photo.jpg"
        seed="ChIJ-9"
        category="fast_food_restaurant"
        alt="At Example"
      />,
    )
    const img = screen.getByAltText('At Example') as HTMLImageElement
    // Simulate the browser's error event for the broken URL.
    fireEvent(img, new Event('error'))
    const fallback = screen.getByAltText(/map location of at example/i) as HTMLImageElement
    expect(fallback.getAttribute('src')).toBe('http://localhost:8080/api/v1/places/ChIJ-9/map?width=400&height=250')
  })

  it('reaches the placeholder tier when the map tile also fails', () => {
    const { container } = render(
      <RestaurantImage
        photoUrl="https://broken.example/photo.jpg"
        seed="ChIJ-9"
        category="chinese_restaurant"
        alt="At Example"
      />,
    )
    const photo = container.querySelector('img') as HTMLImageElement
    fireEvent(photo, new Event('error'))
    const map = container.querySelector('img') as HTMLImageElement
    fireEvent(map, new Event('error'))

    // After both image tiers fail, only the icon placeholder remains.
    expect(container.querySelectorAll('img').length).toBe(0)
    expect(container.querySelector('.ml-image-placeholder')).not.toBeNull()
  })
})
