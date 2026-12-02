import type { PlaceDetails } from './place'
import type { TransportMode, TransportRoute } from './transport'

/**
 * Mirrors `POST /api/v1/recommendations`.
 *
 * Every score is 0–100 or `null`. A `null` means the source data was missing;
 * the UI must show that honestly instead of treating it as zero.
 */
export interface RecommendationComponents {
  cuisine: number | null
  budget: number | null
  rating: number | null
  distance: number | null
}

export interface RecommendationModeScore {
  mode: TransportMode
  accessibilityScore: number | null
  finalScore: number | null
}

export interface RecommendationSummary {
  foodMatchScore: number | null
  components: RecommendationComponents
  finalScores: RecommendationModeScore[]
  reasons: string[]
}

export interface PlaceRecommendation {
  place: PlaceDetails
  routes: TransportRoute[]
  recommendation: RecommendationSummary
}
