/**
 * User preferences as returned by `/api/v1/preferences`.
 *
 * `defaultBudget` stores a Google price level (1–4) used as a budget upper
 * bound, matching the Discover page's budget filter — not a ringgit amount.
 */
export interface UserPreferences {
  userId: string
  preferredFoodTypes: string[]
  defaultBudget: number | null
  maxRadiusM: number | null
  preferredModes: string[]
  updatedAt: string
}

export interface UpdatePreferencesInput {
  preferredFoodTypes?: string[]
  defaultBudget?: number | null
  maxRadiusM?: number
  preferredModes?: string[]
}

/** Non-optional snapshot of stored preferences, as consumed by the Discover page. */
export interface SavedFilters {
  preferredFoodTypes: string[]
  defaultBudget: number | null
  maxRadiusM: number | null
  preferredModes: string[]
}
