// CheckmaîtréX — pure streak logic.
// No database, no HTTP, no framework imports. Safe to unit test in isolation.
//
// Streak rules:
// - Activity today extends the streak if the last activity was yesterday
//   (consecutive calendar day in UTC).
// - Activity today when last activity was already today is a no-op (already claimed).
// - Any other gap resets the current streak to 1; longest streak tracks the max.
// - A freeze used today prevents a reset (counts as activity without extending).

export interface StreakState {
  currentStreak: number
  longestStreak: number
  lastActivityDate: string | null // ISO date YYYY-MM-DD (UTC)
  freezeUsedDates: string[]
  maxFreezes: number
}

export interface StreakResult {
  newStreak: StreakState
  changed: boolean
  reason: 'claimed-today' | 'extended' | 'reset' | 'frozen'
}

// Normalize a Date to an ISO calendar date string in UTC (YYYY-MM-DD).
export function utcDateKey(date: Date = new Date()): string {
  return date.toISOString().split('T')[0]
}

// Yesterday's UTC calendar date.
export function previousUtcDateKey(date: Date = new Date()): string {
  return utcDateKey(new Date(date.getTime() - 24 * 60 * 60 * 1000))
}

// Compute the next streak state given the current state and today's activity.
// Returns the new state plus whether anything changed and why.
export function computeNextStreak(
  state: StreakState,
  today: string = utcDateKey(),
): StreakResult {
  const current = state.currentStreak ?? 0
  const longest = state.longestStreak ?? 0
  const lastDate = state.lastActivityDate ?? null
  const freezeUsed = new Set(state.freezeUsedDates ?? [])
  const maxFreezes = state.maxFreezes ?? 3

  // Already claimed activity today: nothing to do.
  if (lastDate === today) {
    return {
      newStreak: {
        ...state,
        currentStreak: current,
        longestStreak: longest,
        lastActivityDate: today,
      },
      changed: false,
      reason: 'claimed-today',
    }
  }

  // Consecutive calendar day: extend (yesterday relative to `today`).
  const yesterday = previousUtcDateKey(new Date(`${today}T00:00:00Z`))
  if (lastDate === yesterday) {
    const next = current + 1
    return {
      newStreak: {
        ...state,
        currentStreak: next,
        longestStreak: Math.max(longest, next),
        lastActivityDate: today,
      },
      changed: true,
      reason: 'extended',
    }
  }

  // Freeze used today: activity counts, streak is preserved (not extended).
  if (freezeUsed.has(today)) {
    return {
      newStreak: {
        ...state,
        currentStreak: current,
        longestStreak: longest,
        lastActivityDate: today,
        freezeUsedDates: [...freezeUsed],
      },
      changed: true,
      reason: 'frozen',
    }
  }

  // Any other gap: reset current streak to 1, longest unchanged (already max).
  return {
    newStreak: {
      ...state,
      currentStreak: 1,
      longestStreak: Math.max(longest, 1),
      lastActivityDate: today,
    },
    changed: true,
    reason: 'reset',
  }
}

// Initial streak state for a brand-new user.
export function initialStreakState(streakType: string = 'daily'): StreakState {
  return {
    currentStreak: 0,
    longestStreak: 0,
    lastActivityDate: null,
    freezeUsedDates: [],
    maxFreezes: 3,
  }
}
