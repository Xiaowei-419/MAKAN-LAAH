/**
 * A saved place as returned by `/api/v1/saved-places`.
 *
 * The database currently stores only the provider place id, an optional note and
 * the save timestamp. Display data (name, rating, photo) is not stored, so the UI
 * must link back to the place id instead of inventing details.
 */
export interface SavedPlace {
  id: string
  placeId: string
  note: string | null
  createdAt: string
}

export interface SavedPlacesResponse {
  results: SavedPlace[]
  count: number
}

export interface SavePlaceInput {
  placeId: string
  note?: string | null
}
