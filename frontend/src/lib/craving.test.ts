import { describe, expect, it } from 'vitest'
import { CRAVING_OPTIONS, cravingHasCategoryData, sortByCraving } from './craving'
import type { NearbyPlace } from '../types/place'

function place(id: string, category: string | null): NearbyPlace {
  return {
    placeId: id,
    name: id,
    category,
    distanceMeters: 100,
  }
}

describe('craving options', () => {
  it('exposes exactly the six specified cravings', () => {
    expect(CRAVING_OPTIONS.map((option) => option.id)).toEqual([
      'spicy',
      'soupy',
      'rice',
      'noodles',
      'light',
      'surprise',
    ])
  })
})

describe('sortByCraving', () => {
  const results = [
    place('cafe-one', 'cafe'),
    place('malaysian-one', 'malaysian_restaurant'),
    place('chinese-one', 'chinese_restaurant'),
    place('no-category', null),
  ]

  it('puts craving matches first and keeps the rest below', () => {
    const sorted = sortByCraving(results, 'rice')
    expect(sorted.map((p) => p.placeId).slice(0, 3)).toEqual([
      'malaysian-one',
      'chinese-one',
      'cafe-one',
    ])
    expect(sorted).toHaveLength(4)
  })

  it('keeps the original order when no result matches', () => {
    const allCafes = [place('a', 'cafe'), place('b', 'bakery')]
    expect(sortByCraving(allCafes, 'noodles').map((p) => p.placeId)).toEqual(['a', 'b'])
  })

  it('surprise returns the results untouched', () => {
    expect(sortByCraving(results, 'surprise')).toEqual(results)
  })

  it('never removes non-matching places', () => {
    const sorted = sortByCraving(results, 'light')
    expect(sorted).toHaveLength(results.length)
  })
})

describe('cravingHasCategoryData', () => {
  it('is false when no result carries a matching category', () => {
    expect(cravingHasCategoryData([place('a', 'cafe')], 'spicy')).toBe(false)
  })

  it('is true when a matching category exists', () => {
    expect(cravingHasCategoryData([place('a', 'indian_restaurant')], 'spicy')).toBe(true)
  })

  it('treats missing categories as insufficient', () => {
    expect(cravingHasCategoryData([place('a', null)], 'rice')).toBe(false)
  })

  it('surprise always has data (it needs no category)', () => {
    expect(cravingHasCategoryData([place('a', null)], 'surprise')).toBe(true)
  })
})
