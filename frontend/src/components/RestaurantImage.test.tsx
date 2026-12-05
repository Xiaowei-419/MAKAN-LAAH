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

  it('renders the cuisine panel with the real category label when there is no photo', () => {
    const { container } = render(
      <RestaurantImage photoUrl={null} category="malaysian_restaurant" alt="At Example" />,
    )
    expect(container.querySelectorAll('img').length).toBe(0)
    expect(container.querySelector('.ml-cuisine-panel')).not.toBeNull()
    expect(screen.getByText('Malaysian Restaurant')).toBeInTheDocument()
    // Generic utensils icon for malaysian (no dedicated icon).
    expect(container.querySelector('.ml-cuisine-panel .bi-fork-knife')).not.toBeNull()
  })

  it('uses a dedicated icon for icon-friendly categories', () => {
    const { container } = render(
      <RestaurantImage photoUrl={null} category="cafe" alt="At Example" />,
    )
    expect(container.querySelector('.ml-cuisine-panel .bi-cup-hot')).not.toBeNull()
    expect(screen.getByText('Cafe')).toBeInTheDocument()
  })

  it('shows the map-pin icon and Location label when the category is missing', () => {
    const { container } = render(
      <RestaurantImage photoUrl={null} category={null} alt="At Example" />,
    )
    expect(container.querySelector('.ml-cuisine-panel .bi-geo-alt')).not.toBeNull()
    expect(screen.getByText('Location')).toBeInTheDocument()
  })

  it('falls back to the cuisine panel when the real photo fails to load', () => {
    const { container } = render(
      <RestaurantImage
        photoUrl="https://broken.example/photo.jpg"
        category="fast_food_restaurant"
        alt="At Example"
      />,
    )
    const img = screen.getByAltText('At Example') as HTMLImageElement
    // Simulate the browser's error event for the broken URL.
    fireEvent(img, new Event('error'))
    expect(container.querySelectorAll('img').length).toBe(0)
    expect(container.querySelector('.ml-cuisine-panel')).not.toBeNull()
    expect(screen.getByText('Fast Food Restaurant')).toBeInTheDocument()
  })
})
