/**
 * Unit tests for the pure Elo rating logic in `auth-api/lib/ratings.ts`.
 * No database, no HTTP, no framework imports.
 */

import { describe, it, expect } from 'bun:test'
import {
  computeRatingChange,
  expectedScore,
  actualScore,
  applyGameToRating,
  INITIAL_RATING,
  K_FACTOR,
} from '../auth-api/lib/ratings'

describe('ratings.computeRatingChange', () => {
  it('uses K_FACTOR 32 and INITIAL_RATING 1500', () => {
    expect(K_FACTOR).toBe(32)
    expect(INITIAL_RATING).toBe(1500)
  })

  it('expectedScore is symmetric and in [0, 1]', () => {
    const e = expectedScore(1500, 1500)
    expect(e).toBe(0.5)
    expect(expectedScore(1600, 1400)).toBeGreaterThan(0.5)
    expect(expectedScore(1400, 1600)).toBeLessThan(0.5)
    expect(expectedScore(2000, 1000)).toBeCloseTo(1, 1)
    expect(expectedScore(1000, 2000)).toBeCloseTo(0, 1)
  })

  it('actualScore maps win/draw/loss', () => {
    expect(actualScore('win')).toBe(1)
    expect(actualScore('draw')).toBe(0.5)
    expect(actualScore('loss')).toBe(0)
  })

  it('a win against an equal opponent gains ~+16', () => {
    const r = computeRatingChange(1500, 1500, 'win')
    expect(r.expected).toBe(0.5)
    expect(r.actual).toBe(1)
    expect(r.change).toBe(16)
    expect(r.newRating).toBe(1516)
  })

  it('a loss against an equal opponent loses ~-16', () => {
    const r = computeRatingChange(1500, 1500, 'loss')
    expect(r.change).toBe(-16)
    expect(r.newRating).toBe(1484)
  })

  it('a draw against an equal opponent changes nothing', () => {
    const r = computeRatingChange(1500, 1500, 'draw')
    expect(r.change).toBe(0)
    expect(r.newRating).toBe(1500)
  })

  it('beating a much higher-rated opponent gains more than the favorite does', () => {
    const underdogWin = computeRatingChange(1000, 2000, 'win')
    const favoriteWin = computeRatingChange(2000, 1000, 'win')
    expect(underdogWin.change).toBeGreaterThan(favoriteWin.change)
    expect(underdogWin.change).toBeGreaterThan(0)
  })

  it('floors the rating at 100', () => {
    const r = computeRatingChange(100, 2000, 'loss')
    expect(r.newRating).toBeGreaterThanOrEqual(100)
  })

  it('supports a custom K factor', () => {
    const k16 = computeRatingChange(1500, 1500, 'win', 16)
    expect(k16.change).toBe(8)
    expect(k16.newRating).toBe(1508)
  })
})

describe('ratings.applyGameToRating', () => {
  it('creates a rating at the initial value when absent', () => {
    const out = applyGameToRating(
      { userId: 'u1', gameId: 'g1', timeControl: 'blitz', result: 'win', opponentRating: 1500 },
      {}
    )
    expect(out.rating).toBe(1516)
    expect(out.gamesPlayed).toBe(1)
    expect(out.wins).toBe(1)
    expect(out.losses).toBe(0)
    expect(out.draws).toBe(0)
    expect(out.highestRating).toBe(1516)
    expect(out.history.ratingBefore).toBe(1500)
    expect(out.history.ratingAfter).toBe(1516)
    expect(out.history.change).toBe(16)
    expect(out.history.result).toBe('win')
  })

  it('accumulates over repeated games', () => {
    let state: any = {}
    state = applyGameToRating({ userId: 'u1', gameId: 'g1', timeControl: 'blitz', result: 'win', opponentRating: 1500 }, state)
    expect(state.rating).toBe(1516)
    expect(state.gamesPlayed).toBe(1)
    state = applyGameToRating({ userId: 'u1', gameId: 'g2', timeControl: 'blitz', result: 'loss', opponentRating: 1516 }, state)
    expect(state.gamesPlayed).toBe(2)
    expect(state.losses).toBe(1)
    expect(state.wins).toBe(1)
    expect(state.highestRating).toBe(1516)
  })

  it('tracks draws correctly', () => {
    const out = applyGameToRating(
      { userId: 'u1', gameId: 'g1', timeControl: 'rapid', result: 'draw', opponentRating: 1500 },
      {}
    )
    expect(out.draws).toBe(1)
    expect(out.wins).toBe(0)
    expect(out.losses).toBe(0)
    expect(out.history.change).toBe(0)
  })
})
