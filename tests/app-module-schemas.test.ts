/**
 * App Module API Schema Tests
 * 
 * These tests validate the Zod validation schemas used by the app module
 * API endpoints (games, puzzles, streak, notifications, search, profile,
 * learn, watch, tournaments, friends, calendar, rankings).
 * 
 * No database connection is required - these tests validate the schemas
 * and request/response contracts only.
 * 
 * Run with: bun test tests/app-module-schemas.test.ts
 */

import { describe, it, expect } from 'bun:test'
import { z } from 'zod'

// Import schemas from auth-api (inline copies for test independence)
// These match the schemas defined in auth-api/index.ts

const puzzleSolveSchema = z.object({
  puzzleId: z.string().min(1),
  solved: z.boolean(),
  timeMs: z.number().positive().optional(),
})

const gameSaveSchema = z.object({
  whiteUserId: z.string().optional(),
  blackUserId: z.string().optional(),
  whiteUsername: z.string(),
  blackUsername: z.string(),
  whiteRating: z.number().optional(),
  blackRating: z.number().optional(),
  timeControl: z.enum(['bullet', 'blitz', 'rapid', 'classical', 'daily']),
  initialTime: z.number().positive(),
  increment: z.number().nonnegative().default(0),
  mode: z.string().default('standard'),
  pgn: z.string(),
  fen: z.string(),
  movesCount: z.number().nonnegative(),
  status: z.enum(['in_progress', 'completed', 'abandoned', 'draw_agreed']).default('completed'),
  result: z.enum(['white', 'black', 'draw']).optional(),
  termination: z.string().optional(),
})

const streakClaimSchema = z.object({
  streakType: z.enum(['daily', 'puzzle', 'game', 'lesson']).default('daily'),
})

const searchSchema = z.object({
  q: z.string().min(1).max(100),
  type: z.enum(['user', 'game', 'puzzle', 'course', 'video', 'tournament', 'all']).default('all'),
  limit: z.number().positive().max(50).default(20),
  cursor: z.string().optional(),
})

const lessonProgressSchema = z.object({
  lessonId: z.string(),
  completed: z.boolean().optional(),
  progressPercent: z.number().min(0).max(100).optional(),
  score: z.number().min(0).max(100).optional(),
})

const friendRequestSchema = z.object({
  targetUsername: z.string().min(4).max(15).regex(/^[a-z0-9_]+$/),
})

const friendActionSchema = z.object({
  friendshipId: z.string(),
  action: z.enum(['accept', 'decline', 'block', 'remove']),
})

const notificationReadSchema = z.object({
  notificationIds: z.array(z.string()).min(1).optional(),
  readAll: z.boolean().optional(),
})

describe('Puzzle Solve Schema', () => {
  it('accepts valid puzzle solve request', () => {
    const result = puzzleSolveSchema.safeParse({
      puzzleId: 'puzzle-123',
      solved: true,
      timeMs: 45000,
    })
    expect(result.success).toBe(true)
  })

  it('accepts puzzle solve without timeMs', () => {
    const result = puzzleSolveSchema.safeParse({
      puzzleId: 'puzzle-123',
      solved: false,
    })
    expect(result.success).toBe(true)
  })

  it('rejects missing puzzleId', () => {
    const result = puzzleSolveSchema.safeParse({
      solved: true,
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues.some((i: any) => i.path.includes('puzzleId'))).toBe(true)
    }
  })

  it('rejects negative timeMs', () => {
    const result = puzzleSolveSchema.safeParse({
      puzzleId: 'puzzle-123',
      solved: true,
      timeMs: -100,
    })
    expect(result.success).toBe(false)
  })
})

describe('Game Save Schema', () => {
  it('accepts valid completed game', () => {
    const result = gameSaveSchema.safeParse({
      whiteUsername: 'PlayerOne',
      blackUsername: 'PlayerTwo',
      timeControl: 'blitz',
      initialTime: 5,
      increment: 0,
      pgn: '1. e4 e5 2. Nf3 Nc6',
      fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
      movesCount: 40,
      status: 'completed',
      result: 'white',
      termination: 'checkmate',
    })
    expect(result.success).toBe(true)
  })

  it('accepts game with default status', () => {
    const result = gameSaveSchema.safeParse({
      whiteUsername: 'PlayerOne',
      blackUsername: 'PlayerTwo',
      timeControl: 'rapid',
      initialTime: 10,
      pgn: '1. d4 d5',
      fen: 'rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq - 0 1',
      movesCount: 2,
    })
    expect(result.success).toBe(true)
    // status should default to 'completed'
    if (result.success) {
      expect(result.data.status).toBe('completed')
    }
  })

  it('rejects invalid timeControl', () => {
    const result = gameSaveSchema.safeParse({
      whiteUsername: 'PlayerOne',
      blackUsername: 'PlayerTwo',
      timeControl: 'invalid',
      initialTime: 5,
      pgn: '1. e4',
      fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
      movesCount: 1,
    })
    expect(result.success).toBe(false)
  })

  it('rejects missing required fields', () => {
    const result = gameSaveSchema.safeParse({
      whiteUsername: 'PlayerOne',
    })
    expect(result.success).toBe(false)
  })
})

describe('Streak Claim Schema', () => {
  it('accepts valid streak claim', () => {
    const result = streakClaimSchema.safeParse({ streakType: 'daily' })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.streakType).toBe('daily')
    }
  })

  it('accepts all streak types', () => {
    for (const type of ['daily', 'puzzle', 'game', 'lesson'] as const) {
      const result = streakClaimSchema.safeParse({ streakType: type })
      expect(result.success).toBe(true)
    }
  })

  it('defaults streakType to daily', () => {
    const result = streakClaimSchema.safeParse({})
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.streakType).toBe('daily')
    }
  })

  it('rejects invalid streak type', () => {
    const result = streakClaimSchema.safeParse({ streakType: 'invalid' })
    expect(result.success).toBe(false)
  })
})

describe('Search Schema', () => {
  it('accepts valid search query', () => {
    const result = searchSchema.safeParse({
      q: 'chess openings',
      type: 'user',
      limit: 20,
    })
    expect(result.success).toBe(true)
  })

  it('defaults type to all', () => {
    const result = searchSchema.safeParse({ q: 'chess' })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.type).toBe('all')
    }
  })

  it('defaults limit to 20', () => {
    const result = searchSchema.safeParse({ q: 'chess' })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.limit).toBe(20)
    }
  })

  it('rejects empty query', () => {
    const result = searchSchema.safeParse({ q: '' })
    expect(result.success).toBe(false)
  })

  it('rejects query over 100 chars', () => {
    const result = searchSchema.safeParse({ q: 'a'.repeat(101) })
    expect(result.success).toBe(false)
  })

  it('rejects limit over 50', () => {
    const result = searchSchema.safeParse({ q: 'chess', limit: 100 })
    expect(result.success).toBe(false)
  })
})

describe('Lesson Progress Schema', () => {
  it('accepts valid lesson progress', () => {
    const result = lessonProgressSchema.safeParse({
      lessonId: 'lesson-123',
      completed: true,
      progressPercent: 100,
      score: 95,
    })
    expect(result.success).toBe(true)
  })

  it('accepts partial lesson progress', () => {
    const result = lessonProgressSchema.safeParse({
      lessonId: 'lesson-123',
      progressPercent: 50,
    })
    expect(result.success).toBe(true)
  })

  it('rejects progressPercent over 100', () => {
    const result = lessonProgressSchema.safeParse({
      lessonId: 'lesson-123',
      progressPercent: 150,
    })
    expect(result.success).toBe(false)
  })

  it('rejects negative progressPercent', () => {
    const result = lessonProgressSchema.safeParse({
      lessonId: 'lesson-123',
      progressPercent: -10,
    })
    expect(result.success).toBe(false)
  })

  it('rejects missing lessonId', () => {
    const result = lessonProgressSchema.safeParse({
      completed: true,
    })
    expect(result.success).toBe(false)
  })
})

describe('Friend Request Schema', () => {
  it('accepts valid friend request', () => {
    const result = friendRequestSchema.safeParse({ targetUsername: 'playerone' })
    expect(result.success).toBe(true)
  })

  it('rejects username with uppercase', () => {
    const result = friendRequestSchema.safeParse({ targetUsername: 'PlayerOne' })
    expect(result.success).toBe(false)
  })

  it('rejects username too short', () => {
    const result = friendRequestSchema.safeParse({ targetUsername: 'ab' })
    expect(result.success).toBe(false)
  })

  it('rejects username too long', () => {
    const result = friendRequestSchema.safeParse({ targetUsername: 'a'.repeat(16) })
    expect(result.success).toBe(false)
  })

  it('rejects username with special characters', () => {
    const result = friendRequestSchema.safeParse({ targetUsername: 'player-one' })
    expect(result.success).toBe(false)
  })
})

describe('Friend Action Schema', () => {
  it('accepts accept action', () => {
    const result = friendActionSchema.safeParse({
      friendshipId: 'friendship-123',
      action: 'accept',
    })
    expect(result.success).toBe(true)
  })

  it('accepts all actions', () => {
    for (const action of ['accept', 'decline', 'block', 'remove'] as const) {
      const result = friendActionSchema.safeParse({
        friendshipId: 'friendship-123',
        action,
      })
      expect(result.success).toBe(true)
    }
  })

  it('rejects invalid action', () => {
    const result = friendActionSchema.safeParse({
      friendshipId: 'friendship-123',
      action: 'ignore',
    })
    expect(result.success).toBe(false)
  })

  it('rejects missing friendshipId', () => {
    const result = friendActionSchema.safeParse({ action: 'accept' })
    expect(result.success).toBe(false)
  })
})

describe('Notification Read Schema', () => {
  it('accepts readAll flag', () => {
    const result = notificationReadSchema.safeParse({ readAll: true })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.readAll).toBe(true)
    }
  })

  it('accepts notificationIds array', () => {
    const result = notificationReadSchema.safeParse({
      notificationIds: ['id-1', 'id-2'],
    })
    expect(result.success).toBe(true)
  })

  it('rejects empty notificationIds array', () => {
    const result = notificationReadSchema.safeParse({
      notificationIds: [],
    })
    expect(result.success).toBe(false)
  })

  it('accepts empty object', () => {
    const result = notificationReadSchema.safeParse({})
    expect(result.success).toBe(true)
  })
})

describe('API Response Format Contract', () => {
  const successResponse = z.object({
    success: z.literal(true),
    message: z.string(),
    data: z.any().optional(),
  })

  const errorResponse = z.object({
    success: z.literal(false),
    error: z.string(),
    errorCode: z.string(),
  })

  it('validates success response format', () => {
    const response = {
      success: true,
      message: 'Operation successful',
      data: { id: '123' },
    }
    const result = successResponse.safeParse(response)
    expect(result.success).toBe(true)
  })

  it('validates error response format', () => {
    const response = {
      success: false,
      error: 'Invalid credentials',
      errorCode: 'INVALID_CREDENTIALS',
    }
    const result = errorResponse.safeParse(response)
    expect(result.success).toBe(true)
  })

  it('rejects missing errorCode in error response', () => {
    const response = {
      success: false,
      error: 'Something went wrong',
    }
    const result = errorResponse.safeParse(response)
    expect(result.success).toBe(false)
  })

  it('rejects missing success field', () => {
    const response = {
      message: 'No success field',
    }
    const result = successResponse.safeParse(response)
    expect(result.success).toBe(false)
  })
})

describe('Time Control Enum', () => {
  const timeControls = ['bullet', 'blitz', 'rapid', 'classical', 'daily']

  it('all time controls are valid enum values', () => {
    for (const tc of timeControls) {
      const result = z.enum(['bullet', 'blitz', 'rapid', 'classical', 'daily']).safeParse(tc)
      expect(result.success).toBe(true)
    }
  })

  it('invalid time control is rejected', () => {
    const result = z.enum(['bullet', 'blitz', 'rapid', 'classical', 'daily']).safeParse('hyperblitz')
    expect(result.success).toBe(false)
  })
})
