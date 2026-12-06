import type { NearbyPlace } from '../types/place'

/**
 * Craving Decoder — reorders the EXISTING search results by craving.
 *
 * Mapping is honest: a craving maps to Google primary types (the same
 * taxonomy the discovery search uses). A place only matches via the
 * category the provider actually returned — no menu items, no invented
 * dishes. "Surprise me" is handled by the caller reusing Makan Roulette,
 * not by this filter.
 */

export interface CravingOption {
  id: CravingId
  label: string
  icon: string
  /** Google primary types that plausibly satisfy this craving. */
  matches: string[]
}

export type CravingId = 'spicy' | 'soupy' | 'rice' | 'noodles' | 'light' | 'surprise'

export const CRAVING_OPTIONS: CravingOption[] = [
  {
    id: 'spicy',
    label: 'Something spicy',
    icon: 'bi-fire',
    // Indian and Malaysian kitchens are the spicy-leaning types we can
    // honestly claim from the category alone.
    matches: ['indian_restaurant', 'malaysian_restaurant'],
  },
  {
    id: 'soupy',
    label: 'Something soupy',
    icon: 'bi-cup-hot',
    matches: ['chinese_restaurant', 'seafood_restaurant'],
  },
  {
    id: 'rice',
    label: 'Rice please',
    icon: 'bi-egg-fried',
    matches: ['malaysian_restaurant', 'indian_restaurant', 'chinese_restaurant'],
  },
  {
    id: 'noodles',
    label: 'Noodles',
    icon: 'bi-sliders',
    matches: ['chinese_restaurant', 'fast_food_restaurant'],
  },
  {
    id: 'light',
    label: 'Something light',
    icon: 'bi-leaf' /* closest available icon */,
    matches: ['cafe', 'bakery', 'dessert_shop', 'vegetarian_restaurant'],
  },
  {
    id: 'surprise',
    label: 'Surprise me',
    icon: 'bi-shuffle',
    matches: [],
  },
]

export function cravingOption(id: CravingId): CravingOption {
  return CRAVING_OPTIONS.find((option) => option.id === id) ?? CRAVING_OPTIONS[0]
}

function placeMatches(place: NearbyPlace, types: string[]): boolean {
  const category = place.category?.toLowerCase()
  if (!category) {
    return false
  }
  // Exact type match, or a type prefix (e.g. 'noodle' also covers any
  // future *_noodle types the taxonomy returns).
  return types.some((type) => category === type || category.includes(type))
}

/**
 * Returns the existing results with craving matches first, original order
 * preserved within each group. The list is never truncated and no place is
 * removed — non-matches stay visible below.
 */
export function sortByCraving(results: NearbyPlace[], craving: CravingId): NearbyPlace[] {
  const option = cravingOption(craving)
  if (craving === 'surprise' || option.matches.length === 0) {
    return results
  }
  const matches = results.filter((place) => placeMatches(place, option.matches))
  const rest = results.filter((place) => !placeMatches(place, option.matches))
  return [...matches, ...rest]
}

/**
 * True when at least one result carries a category the craving can match.
 * When false, the UI explains that no reliable category match is available
 * instead of silently claiming there are matches.
 */
export function cravingHasCategoryData(results: NearbyPlace[], craving: CravingId): boolean {
  const option = cravingOption(craving)
  if (craving === 'surprise' || option.matches.length === 0) {
    return true
  }
  return results.some((place) => placeMatches(place, option.matches))
}
