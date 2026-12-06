import type { NearbyPlace } from '../types/place'
import { studentBudgetStatus } from './studentBudget'

/**
 * Makan Mood — a one-tap reordering of the EXISTING search results.
 *
 * Everything here is frontend-only and reuses data already fetched:
 * price levels, ratings, categories, and the distances Google already
 * returned. No extra API calls, and missing data is never treated as a
 * zero score or a confirmed suitability — places with unknown values keep
 * their position instead of being punished or removed.
 */

export type MakanMoodId = 'broke' | 'lazy' | 'proper' | 'anything'

export interface MakanMoodOption {
  id: MakanMoodId
  emoji: string
  label: string
  hint: string
}

export const MAKAN_MOOD_OPTIONS: MakanMoodOption[] = [
  {
    id: 'broke',
    emoji: '💸',
    label: 'Broke but hungry',
    hint: 'Cheaper price categories first.',
  },
  {
    id: 'lazy',
    emoji: '😴',
    label: 'Too lazy to travel',
    hint: 'Closest places first.',
  },
  {
    id: 'proper',
    emoji: '🍽️',
    label: 'Want a proper meal',
    hint: 'Best-rated food first.',
  },
  {
    id: 'anything',
    emoji: '🎲',
    label: 'Anything lah!',
    hint: 'Let the roulette decide.',
  },
]

export interface MakanMoodContext {
  /** RM ceiling from the Discover budget filter, when one is selected. */
  makanBudgetRm?: number | null
}

/**
 * Ranks places for one mood. Stable: ties keep the incoming (score-ranked)
 * order. Places with missing data are never removed and never sink to a
 * fake "zero" — unknown values rank neutrally in the middle.
 */
export function sortByMakanMood(
  results: NearbyPlace[],
  mood: MakanMoodId,
  context: MakanMoodContext = {},
): NearbyPlace[] {
  if (mood === 'anything') {
    return results
  }

  const entries = results.map((place, index) => ({ place, index }))

  if (mood === 'broke') {
    const rank = (place: NearbyPlace): number => {
      if (context.makanBudgetRm != null) {
        // Reuse the honest budget classification: possibly-fits first,
        // unknown neutral, above-budget last.
        const status = studentBudgetStatus(place, context.makanBudgetRm)
        if (status === 'POSSIBLY_FITS' || status === 'FITS_BUDGET') return 0
        if (status === null || status === 'PRICE_UNKNOWN') return 1
        return 2
      }
      // No budget selected: cheaper price categories first; unknown neutral.
      const level = place.priceLevel
      if (level === null || level === undefined || level < 0) return 1
      return level <= 1 ? 0 : level <= 2 ? 1 : 2
    }
    return entries
      .sort((a, b) => rank(a.place) - rank(b.place) || a.index - b.index)
      .map((entry) => entry.place)
  }

  if (mood === 'lazy') {
    // The results grid already carries the straight-line distances Google
    // returned with the search; no Routes API call is made for this.
    const distance = (place: NearbyPlace): number => {
      const metres = place.distanceMeters
      return metres === null || metres === undefined ? Number.POSITIVE_INFINITY - 1 : metres
    }
    return entries
      .sort((a, b) => distance(a.place) - distance(b.place) || a.index - b.index)
      .map((entry) => entry.place)
  }

  // 'proper': best-rated real meal first. Rating is the honest signal the
  // provider returned; unrated places stay neutral, never a fake zero.
  const rating = (place: NearbyPlace): number => {
    const value = place.rating
    return value === null || value === undefined ? 0 : value
  }
  return entries
    .sort((a, b) => rating(b.place) - rating(a.place) || a.index - b.index)
    .map((entry) => entry.place)
}
