import { describe, expect, it } from 'vitest'
import {
  MAKAN_BUDGET_OPTIONS,
  makanBudgetLabel,
  sortByStudentBudget,
  studentBudgetStatus,
} from './studentBudget'
import type { NearbyPlace } from '../types/place'

function place(id: string, priceLevel: number | null): NearbyPlace {
  return { placeId: id, name: id, priceLevel }
}

describe('budget options', () => {
  it('exposes exactly the four specified RM ceilings', () => {
    expect(MAKAN_BUDGET_OPTIONS.map((option) => option.rm)).toEqual([10, 15, 20, 30])
  })

  it('labels options as "Up to RM" ceilings', () => {
    expect(MAKAN_BUDGET_OPTIONS.map((option) => option.label)).toEqual([
      'Up to RM10',
      'Up to RM15',
      'Up to RM20',
      'Up to RM30',
    ])
  })
})

describe('makanBudgetLabel', () => {
  it('returns the option label or Any budget', () => {
    expect(makanBudgetLabel(15)).toBe('Up to RM15')
    expect(makanBudgetLabel(null)).toBe('Any budget')
  })
})

describe('studentBudgetStatus', () => {
  it('unknown price level is PRICE_UNKNOWN, never a confirmed match', () => {
    expect(studentBudgetStatus(place('a', null), 10)).toBe('PRICE_UNKNOWN')
    expect(studentBudgetStatus({ ...place('a', null), priceLevel: undefined }, 20)).toBe('PRICE_UNKNOWN')
  })

  it('a category within the band is POSSIBLY_FITS, not FITS_BUDGET', () => {
    expect(studentBudgetStatus(place('a', 1), 10)).toBe('POSSIBLY_FITS')
    expect(studentBudgetStatus(place('a', 2), 20)).toBe('POSSIBLY_FITS')
  })

  it('a category above the band is ABOVE_BUDGET', () => {
    expect(studentBudgetStatus(place('a', 4), 10)).toBe('ABOVE_BUDGET')
    expect(studentBudgetStatus(place('a', 3), 20)).toBe('ABOVE_BUDGET')
  })

  it('returns null for a budget that is not one of the options', () => {
    expect(studentBudgetStatus(place('a', 1), 7)).toBeNull()
  })
})

describe('sortByStudentBudget', () => {
  it('orders possibly-fits first, unknown middle, above-budget last', () => {
    const results = [
      place('above', 4),
      place('unknown', null),
      place('fits', 1),
    ]
    expect(sortByStudentBudget(results, 10).map((p) => p.placeId)).toEqual([
      'fits',
      'unknown',
      'above',
    ])
  })

  it('keeps the original order within the same class', () => {
    const results = [place('a', 1), place('b', 1)]
    expect(sortByStudentBudget(results, 10).map((p) => p.placeId)).toEqual(['a', 'b'])
  })
})
