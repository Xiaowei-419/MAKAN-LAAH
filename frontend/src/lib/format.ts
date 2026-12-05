import type { BudgetStatus } from '../types/place'
import { API_BASE_URL } from './env'

const PRICE_LEVEL_LABELS: Record<number, string> = {
  1: 'Inexpensive',
  2: 'Moderate',
  3: 'Expensive',
  4: 'Very expensive',
}

export function formatDistance(meters?: number | null): string | null {
  if (meters === null || meters === undefined || !Number.isFinite(meters)) {
    return null
  }
  if (meters < 1000) {
    return `${Math.round(meters)} m`
  }
  const km = meters / 1000
  return `${km >= 10 ? Math.round(km) : km.toFixed(1)} km`
}

export function formatDuration(seconds?: number | null): string | null {
  if (seconds === null || seconds === undefined || !Number.isFinite(seconds)) {
    return null
  }
  const totalMinutes = Math.round(seconds / 60)
  if (totalMinutes < 1) {
    return '< 1 min'
  }
  if (totalMinutes < 60) {
    return `${totalMinutes} min`
  }
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  return minutes === 0 ? `${hours} h` : `${hours} h ${minutes} min`
}

export function formatRating(rating?: number | null): string | null {
  if (rating === null || rating === undefined || !Number.isFinite(rating)) {
    return null
  }
  return rating.toFixed(1)
}

export function formatReviewCount(count?: number | null): string | null {
  if (count === null || count === undefined || !Number.isFinite(count)) {
    return null
  }
  return new Intl.NumberFormat('en-MY').format(count)
}

export function formatPriceLevel(level?: number | null): string | null {
  if (level === null || level === undefined) {
    return null
  }
  return PRICE_LEVEL_LABELS[level] ?? null
}

/**
 * Scores from the API are 0–100. Values are clamped defensively so a bad
 * payload cannot render a misleading percentage.
 */
export function formatScore(score?: number | null): string | null {
  if (score === null || score === undefined || !Number.isFinite(score)) {
    return null
  }
  const percent = Math.max(0, Math.min(100, score))
  return `${Math.round(percent)}% match`
}

/** Turns `malaysian_restaurant` into `Malaysian Restaurant` for display. */
export function humanizeCategory(category?: string | null): string | null {
  if (!category) {
    return null
  }
  return category
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (character) => character.toUpperCase())
}

export function formatOpeningState(openNow?: boolean | null): string | null {
  if (openNow === null || openNow === undefined) {
    return null
  }
  return openNow ? 'Open now' : 'Closed now'
}

/**
 * The backend returns photo URLs as paths on the API (`/api/v1/places/photo/…`)
 * because the Google key must stay server-side. Prefix them with the API base
 * URL so the browser loads the image from our backend, not from Google.
 */
export function resolvePhotoUrl(photoUrl?: string | null): string | null {
  if (!photoUrl) {
    return null
  }
  if (/^https?:\/\//i.test(photoUrl)) {
    return photoUrl
  }
  return `${API_BASE_URL}${photoUrl.startsWith('/') ? '' : '/'}${photoUrl}`
}

/**
 * Friendly copy for the honest budget statuses. These deliberately never
 * claim a confirmed RM price: Google price levels are broad categories.
 */
export function budgetStatusCopy(status?: BudgetStatus | null): {
  label: string
  detail: string
  tone: 'success' | 'info' | 'muted' | 'danger'
} | null {
  switch (status) {
    case 'FITS_BUDGET':
      return { label: 'Wallet approved!', detail: 'Verified prices fit your budget.', tone: 'success' }
    case 'POSSIBLY_FITS':
      return {
        label: 'Maybe can, check the menu first.',
        detail: 'The price category suggests it should be affordable, but no exact menu price is known.',
        tone: 'info',
      }
    case 'PRICE_UNKNOWN':
      return {
        label: 'Price unknown. Don\u2019t blame us later.',
        detail: 'No reliable price information for this place.',
        tone: 'muted',
      }
    case 'ABOVE_BUDGET':
      return {
        label: 'Wallet says not today.',
        detail: 'The price category is above your budget.',
        tone: 'danger',
      }
    default:
      return null
  }
}

export function displayNameFromEmail(email?: string | null): string {
  if (!email) {
    return 'Friend'
  }
  const local = email.split('@')[0] ?? ''
  if (!local) {
    return 'Friend'
  }
  return local
    .split(/[._-]/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}
