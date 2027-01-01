/**
 * Unit tests for the pure streak logic in `auth-api/lib/streak.ts`.
 * No database, no HTTP, no framework imports.
 */

import { describe, it, expect } from 'bun:test'
import {
  computeNextStreak,
  utcDateKey,
  previousUtcDateKey,
  initialStreakState,
} from '../auth-api/lib/streak'

describe('streak.utcDateKey', () => {
  it('returns a UTC calendar date string', () => {
    const d = new Date(Date.UTC(2027, 0, 1, 23, 0, 0))
    expect(utcDateKey(d)).toBe('2027-01-01')
  })
})

describe('streak.previousUtcDateKey', () => {
  it('returns yesterday UTC', () => {
    expect(previousUtcDateKey(new Date(Date.UTC(2027, 0, 2)))).toBe('2027-01-01')
  })
})

describe('streak.initialStreakState', () => {
  it('starts empty', () => {
    const s = initialStreakState('daily')
    expect(s.currentStreak).toBe(0)
    expect(s.longestStreak).toBe(0)
    expect(s.lastActivityDate).toBeNull()
  })
})

describe('streak.computeNextStreak', () => {
  const base = (last: string | null, current = 0, longest = 0) =>
    initialStreakState('daily') &&
    ({ currentStreak: current, longestStreak: longest, lastActivityDate: last, freezeUsedDates: [], maxFreezes: 3 })

  it('claiming today when already claimed today is a no-op', () => {
    const today = '2027-01-05'
    const res = computeNextStreak(base(today, 5, 5), today)
    expect(res.changed).toBe(false)
    expect(res.reason).toBe('claimed-today')
    expect(res.newStreak.currentStreak).toBe(5)
    expect(res.newStreak.longestStreak).toBe(5)
  })

  it('extends on a consecutive calendar day', () => {
    const yesterday = previousUtcDateKey(new Date(Date.UTC(2027, 0, 5)))
    const today = '2027-01-05'
    const res = computeNextStreak(base(yesterday, 5, 5), today)
    expect(res.changed).toBe(true)
    expect(res.reason).toBe('extended')
    expect(res.newStreak.currentStreak).toBe(6)
    expect(res.newStreak.longestStreak).toBe(6)
  })

  it('resets after a gap longer than one day', () => {
    const res = computeNextStreak(base('2027-01-01', 10, 10), '2027-01-05')
    expect(res.changed).toBe(true)
    expect(res.reason).toBe('reset')
    expect(res.newStreak.currentStreak).toBe(1)
    expect(res.newStreak.longestStreak).toBe(10) // best preserved
  })

  it('records best-streak when extending beyond previous best', () => {
    const yesterday = previousUtcDateKey(new Date(Date.UTC(2027, 0, 5)))
    const today = '2027-01-05'
    const res = computeNextStreak(base(yesterday, 4, 4), today)
    expect(res.newStreak.currentStreak).toBe(5)
    expect(res.newStreak.longestStreak).toBe(5)
  })

  it('freeze used today preserves streak without extending', () => {
    const today = '2027-01-05'
    // Last activity long before yesterday; freeze today prevents reset.
    const state = { ...base('2027-01-01', 5, 5), freezeUsedDates: [today] }
    const res = computeNextStreak(state, today)
    expect(res.reason).toBe('frozen')
    expect(res.newStreak.currentStreak).toBe(5)
    expect(res.newStreak.lastActivityDate).toBe(today)
  })

  it('initial user (no last date) starts streak at 1', () => {
    const res = computeNextStreak(base(null, 0, 0), '2027-01-05')
    expect(res.reason).toBe('reset')
    expect(res.newStreak.currentStreak).toBe(1)
    expect(res.newStreak.longestStreak).toBe(1)
  })
})
