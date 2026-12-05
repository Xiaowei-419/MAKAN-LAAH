import { useEffect, useState } from 'react'
import MakanBuddy from './MakanBuddy'
import { copy } from '../lib/copy'
import { resolvePhotoUrl } from '../lib/format'

/**
 * Fallback order (per spec):
 *   1. Real restaurant photo from an authorised source (the backend
 *      proxy URL — Google key stays server-side).
 *   2. Cuisine illustration from /assets/cuisine.
 *   3. General Malaysian food illustration.
 *   4. Makan Buddy branded placeholder.
 *
 * A photo that fails to load (broken URL, expired Google photo reference)
 * falls through to the next tier instead of showing a broken-image icon.
 * Nothing is retried automatically: one attempt per tier, per mount.
 *
 * Honesty: only tier 1 is an actual photo of this restaurant. Every other
 * tier renders the disclaimer badge from `copy` so users never mistake an
 * illustration for a real photograph.
 */

const CUISINE_IMAGES: Record<string, string> = {
  malaysian_restaurant: '/assets/cuisine/nasi-lemak.svg',
  chinese_restaurant: '/assets/cuisine/noodles.svg',
  indian_restaurant: '/assets/cuisine/rice-dish.svg',
  fast_food_restaurant: '/assets/cuisine/burger.svg',
  breakfast_restaurant: '/assets/cuisine/rice-dish.svg',
  seafood_restaurant: '/assets/cuisine/seafood.svg',
  vegetarian_restaurant: '/assets/cuisine/rice-dish.svg',
  dessert_shop: '/assets/cuisine/dessert.svg',
  cafe: '/assets/cuisine/cafe.svg',
  bakery: '/assets/cuisine/bakery.svg',
  meal_takeaway: '/assets/cuisine/malaysian.svg',
  restaurant: '/assets/cuisine/malaysian.svg',
}

const MALAYSIAN_IMAGE = '/assets/cuisine/malaysian.svg'

/** Maps a Google place category to its cuisine illustration, if we have one. */
export function cuisineImageFor(category?: string | null): string | null {
  if (!category) {
    return null
  }
  return CUISINE_IMAGES[category.toLowerCase()] ?? null
}

type ImageTier = 'photo' | 'cuisine' | 'malaysian' | 'buddy'

interface RestaurantImageProps {
  /** Photo URL from the API; usually a backend proxy path. */
  photoUrl?: string | null
  /** Google place category, e.g. 'malaysian_restaurant'. */
  category?: string | null
  alt: string
  className?: string
}

export default function RestaurantImage({
  photoUrl,
  category,
  alt,
  className,
}: RestaurantImageProps) {
  const realPhoto = resolvePhotoUrl(photoUrl)
  const [tier, setTier] = useState<ImageTier>(
    realPhoto ? 'photo' : cuisineImageFor(category) ? 'cuisine' : 'malaysian',
  )

  // Reset the tier if the props change (e.g. a card is reused for another place).
  useEffect(() => {
    setTier(realPhoto ? 'photo' : cuisineImageFor(category) ? 'cuisine' : 'malaysian')
  }, [realPhoto, category])

  function handleError() {
    setTier((current) => {
      if (current === 'photo') {
        return cuisineImageFor(category) ? 'cuisine' : 'malaysian'
      }
      if (current === 'cuisine') {
        return 'malaysian'
      }
      if (current === 'malaysian') {
        return 'buddy'
      }
      return 'buddy'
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

  if (tier === 'cuisine' || tier === 'malaysian') {
    const src = tier === 'cuisine' ? cuisineImageFor(category) : MALAYSIAN_IMAGE
    // Cuisine art is an illustration, not a photo of THIS restaurant, so the
    // alt text stays generic and honest.
    return (
      <span>
        <img
          src={src ?? MALAYSIAN_IMAGE}
          alt={`${category ? 'Illustration of ' + category.replace(/_/g, ' ') : 'Illustration of Malaysian food'}`}
          className={className}
          loading="lazy"
          onError={handleError}
        />
        <span className="ml-photo-note" role="note">
          <i className="bi bi-info-circle me-1" aria-hidden="true"></i>
          {copy.photoIllustrative}
        </span>
      </span>
    )
  }

  return (
    <span>
      <div className={`ml-image-buddy${className ? ` ${className}` : ''}`}>
        <MakanBuddy mood="happy" size={110} label="Makan Buddy" />
      </div>
      <span className="ml-photo-note" role="note">
        <i className="bi bi-info-circle me-1" aria-hidden="true"></i>
        {copy.photoUnavailable}
      </span>
    </span>
  )
}
