import { useEffect, useState } from 'react'
import { copy } from '../lib/copy'
import { resolvePhotoUrl } from '../lib/format'

/**
 * Fallback order:
 *   1. Real restaurant photo from the backend proxy (Google key stays
 *      server-side). Shown with the required Google attribution only.
 *   2. Licensed stock food photograph matched to the place's cuisine
 *      (Unsplash, see public/assets/photos/CREDITS.md). Two photos per
 *      cuisine, varied per placeId so result grids do not look repetitive.
 *      Always labelled "For illustration only" — never claimed to be the
 *      actual restaurant.
 *   3. Clean image-free placeholder with a cuisine icon in brand colours.
 *
 * A photo that fails to load falls through to the next tier instead of
 * showing a broken-image icon. Nothing is retried automatically: one
 * attempt per tier, per mount.
 */

const CUISINE_PHOTOS: Record<string, string[]> = {
  malaysian_restaurant: ['nasi-lemak-1', 'nasi-lemak-2'],
  chinese_restaurant: ['noodles-1', 'noodles-2'],
  indian_restaurant: ['rice-dish-1', 'rice-dish-2'],
  fast_food_restaurant: ['burger-1', 'burger-2'],
  breakfast_restaurant: ['nasi-lemak-2', 'streetfood-1'],
  seafood_restaurant: ['seafood-1', 'seafood-2'],
  vegetarian_restaurant: ['rice-dish-2', 'streetfood-2'],
  dessert_shop: ['dessert-1', 'dessert-2'],
  cafe: ['cafe-1', 'cafe-2'],
  bakery: ['bakery-1', 'bakery-2'],
  meal_takeaway: ['streetfood-1', 'streetfood-2'],
  restaurant: ['malaysian-1', 'malaysian-2'],
}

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

/** Maps a Google place category to its stock-photo list, if we have one. */
export function cuisinePhotosFor(category?: string | null): string[] {
  if (!category) {
    return []
  }
  return CUISINE_PHOTOS[category.toLowerCase()] ?? []
}

/** Deterministic per-place variation so grids don't repeat the same photo. */
function stockPhotoFor(category: string | null | undefined, seed?: string | null): string | null {
  const photos = cuisinePhotosFor(category)
  if (photos.length === 0) {
    return null
  }
  const pick = seed && seed.length > 0
    ? seed.charCodeAt(seed.length - 1) % photos.length
    : 0
  return `/assets/photos/${photos[pick]}.jpg`
}

function cuisineIconFor(category: string | null | undefined): string {
  return (category && CUISINE_ICONS[category.toLowerCase()]) || 'bi-fork-knife'
}

interface RestaurantImageProps {
  /** Photo URL from the API; usually a backend proxy path. */
  photoUrl?: string | null
  /** Google place category, e.g. 'malaysian_restaurant'. */
  category?: string | null
  /** Stable per-place seed (placeId) for photo variation. */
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
  const [tier, setTier] = useState<'photo' | 'stock' | 'placeholder'>(
    realPhoto ? 'photo' : stockPhotoFor(category, seed) ? 'stock' : 'placeholder',
  )

  // Reset the tier if the props change (e.g. a card is reused for another place).
  useEffect(() => {
    setTier(realPhoto ? 'photo' : stockPhotoFor(category, seed) ? 'stock' : 'placeholder')
  }, [realPhoto, category, seed])

  function handleError() {
    setTier((current) => {
      if (current === 'photo') {
        return stockPhotoFor(category, seed) ? 'stock' : 'placeholder'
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

  if (tier === 'stock') {
    return (
      <span>
        <img
          src={stockPhotoFor(category, seed) ?? undefined}
          alt={`${category ? category.replace(/_/g, ' ') : 'Food'} stock photo, for illustration only`}
          className={className}
          loading="lazy"
          onError={handleError}
        />
        <span className="ml-photo-note" role="note">
          {copy.photoIllustrative}
        </span>
      </span>
    )
  }

  return (
    <div className={`ml-image-placeholder${className ? ` ${className}` : ''}`}>
      <i className={`bi ${cuisineIconFor(category)}`} aria-hidden="true"></i>
      <span className="ml-photo-note" role="note">
        {copy.photoUnavailable}
      </span>
    </div>
  )
}
