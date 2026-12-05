import type { TransportMode } from '../types/transport'
import { numberParam } from './query'

export interface RadiusOption {
  value: number
  label: string
}

export interface BudgetOption {
  value: number | null
  label: string
  hint: string
}

export interface CategoryOption {
  value: string | null
  label: string
}

export interface TransportOption {
  value: TransportMode
  label: string
  shortLabel: string
  icon: string
}

export const RADIUS_OPTIONS: RadiusOption[] = [
  { value: 500, label: '500 m' },
  { value: 1000, label: '1 km' },
  { value: 1500, label: '1.5 km' },
  { value: 2000, label: '2 km' },
  { value: 3000, label: '3 km' },
  { value: 5000, label: '5 km' },
]

export const DEFAULT_RADIUS_METERS = 1500

/**
 * Google price levels 1–4, used as budget *upper bounds*. We deliberately do
 * not translate these into exact ringgit bands — a price level is a broad
 * category, so results are only ever reported as "possibly fits", never as a
 * confirmed RM price.
 */
export const BUDGET_OPTIONS: BudgetOption[] = [
  { value: null, label: 'Any budget', hint: 'Show every price level' },
  { value: 1, label: 'Up to inexpensive', hint: 'Price level 1 and cheaper' },
  { value: 2, label: 'Up to moderate', hint: 'Price level 2 and cheaper' },
  { value: 3, label: 'Up to expensive', hint: 'Price level 3 and cheaper' },
  { value: 4, label: 'Up to very expensive', hint: 'Price level 4 and cheaper' },
]

/** Values map to Google Places (New) primary types the backend can request. */
export const CATEGORY_OPTIONS: CategoryOption[] = [
  { value: null, label: 'Any food type' },
  { value: 'restaurant', label: 'Restaurant' },
  { value: 'cafe', label: 'Café' },
  { value: 'bakery', label: 'Bakery' },
  { value: 'meal_takeaway', label: 'Takeaway' },
  { value: 'fast_food_restaurant', label: 'Fast food' },
  { value: 'breakfast_restaurant', label: 'Breakfast' },
  { value: 'malaysian_restaurant', label: 'Malaysian' },
  { value: 'chinese_restaurant', label: 'Chinese' },
  { value: 'indian_restaurant', label: 'Indian' },
  { value: 'seafood_restaurant', label: 'Seafood' },
  { value: 'vegetarian_restaurant', label: 'Vegetarian' },
  { value: 'dessert_shop', label: 'Dessert' },
]

export const TRANSPORT_OPTIONS: TransportOption[] = [
  { value: 'WALK', label: 'Walking', shortLabel: 'Walk', icon: 'bi-person-walking' },
  { value: 'DRIVE', label: 'Car', shortLabel: 'Car', icon: 'bi-car-front-fill' },
  { value: 'TRANSIT', label: 'Public transport', shortLabel: 'Transit', icon: 'bi-bus-front-fill' },
]

export function budgetLabel(value: number | null): string {
  return BUDGET_OPTIONS.find((option) => option.value === value)?.label ?? 'Any budget'
}

export function categoryLabel(value: string | null): string {
  return CATEGORY_OPTIONS.find((option) => option.value === value)?.label ?? 'Any food type'
}

export function transportOption(mode: TransportMode): TransportOption {
  return TRANSPORT_OPTIONS.find((option) => option.value === mode) ?? TRANSPORT_OPTIONS[0]
}

export function parseTransportMode(value: string | null): TransportMode {
  return TRANSPORT_OPTIONS.some((option) => option.value === value)
    ? (value as TransportMode)
    : 'WALK'
}

export function parseBudgetLevel(value: string | null): number | null {
  const parsed = numberParam(value)
  return parsed !== null && parsed >= 1 && parsed <= 4 ? parsed : null
}

export function parseCategoryType(value: string | null): string | null {
  return CATEGORY_OPTIONS.some((option) => option.value === value) ? value : null
}

export function parseRadiusMeters(value: string | null): number {
  const parsed = numberParam(value)
  return RADIUS_OPTIONS.some((option) => option.value === parsed)
    ? (parsed as number)
    : DEFAULT_RADIUS_METERS
}
