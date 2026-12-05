import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import RestaurantImage, { cuisinePhotosFor } from './RestaurantImage'

describe('cuisinePhotosFor', () => {
  it('maps every supported Google category to stock photos', () => {
    expect(cuisinePhotosFor('malaysian_restaurant')).toEqual(['nasi-lemak-1', 'nasi-lemak-2'])
    expect(cuisinePhotosFor('cafe')).toEqual(['cafe-1', 'cafe-2'])
    expect(cuisinePhotosFor('dessert_shop')).toEqual(['dessert-1', 'dessert-2'])
    expect(cuisinePhotosFor('seafood_restaurant')).toEqual(['seafood-1', 'seafood-2'])
  })

  it('handles unknown or missing categories', () => {
    expect(cuisinePhotosFor('martian_restaurant')).toEqual([])
    expect(cuisinePhotosFor(null)).toEqual([])
    expect(cuisinePhotosFor(undefined)).toEqual([])
  })
})

describe('RestaurantImage', () => {
  it('renders the real photo when a photoUrl exists', () => {
    render(<RestaurantImage photoUrl="https://example.test/photo.jpg" alt="Photo of Example" />)
    const img = screen.getByAltText('Photo of Example') as HTMLImageElement
    expect(img.getAttribute('src')).toBe('https://example.test/photo.jpg')
    expect(img.getAttribute('loading')).toBe('lazy')
  })

  it('uses a cuisine stock photo when there is no photo, labelled for illustration only', () => {
    render(
      <RestaurantImage
        photoUrl={null}
        category="chinese_restaurant"
        seed="ChIJ-1"
        alt="At Example"
      />,
    )
    const img = screen.getByAltText(/chinese restaurant stock photo/i) as HTMLImageElement
    expect(img.getAttribute('src')).toMatch(/^\/assets\/photos\/noodles-[12]\.jpg$/)
    expect(img.getAttribute('loading')).toBe('lazy')
    expect(screen.getByText('For illustration only')).toBeInTheDocument()
  })

  it('varies the stock photo per place seed', () => {
    const seeds = ['place-a', 'place-b']
    const srcs = seeds.map((seed) => {
      const { unmount } = render(
        <RestaurantImage photoUrl={null} category="cafe" seed={seed} alt="At Example" />,
      )
      const img = screen.getByAltText(/cafe stock photo/i) as HTMLImageElement
      const src = img.getAttribute('src')
      unmount()
      return src
    })
    expect(new Set(srcs).size).toBeGreaterThan(1)
  })

  it('falls back to the icon placeholder for unknown categories', () => {
    const { container } = render(
      <RestaurantImage photoUrl={null} category="martian_restaurant" alt="At Example" />,
    )
    expect(container.querySelectorAll('img').length).toBe(0)
    expect(container.querySelector('.ml-image-placeholder')).not.toBeNull()
    expect(container.querySelector('.ml-image-placeholder .bi')).not.toBeNull()
    expect(screen.getByText('Photo unavailable.')).toBeInTheDocument()
  })

  it('falls back to the icon placeholder when the category is missing', () => {
    const { container } = render(
      <RestaurantImage photoUrl={null} category={null} alt="At Example" />,
    )
    expect(container.querySelector('.ml-image-placeholder')).not.toBeNull()
    // Generic restaurant icon when no cuisine mapping exists.
    expect(container.querySelector('.ml-image-placeholder .bi-fork-knife')).not.toBeNull()
  })

  it('drops to the stock-photo tier when the real photo fails to load', () => {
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
    const fallback = screen.getByAltText(/fast food restaurant stock photo/i) as HTMLImageElement
    expect(fallback.getAttribute('src')).toMatch(/^\/assets\/photos\/burger-[12]\.jpg$/)
  })

  it('reaches the placeholder tier when every image fails', () => {
    const { container } = render(
      <RestaurantImage
        photoUrl="https://broken.example/photo.jpg"
        category="chinese_restaurant"
        alt="At Example"
      />,
    )
    const photo = container.querySelector('img') as HTMLImageElement
    fireEvent(photo, new Event('error'))
    const stock = container.querySelector('img') as HTMLImageElement
    fireEvent(stock, new Event('error'))

    // After both image tiers fail, only the icon placeholder remains.
    expect(container.querySelectorAll('img').length).toBe(0)
    expect(container.querySelector('.ml-image-placeholder')).not.toBeNull()
    expect(screen.getByText('Photo unavailable.')).toBeInTheDocument()
  })
})
