/**
 * Versioned local-first data repository.
 *
 * This is the single persistence boundary for browser-local data
 * (saved games, puzzle progress, Watch Later, preferences). A future
 * hosted backend can implement the same shapes behind this interface;
 * today everything stays on-device and storage is unavailable-safe:
 * every read validates its shape and falls back instead of throwing.
 *
 * Existing storage keys are preserved for backward compatibility with
 * data written by earlier builds.
 */

export const DATA_SCHEMA_VERSION = 1
export const SCHEMA_KEY = 'cx-data-schema-v1'
export const GAMES_KEY = 'cx-game-history-v1'
export const PUZZLE_PROGRESS_KEY = 'cx-puzzle-progress-v1'
export const WATCH_LATER_KEY = 'cx-watch-later-v1'

const PREF_KEYS = ['cx-theme', 'cx-board-theme', 'cx-motion'] as const

export type StoredGame = {
  id: string
  playedAt: string
  mode: string
  result: string
  reason: string
  pgn: string
  fen: string
}

export type PuzzleProgress = {
  solvedIds: string[]
  wrongAttempts: number
  correctAttempts: number
}

export type DataExport = {
  schemaVersion: number
  exportedAt: string
  games: StoredGame[]
  puzzleProgress: PuzzleProgress
  watchLater: number[]
  preferences: Record<string, string | null>
}

export type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

const MAX_GAMES = 50

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function sanitizeGame(value: unknown): StoredGame | null {
  if (!isRecord(value)) return null
  const fields = ['id', 'playedAt', 'mode', 'result', 'reason', 'pgn', 'fen']
  if (!fields.every((field) => typeof value[field] === 'string')) return null
  return {
    id: value.id as string,
    playedAt: value.playedAt as string,
    mode: value.mode as string,
    result: value.result as string,
    reason: value.reason as string,
    pgn: value.pgn as string,
    fen: value.fen as string,
  }
}

export function sanitizeGames(value: unknown): StoredGame[] {
  if (!Array.isArray(value)) return []
  return value
    .map(sanitizeGame)
    .filter((g): g is StoredGame => g !== null)
    .slice(0, MAX_GAMES)
}

export function sanitizePuzzleProgress(value: unknown): PuzzleProgress {
  if (!isRecord(value)) {
    return { solvedIds: [], wrongAttempts: 0, correctAttempts: 0 }
  }
  const solvedIds = Array.isArray(value.solvedIds)
    ? value.solvedIds.filter((id): id is string => typeof id === 'string')
    : []
  const count = (v: unknown) =>
    typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0
  return {
    solvedIds: [...new Set(solvedIds)],
    wrongAttempts: count(value.wrongAttempts),
    correctAttempts: count(value.correctAttempts),
  }
}

export function sanitizeWatchLater(value: unknown): number[] {
  if (!Array.isArray(value)) return []
  return [
    ...new Set(
      value.filter(
        (id): id is number =>
          typeof id === 'number' && Number.isInteger(id) && id > 0,
      ),
    ),
  ]
}

function browserStorage(): StorageLike | null {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

export class LocalRepository {
  private readonly storage: StorageLike | null

  constructor(storage?: StorageLike | null) {
    this.storage = storage === undefined ? browserStorage() : storage
    this.ensureSchema()
  }

  private ensureSchema() {
    if (!this.storage) return
    try {
      if (!this.storage.getItem(SCHEMA_KEY)) {
        this.storage.setItem(
          SCHEMA_KEY,
          JSON.stringify({
            version: DATA_SCHEMA_VERSION,
            createdAt: new Date().toISOString(),
          }),
        )
      }
    } catch {
      // Storage may be unavailable (private mode); reads fall back safely.
    }
  }

  private readJson(key: string): unknown {
    if (!this.storage) return null
    try {
      const raw = this.storage.getItem(key)
      return raw ? (JSON.parse(raw) as unknown) : null
    } catch {
      return null
    }
  }

  private writeJson(key: string, value: unknown): boolean {
    if (!this.storage) return false
    try {
      this.storage.setItem(key, JSON.stringify(value))
      return true
    } catch {
      return false
    }
  }

  // --- Games -------------------------------------------------------------

  games(): StoredGame[] {
    return sanitizeGames(this.readJson(GAMES_KEY))
  }

  replaceGames(games: StoredGame[]): boolean {
    return this.writeJson(GAMES_KEY, sanitizeGames(games))
  }

  saveGame(game: StoredGame): StoredGame[] {
    const sanitized = sanitizeGame(game)
    if (!sanitized) return this.games()
    const next = [
      sanitized,
      ...this.games().filter((g) => g.id !== sanitized.id),
    ].slice(0, MAX_GAMES)
    // Report the persisted view: if the write failed (no storage/quota),
    // callers must not believe the game was saved.
    return this.writeJson(GAMES_KEY, next) ? next : this.games()
  }

  deleteGame(id: string): StoredGame[] {
    const next = this.games().filter((g) => g.id !== id)
    this.writeJson(GAMES_KEY, next)
    return next
  }

  clearGames(): void {
    this.storage?.removeItem(GAMES_KEY)
  }

  // --- Puzzle progress -----------------------------------------------------

  puzzleProgress(): PuzzleProgress {
    return sanitizePuzzleProgress(this.readJson(PUZZLE_PROGRESS_KEY))
  }

  savePuzzleProgress(progress: PuzzleProgress): boolean {
    return this.writeJson(
      PUZZLE_PROGRESS_KEY,
      sanitizePuzzleProgress(progress),
    )
  }

  // --- Watch Later -----------------------------------------------------------

  watchLater(): number[] {
    return sanitizeWatchLater(this.readJson(WATCH_LATER_KEY))
  }

  saveWatchLater(ids: number[]): boolean {
    return this.writeJson(WATCH_LATER_KEY, sanitizeWatchLater(ids))
  }

  // --- Export / import / clear ------------------------------------------------

  exportAll(): DataExport {
    const preferences: Record<string, string | null> = {}
    for (const key of PREF_KEYS) {
      try {
        preferences[key] = this.storage?.getItem(key) ?? null
      } catch {
        preferences[key] = null
      }
    }
    return {
      schemaVersion: DATA_SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      games: this.games(),
      puzzleProgress: this.puzzleProgress(),
      watchLater: this.watchLater(),
      preferences,
    }
  }

  importAll(data: unknown): { games: number; watchLater: number } {
    if (!isRecord(data)) {
      throw new Error('Import file is not a CheckmaîtréX data export.')
    }
    const games = sanitizeGames(data.games)
    const puzzleProgress = sanitizePuzzleProgress(data.puzzleProgress)
    const watchLater = sanitizeWatchLater(data.watchLater)
    this.replaceGames(games)
    this.savePuzzleProgress(puzzleProgress)
    this.saveWatchLater(watchLater)
    if (isRecord(data.preferences)) {
      for (const key of PREF_KEYS) {
        const value = data.preferences[key]
        if (typeof value === 'string') {
          try {
            this.storage?.setItem(key, value)
          } catch {
            // Best-effort preference restore.
          }
        }
      }
    }
    this.ensureSchema()
    return { games: games.length, watchLater: watchLater.length }
  }

  clearUserData(): void {
    if (!this.storage) return
    for (const key of [GAMES_KEY, PUZZLE_PROGRESS_KEY, WATCH_LATER_KEY]) {
      try {
        this.storage.removeItem(key)
      } catch {
        // Best-effort clear.
      }
    }
    this.ensureSchema()
  }
}

let sharedRepository: LocalRepository | null = null

export function repository(): LocalRepository {
  if (!sharedRepository) sharedRepository = new LocalRepository()
  return sharedRepository
}
