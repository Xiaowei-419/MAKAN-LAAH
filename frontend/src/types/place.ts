/**
 * Mirrors the implemented `/api/v1/places/*` contracts. Fields are optional
 * because the Google Places API does not always return a rating, price level,
 * photo or hours. The UI must omit what it does not have — never invent it.
 */
export interface NearbyPlace {
  placeId: string
  name: string
  category?: string | null
  address?: string | null
  rating?: number | null
  reviewCount?: number | null
  priceLevel?: number | null
  distanceMeters?: number | null
  openNow?: boolean | null
  photoUrl?: string | null
  lat?: number | null
  lng?: number | null
  score?: number | null
  reasons?: string[] | null
}

export interface NearbySearchResponse {
  results: NearbyPlace[]
  count: number
}

export interface PlaceDetails extends NearbyPlace {
  phoneNumber?: string | null
  website?: string | null
  mapsUrl?: string | null
  openingHours?: string[] | null
}
