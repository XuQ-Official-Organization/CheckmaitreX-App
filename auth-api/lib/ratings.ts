// CheckmaîtréX — pure rating (Elo) logic.
// No database, no HTTP, no framework imports. Safe to unit test in isolation.

export const INITIAL_RATING = 1500

// Default K-factor. Lower = more stable ratings once a player has history.
// 32 is a common starting K for new/unprovisional players; 24 for established.
// A single fixed K keeps the formula simple, deterministic and reviewable.
export const K_FACTOR = 32

// Expected score for player A (ratingA) against player B (ratingB),
// in the range [0, 1]. Draw counts as 0.5.
export function expectedScore(ratingA: number, ratingB: number): number {
  return 1 / (1 + Math.pow(10, (ratingB - ratingA) / 400))
}

// Actual score from a game result, from the perspective of the rated player:
// 'win' -> 1, 'draw' -> 0.5, 'loss' -> 0.
export function actualScore(result: 'win' | 'loss' | 'draw'): number {
  switch (result) {
    case 'win':
      return 1
    case 'draw':
      return 0.5
    case 'loss':
      return 0
  }
}

// Compute the post-game rating and change for one player.
// result is from the perspective of the player whose rating is being updated.
export interface RatingResult {
  newRating: number
  change: number
  expected: number
  actual: number
}

export function computeRatingChange(
  playerRating: number,
  opponentRating: number,
  result: 'win' | 'loss' | 'draw',
  kFactor: number = K_FACTOR,
): RatingResult {
  const expected = expectedScore(playerRating, opponentRating)
  const actual = actualScore(result)
  const change = Math.round(kFactor * (actual - expected))
  const newRating = Math.max(100, playerRating + change) // floor prevents drift below 100
  return { newRating, change, expected, actual }
}

// Apply a finished game to a stored rating row.
// `current` is the existing rating row fields (or absent). Returns the values
// to persist on cmx_ratings plus the history row fields.
export interface RatingUpdateInput {
  userId: string
  gameId: string | null
  timeControl: string
  result: 'win' | 'loss' | 'draw'
  opponentRating: number
}

export interface RatingUpdateOutput {
  rating: number
  gamesPlayed: number
  wins: number
  losses: number
  draws: number
  highestRating: number
  history: {
    gameId: string | null
    timeControl: string
    ratingBefore: number
    ratingAfter: number
    change: number
    result: 'win' | 'loss' | 'draw'
  }
}

export function applyGameToRating(
  input: RatingUpdateInput,
  current: {
    rating?: number | null
    gamesPlayed?: number | null
    wins?: number | null
    losses?: number | null
    draws?: number | null
    highestRating?: number | null
  } = {},
): RatingUpdateOutput {
  const before = current.rating ?? INITIAL_RATING
  const gamesPlayed = Number(current.gamesPlayed ?? 0) + 1
  const wins = Number(current.wins ?? 0)
  const losses = Number(current.losses ?? 0)
  const draws = Number(current.draws ?? 0)
  const highestRating = Number(current.highestRating ?? INITIAL_RATING)

  const { newRating, change } = computeRatingChange(
    before,
    input.opponentRating,
    input.result,
  )

  const nextWins = wins + (input.result === 'win' ? 1 : 0)
  const nextLosses = losses + (input.result === 'loss' ? 1 : 0)
  const nextDraws = draws + (input.result === 'draw' ? 1 : 0)
  const nextHighest = Math.max(highestRating, newRating)

  return {
    rating: newRating,
    gamesPlayed,
    wins: nextWins,
    losses: nextLosses,
    draws: nextDraws,
    highestRating: nextHighest,
    history: {
      gameId: input.gameId,
      timeControl: input.timeControl,
      ratingBefore: before,
      ratingAfter: newRating,
      change,
      result: input.result,
    },
  }
}
