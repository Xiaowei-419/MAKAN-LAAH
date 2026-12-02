import { describe, expect, it } from 'vitest'
import {
  formatDistance,
  formatDuration,
  formatPriceLevel,
  formatRating,
  formatReviewCount,
  formatScore,
} from './format'

describe('formatScore', () => {
  it('treats API scores as 0-100 percentages', () => {
    expect(formatScore(91.6)).toBe('92% match')
    expect(formatScore(0)).toBe('0% match')
    expect(formatScore(100)).toBe('100% match')
  })

  it('clamps out-of-range values instead of showing a misleading percentage', () => {
    expect(formatScore(-5)).toBe('0% match')
    expect(formatScore(150)).toBe('100% match')
  })

  it('returns null for missing or non-finite values', () => {
    expect(formatScore(null)).toBeNull()
    expect(formatScore(undefined)).toBeNull()
    expect(formatScore(Number.NaN)).toBeNull()
  })
})

describe('formatDistance', () => {
  it('uses metres below one kilometre and kilometres above it', () => {
    expect(formatDistance(0)).toBe('0 m')
    expect(formatDistance(445)).toBe('445 m')
    expect(formatDistance(1500)).toBe('1.5 km')
    expect(formatDistance(12400)).toBe('12 km')
  })

  it('returns null when the distance is unknown', () => {
    expect(formatDistance(null)).toBeNull()
    expect(formatDistance(undefined)).toBeNull()
  })
})

describe('formatDuration', () => {
  it('renders minutes and hours from real seconds', () => {
    expect(formatDuration(480)).toBe('8 min')
    expect(formatDuration(3600)).toBe('1 h')
    expect(formatDuration(3900)).toBe('1 h 5 min')
    expect(formatDuration(10)).toBe('< 1 min')
  })

  it('returns null when the duration is unknown', () => {
    expect(formatDuration(null)).toBeNull()
    expect(formatDuration(undefined)).toBeNull()
  })
})

describe('formatRating and formatReviewCount', () => {
  it('renders one decimal and grouped review counts', () => {
    expect(formatRating(4.7)).toBe('4.7')
    expect(formatReviewCount(2804)).toBe('2,804')
  })

  it('returns null for missing values', () => {
    expect(formatRating(null)).toBeNull()
    expect(formatReviewCount(null)).toBeNull()
  })
})

describe('formatPriceLevel', () => {
  it('only labels the Google price levels the UI understands', () => {
    expect(formatPriceLevel(1)).toBe('Inexpensive')
    expect(formatPriceLevel(2)).toBe('Moderate')
    expect(formatPriceLevel(4)).toBe('Very expensive')
  })

  it('does not invent a label for unknown levels', () => {
    expect(formatPriceLevel(null)).toBeNull()
    expect(formatPriceLevel(0)).toBeNull()
    expect(formatPriceLevel(9)).toBeNull()
  })
})
