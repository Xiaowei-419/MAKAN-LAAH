import type { BudgetStatus, NearbyPlace } from '../types/place'

/**
 * Student Budget Mode — RM budget selection over the EXISTING results.
 *
 * Honesty rules (mirroring the backend's PlaceMapper policy):
 * - Google price levels are broad categories, never exact RM menu prices,
 *   so a level-based match is at best POSSIBLY_FITS. FITS_BUDGET stays
 *   reserved for future verified menu prices and is never emitted here.
 * - Unknown price data is PRICE_UNKNOWN, never a confirmed match.
 * - No RM amounts are invented for individual restaurants.
 */

export interface StudentBudgetOption {
  /** Ringgit ceiling the user picked. */
  rm: number
  label: string
  /**
   * Google price levels plausibly within this RM band, based on Google's
   * published guidance (level 1 ≈ under ~RM40 typical for MY, each level
   * roughly doubles). A category can only suggest fit — never confirm it.
   */
  maxPriceLevel: number
}

/** The ONE unified budget filter options ("What's your makan budget?"). */
export const MAKAN_BUDGET_OPTIONS: StudentBudgetOption[] = [
  { rm: 10, label: 'Up to RM10', maxPriceLevel: 1 },
  { rm: 15, label: 'Up to RM15', maxPriceLevel: 1 },
  { rm: 20, label: 'Up to RM20', maxPriceLevel: 2 },
  { rm: 30, label: 'Up to RM30', maxPriceLevel: 2 },
]

export function studentBudgetOption(rm: number): StudentBudgetOption | null {
  return MAKAN_BUDGET_OPTIONS.find((option) => option.rm === rm) ?? null
}

/** Display label for a selected RM ceiling, e.g. summary chips. */
export function makanBudgetLabel(rm: number | null): string {
  if (rm === null) {
    return 'Any budget'
  }
  return studentBudgetOption(rm)?.label ?? `Up to RM${rm}`
}

/**
 * Classifies one place against the selected student budget using only the
 * price level the provider returned. Mirrors the backend logic so the
 * on-card label and the search-level budget status agree.
 */
export function studentBudgetStatus(place: NearbyPlace, rm: number): BudgetStatus | null {
  const option = studentBudgetOption(rm)
  if (!option) {
    return null
  }
  const priceLevel = place.priceLevel
  if (priceLevel === null || priceLevel === undefined || priceLevel < 0) {
    return 'PRICE_UNKNOWN'
  }
  if (priceLevel > option.maxPriceLevel) {
    return 'ABOVE_BUDGET'
  }
  return 'POSSIBLY_FITS'
}

/**
 * Ordering for budget mode: matches first, unknowns keep their positions in
 * the middle, above-budget last. Nothing is removed — the user decides with
 * full information unless they explicitly hide unknown prices.
 */
export function sortByStudentBudget(results: NearbyPlace[], rm: number): NearbyPlace[] {
  const rank = (status: BudgetStatus | null): number => {
    if (status === 'POSSIBLY_FITS' || status === 'FITS_BUDGET') return 0
    if (status === null || status === 'PRICE_UNKNOWN') return 1
    return 2
  }
  return results
    .map((place, index) => ({ place, index, status: studentBudgetStatus(place, rm) }))
    .sort((a, b) => rank(a.status) - rank(b.status) || a.index - b.index)
    .map((entry) => entry.place)
}
