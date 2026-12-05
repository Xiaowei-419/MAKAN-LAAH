import { useEffect, useState } from 'react'
import { API_BASE_URL } from '../lib/env'
import { resolvePhotoUrl } from '../lib/format'

/**
 * Fallback order:
 *   1. Real restaurant photo from the backend proxy (Google key stays
 *      server-side). Shown with the required Google attribution only.
 *   2. Static map preview of the place's real coordinates, served by the
 *      backend map endpoint. A map tile is location data, not a photograph,
 *      so it carries no photo label.
 *   3. Clean image-free placeholder with a cuisine icon in brand colours.
 *
 * A photo or tile that fails to load falls through to the next tier instead
 * of showing a broken-image icon. Nothing is retried automatically: one
 * attempt per tier, per mount.
 */

/** Cuisine icon shown on the image-free placeholder tier. */
const CUISINE_ICONS: Record<string, string> = {
  malaysian_restaurant: 'bi-egg-fried',
  chinese_restaurant: 'bi-cup-hot',
  indian_restaurant: 'bi-cup-hot',
  fast_food_restaurant: 'bi-cup-straw',
  breakfast_restaurant: 'bi-egg-fried',
  seafood_restaurant: 'bi-water',
  vegetarian_restaurant: 'bi-flower1',
  dessert_shop: 'bi-cake2',
  cafe: 'bi-cup-hot',
  bakery: 'bi-basket2',
  meal_takeaway: 'bi-basket',
  restaurant: 'bi-fork-knife',
}

function cuisineIconFor(category: string | null | undefined): string {
  return (category && CUISINE_ICONS[category.toLowerCase()]) || 'bi-fork-knife'
}

interface RestaurantImageProps {
  /** Photo URL from the API; usually a backend proxy path. */
  photoUrl?: string | null
  /** Google place category, e.g. 'malaysian_restaurant'. */
  category?: string | null
  /** Stable per-place seed (placeId) for the map preview URL. */
  seed?: string | null
  alt: string
  className?: string
}

export default function RestaurantImage({
  photoUrl,
  category,
  seed,
  alt,
  className,
}: RestaurantImageProps) {
  const realPhoto = resolvePhotoUrl(photoUrl)
  const [tier, setTier] = useState<'photo' | 'map' | 'placeholder'>(
    realPhoto ? 'photo' : seed ? 'map' : 'placeholder',
  )

  // Reset the tier if the props change (e.g. a card is reused for another place).
  useEffect(() => {
    setTier(realPhoto ? 'photo' : seed ? 'map' : 'placeholder')
  }, [realPhoto, seed])

  function handleError() {
    setTier((current) => {
      if (current === 'photo') {
        return seed ? 'map' : 'placeholder'
      }
      return 'placeholder'
    })
  }

  if (tier === 'photo') {
    return (
      <img
        src={realPhoto ?? undefined}
        alt={alt}
        className={className}
        loading="lazy"
        onError={handleError}
      />
    )
  }

  if (tier === 'map' && seed) {
    return (
      <img
        src={`${API_BASE_URL}/api/v1/places/${encodeURIComponent(seed)}/map?width=400&height=250`}
        alt={`Map location of ${alt}`}
        className={className}
        loading="lazy"
        onError={handleError}
      />
    )
  }

  return (
    <div className={`ml-image-placeholder${className ? ` ${className}` : ''}`}>
      <i className={`bi ${cuisineIconFor(category)}`} aria-hidden="true"></i>
    </div>
  )
}
