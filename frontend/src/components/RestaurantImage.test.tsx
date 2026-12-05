import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import RestaurantImage, { cuisineImageFor } from './RestaurantImage'

describe('cuisineImageFor', () => {
  it('maps every supported Google category to a cuisine illustration', () => {
    expect(cuisineImageFor('malaysian_restaurant')).toBe('/assets/cuisine/nasi-lemak.svg')
    expect(cuisineImageFor('cafe')).toBe('/assets/cuisine/cafe.svg')
    expect(cuisineImageFor('dessert_shop')).toBe('/assets/cuisine/dessert.svg')
    expect(cuisineImageFor('seafood_restaurant')).toBe('/assets/cuisine/seafood.svg')
  })

  it('handles unknown or missing categories', () => {
    expect(cuisineImageFor('martian_restaurant')).toBeNull()
    expect(cuisineImageFor(null)).toBeNull()
    expect(cuisineImageFor(undefined)).toBeNull()
  })
})

describe('RestaurantImage', () => {
  it('renders the real photo when a photoUrl exists', () => {
    render(<RestaurantImage photoUrl="https://example.test/photo.jpg" alt="Photo of Example" />)
    const img = screen.getByAltText('Photo of Example') as HTMLImageElement
    expect(img.getAttribute('src')).toBe('https://example.test/photo.jpg')
    expect(img.getAttribute('loading')).toBe('lazy')
  })

  it('uses the cuisine illustration when there is no photo', () => {
    render(
      <RestaurantImage photoUrl={null} category="chinese_restaurant" alt="At Example" />,
    )
    const img = screen.getByAltText(/illustration of chinese restaurant/i) as HTMLImageElement
    expect(img.getAttribute('src')).toBe('/assets/cuisine/noodles.svg')
    expect(img.getAttribute('loading')).toBe('lazy')
  })

  it('falls back to the general Malaysian image for unknown categories', () => {
    render(<RestaurantImage photoUrl={null} category="martian_restaurant" alt="At Example" />)
    const img = screen.getByAltText(/illustration of martian restaurant/i) as HTMLImageElement
    expect(img.getAttribute('src')).toBe('/assets/cuisine/malaysian.svg')
  })

  it('falls back to the general Malaysian image when the category is missing', () => {
    render(<RestaurantImage photoUrl={null} category={null} alt="At Example" />)
    const img = screen.getByAltText(/illustration of malaysian food/i) as HTMLImageElement
    expect(img.getAttribute('src')).toBe('/assets/cuisine/malaysian.svg')
  })

  it('drops to the cuisine tier when the real photo fails to load', () => {
    render(
      <RestaurantImage
        photoUrl="https://broken.example/photo.jpg"
        category="fast_food_restaurant"
        alt="At Example"
      />,
    )
    const img = screen.getByAltText('At Example') as HTMLImageElement
    // Simulate the browser's error event for the broken URL.
    fireEvent(img, new Event('error'))
    const fallback = screen.getByAltText(
      /illustration of fast food restaurant/i,
    ) as HTMLImageElement
    expect(fallback.getAttribute('src')).toBe('/assets/cuisine/burger.svg')
  })

  it('reaches the Makan Buddy tier when every image fails', () => {
    const { container } = render(
      <RestaurantImage
        photoUrl="https://broken.example/photo.jpg"
        category="chinese_restaurant"
        alt="At Example"
      />,
    )
    const photo = container.querySelector('img') as HTMLImageElement
    fireEvent(photo, new Event('error'))
    const cuisine = container.querySelector('img') as HTMLImageElement
    fireEvent(cuisine, new Event('error'))
    const malaysian = container.querySelector('img') as HTMLImageElement
    fireEvent(malaysian, new Event('error'))

    // After all three image tiers fail, only the buddy div remains.
    expect(container.querySelectorAll('img').length).toBe(0)
    expect(container.querySelector('.ml-image-buddy')).not.toBeNull()
    expect(screen.getByRole('img', { name: 'Makan Buddy' })).toBeInTheDocument()
  })
})
