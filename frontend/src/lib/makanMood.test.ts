import { describe, expect, it } from 'vitest'
import { MAKAN_MOOD_OPTIONS, sortByMakanMood } from './makanMood'
import type { NearbyPlace } from '../types/place'

function place(overrides: Partial<NearbyPlace> & { placeId: string }): NearbyPlace {
  return { name: overrides.placeId, ...overrides }
}

describe('makan mood options', () => {
  it('exposes exactly the four specified moods', () => {
    expect(MAKAN_MOOD_OPTIONS.map((option) => option.id)).toEqual([
      'broke',
      'lazy',
      'proper',
      'anything',
    ])
    expect(MAKAN_MOOD_OPTIONS.map((option) => option.label)).toEqual([
      'Broke but hungry',
      'Too lazy to travel',
      'Want a proper meal',
      'Anything lah!',
    ])
  })
})

describe('sortByMakanMood', () => {
  const results = [
    place({ placeId: 'far-pricey', distanceMeters: 900, priceLevel: 4, rating: 4.9 }),
    place({ placeId: 'near-cheap', distanceMeters: 100, priceLevel: 1, rating: 3.5 }),
    place({ placeId: 'unknown', distanceMeters: null, priceLevel: null, rating: null }),
    place({ placeId: 'mid', distanceMeters: 400, priceLevel: 2, rating: 4.2 }),
  ]

  it('broke: cheaper price categories first, unknown neutral, expensive last', () => {
    const ids = sortByMakanMood(results, 'broke').map((p) => p.placeId)
    expect(ids[0]).toBe('near-cheap')
    expect(ids[ids.length - 1]).toBe('far-pricey')
    expect(ids).toContain('unknown')
    expect(sortByMakanMood(results, 'broke')).toHaveLength(4)
  })

  it('broke reuses the budget classification when a budget is selected', () => {
    const ids = sortByMakanMood(results, 'broke', { makanBudgetRm: 10 }).map((p) => p.placeId)
    // Level 1 possibly fits RM10 -> first; levels 2 and 4 are above budget.
    expect(ids[0]).toBe('near-cheap')
    expect(ids).toContain('mid')
    expect(ids).toContain('far-pricey')
    // Unknown price stays present, never removed.
    expect(ids).toContain('unknown')
  })

  it('lazy: shorter distances first, unknown stays neutral (never zero)', () => {
    const ids = sortByMakanMood(results, 'lazy').map((p) => p.placeId)
    expect(ids[0]).toBe('near-cheap')
    expect(ids[1]).toBe('mid')
    // Unknown distance is not ranked as a fake zero; it keeps a later position.
    expect(ids.indexOf('unknown')).toBeGreaterThan(1)
  })

  it('proper: best rating first, unrated stays present (never removed)', () => {
    const ids = sortByMakanMood(results, 'proper').map((p) => p.placeId)
    expect(ids[0]).toBe('far-pricey')
    // Ranked by real ratings: 4.9 > 4.2 > 3.5 > unrated.
    expect(ids.indexOf('mid')).toBe(1)
    expect(ids.indexOf('near-cheap')).toBe(2)
    expect(ids).toContain('unknown')
    expect(ids).toHaveLength(4)
  })

  it('anything returns the results untouched', () => {
    expect(sortByMakanMood(results, 'anything')).toEqual(results)
  })

  it('never removes places with missing data', () => {
    ;(['broke', 'lazy', 'proper'] as const).forEach((mood) => {
      expect(sortByMakanMood(results, mood)).toHaveLength(results.length)
    })
  })

  it('keeps the incoming order for ties', () => {
    const ties = [
      place({ placeId: 'a', rating: 4.5 }),
      place({ placeId: 'b', rating: 4.5 }),
    ]
    expect(sortByMakanMood(ties, 'proper').map((p) => p.placeId)).toEqual(['a', 'b'])
  })
})
