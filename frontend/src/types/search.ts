import type { SelectedLocation } from './location'
import type { TransportMode } from './transport'

export interface SearchFilters {
  location: SelectedLocation
  radiusMeters: number
  budget: number | null
  category: string | null
  openNow: boolean
  transport: TransportMode
}
