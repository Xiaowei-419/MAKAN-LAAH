export interface Coordinates {
  lat: number
  lng: number
}

export type LocationSource = 'area' | 'current'

export interface SelectedLocation extends Coordinates {
  /** Human-readable label shown in the UI and kept in the URL. */
  label: string
  source: LocationSource
}

export interface AreaOption extends Coordinates {
  id: string
  label: string
  state: string
}
