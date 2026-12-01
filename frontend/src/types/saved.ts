export interface SavedPlace {
  placeId: string
  name: string
  address?: string | null
  category?: string | null
  rating?: number | null
  photoUrl?: string | null
  lat?: number | null
  lng?: number | null
  savedAt?: string | null
}

export interface SavedPlacesResponse {
  results: SavedPlace[]
  count: number
}

export interface SavedPlaceSnapshot {
  name: string
  address?: string | null
  category?: string | null
  rating?: number | null
  photoUrl?: string | null
  lat?: number | null
  lng?: number | null
}

export interface SavePlaceInput {
  placeId: string
  snapshot: SavedPlaceSnapshot
}
