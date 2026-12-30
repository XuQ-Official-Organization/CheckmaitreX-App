import { describe, expect, test } from 'bun:test'

import {
  getBadgeTier,
  getEvolutionMarkCount,
} from '../frontend/shared/features/streak/frontend/data/streakConfig'
import { getStreakTierTheme } from '../frontend/shared/features/streak/frontend/data/streakTheme'

describe('streak tier thresholds', () => {
  test('preserves the existing tier boundaries', () => {
    expect(getBadgeTier(0)).toBe('starter')
    expect(getBadgeTier(29)).toBe('starter')
    expect(getBadgeTier(30)).toBe('awakened')
    expect(getBadgeTier(59)).toBe('awakened')
    expect(getBadgeTier(60)).toBe('advanced')
    expect(getBadgeTier(99)).toBe('advanced')
    expect(getBadgeTier(100)).toBe('master')
    expect(getBadgeTier(299)).toBe('master')
    expect(getBadgeTier(300)).toBe('royal')
    expect(getBadgeTier(499)).toBe('royal')
    expect(getBadgeTier(500)).toBe('legendary')
    expect(getBadgeTier(999)).toBe('legendary')
    expect(getBadgeTier(1000)).toBe('mythic')
    expect(getBadgeTier(1499)).toBe('mythic')
    expect(getBadgeTier(1500)).toBe('transcendent')
    expect(getBadgeTier(1824)).toBe('transcendent')
    expect(getBadgeTier(1825)).toBe('legacy')
    expect(getBadgeTier(3649)).toBe('legacy')
    expect(getBadgeTier(3650)).toBe('eternal')
  })

  test('caps evolution marks visually at 36', () => {
    expect(getEvolutionMarkCount(99)).toBe(0)
    expect(getEvolutionMarkCount(100)).toBe(1)
    expect(getEvolutionMarkCount(3649)).toBe(36)
    expect(getEvolutionMarkCount(100000)).toBe(36)
  })

  test('tier theme colors stay in sync with the badge CSS', () => {
    expect(getStreakTierTheme(1)).toMatchObject({
      tier: 'starter',
      label: 'Starter',
      color: '#d9b45b',
    })
    expect(getStreakTierTheme(60)).toMatchObject({
      tier: 'advanced',
      color: '#9bd5ff',
    })
    expect(getStreakTierTheme(1000)).toMatchObject({
      tier: 'mythic',
      color: '#a9e7ff',
    })
    expect(getStreakTierTheme(3650)).toMatchObject({
      tier: 'eternal',
      color: '#fff9df',
    })
  })
})