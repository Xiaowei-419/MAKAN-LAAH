import { useEffect, useState } from 'react'
import { humanizeCategory, resolvePhotoUrl } from '../lib/format'

/**
 * Fallback order:
 *   1. Real restaurant photo from the backend proxy (Google key stays
 *      server-side). Shown with the required Google attribution only.
 *   2. Cuisine visual panel: a clean, image-free panel in brand colours
 *      with a cuisine icon and the real category label. Never pretends to
 *      be a photograph, so it carries no photo label.
 *
 * A photo that fails to load (broken URL, expired Google photo reference)
 * falls straight through to the panel instead of showing a broken-image
 * icon. Nothing is retried automatically: one attempt per tier, per mount.
 */

/**
 * Icon per Google place category. Categories with a data-driven icon
 * (cafe/bakery/dessert/seafood) get one; everything else gets the generic
 * utensils icon, and a missing category gets a map pin. The cuisine is
 * never invented: the label shown is the category the provider returned.
 */
const CUISINE_ICONS: Record<string, string> = {
  cafe: 'bi-cup-hot',
  coffee_shop: 'bi-cup-hot',
  bakery: 'bi-basket2',
  dessert_shop: 'bi-cake2',
  seafood_restaurant: 'bi-water',
}

const DEFAULT_ICON = 'bi-fork-knife'
const UNKNOWN_ICON = 'bi-geo-alt'

function cuisineIconFor(category: string | null | undefined): string {
  if (!category) {
    return UNKNOWN_ICON
  }
  return CUISINE_ICONS[category.toLowerCase()] ?? DEFAULT_ICON
}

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
  const [tier, setTier] = useState<'photo' | 'panel'>(realPhoto ? 'photo' : 'panel')

  // Reset the tier if the props change (e.g. a card is reused for another place).
  useEffect(() => {
    setTier(realPhoto ? 'photo' : 'panel')
  }, [realPhoto])

  function handleError() {
    setTier('panel')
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

  const label = humanizeCategory(category) ?? 'Location'
  return (
    <div className={`ml-cuisine-panel${className ? ` ${className}` : ''}`}>
      <span className="ml-cuisine-panel-shape" aria-hidden="true"></span>
      <i className={`bi ${cuisineIconFor(category)}`} aria-hidden="true"></i>
      <span className="ml-cuisine-panel-label">{label}</span>
    </div>
  )
}
