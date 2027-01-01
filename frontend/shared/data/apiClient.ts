/// <reference types="vite/client" />
import { repository } from './repository'

/**
 * Optional API client for games / notifications / streak.
 *
 * Wired ONLY behind `VITE_DATA_MODE=api`. Default mode is `mock`, in which
 * every function returns local mock data without touching the network, so
 * there is zero visual change and no backend dependency in the default build.
 *
 * This module is intentionally not imported by any page yet; pages opt in
 * behind the `VITE_DATA_MODE=api` seam when the owner wires staging.
 */

export type DataMode = 'mock' | 'api' | 'unavailable'

export const DATA_MODE = (import.meta.env.VITE_DATA_MODE ?? 'mock') as DataMode

const API_BASE =
  import.meta.env.VITE_API_URL ?? 'https://checkmaitrex-auth-api.vercel.app/api/v1'

// ---------------------------------------------------------------------------
// Shared types
// ---------------------------------------------------------------------------

export interface GameHistoryItem {
  id: string
  userColor: string
  userRating: number | null
  ratingChange: number | null
  timeControl: string
  status: string
  result: string | null
  termination: string | null
  movesCount: number
  completedAt: string | null
}

export interface RatingsProgress {
  current: number
  gamesPlayed: number
  wins: number
  losses: number
  draws: number
  highestRating: number
}

export interface LeaderboardEntry {
  username: string
  rating: number
  gamesPlayed: number
  wins: number
  losses: number
  draws: number
}

export interface ApiNotification {
  id: string
  category: string
  title: string
  message: string
  iconKey: string
  destination: string
  read: boolean
  createdAt: string
}

export interface Streak {
  currentStreak: number
  longestStreak: number
  lastActivityDate: string | null
  freezeCount: number
  maxFreezes: number
}

// ---------------------------------------------------------------------------
// Transport
// ---------------------------------------------------------------------------

async function jsonRequest(path: string, init?: RequestInit): Promise<any> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
    credentials: 'include',
    ...init,
  })
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as
      | { error?: { message?: string } }
      | undefined
    throw new Error(body?.error?.message ?? `API ${res.status}`)
  }
  return res.json()
}

async function withFallback<T>(apiCall: () => Promise<T>, fallback: T): Promise<T> {
  if (DATA_MODE !== 'api') return fallback
  try {
    return await apiCall()
  } catch {
    return fallback
  }
}

// ---------------------------------------------------------------------------
// Games
// ---------------------------------------------------------------------------

export async function fetchGamesHistory({
  limit = 30,
  offset = 0,
}: { limit?: number; offset?: number } = {}): Promise<GameHistoryItem[]> {
  const fallback: GameHistoryItem[] = repository()
    .games()
    .map((g) => ({
      id: g.id,
      userColor: 'white',
      userRating: null,
      ratingChange: null,
      timeControl: g.mode,
      status: 'completed',
      result: g.result,
      termination: g.reason,
      movesCount: 0,
      completedAt: g.playedAt,
    }))
  return withFallback(
    () =>
      jsonRequest(
        `/api/v1/games/history?limit=${encodeURIComponent(String(limit))}&offset=${encodeURIComponent(String(offset))}`,
      ).then((rows: unknown[]) =>
        rows.map((row: any) => ({
          id: row.id,
          userColor: row.user_color,
          userRating: row.user_rating,
          ratingChange: row.rating_change,
          timeControl: row.time_control,
          status: row.status,
          result: row.result,
          termination: row.termination,
          movesCount: row.moves_count ?? 0,
          completedAt: row.completed_at,
        })),
      ),
    fallback,
  )
}

export interface SaveGameInput {
  whiteUserId?: string
  blackUserId?: string
  whiteUsername: string
  blackUsername: string
  whiteRating?: number
  blackRating?: number
  timeControl: 'bullet' | 'blitz' | 'rapid' | 'classical' | 'daily'
  initialTime: number
  increment?: number
  mode?: string
  pgn: string
  fen: string
  movesCount: number
  status?: 'in_progress' | 'completed' | 'abandoned' | 'draw_agreed'
  result?: 'white' | 'black' | 'draw'
  termination?: string
}

export async function saveGame(game: SaveGameInput): Promise<{ gameId: string }> {
  const fallback = { gameId: `local-${crypto.randomUUID()}` }
  return withFallback(
    () => jsonRequest('/api/v1/games', { method: 'POST', body: JSON.stringify(game) }),
    fallback,
  ) as Promise<{ gameId: string }>
}

// ---------------------------------------------------------------------------
// Ratings
// ---------------------------------------------------------------------------

export async function fetchRatingsProgress(): Promise<RatingsProgress> {
  const fallback: RatingsProgress = {
    current: 1500,
    gamesPlayed: 0,
    wins: 0,
    losses: 0,
    draws: 0,
    highestRating: 1500,
  }
  return withFallback(
    () => jsonRequest('/api/v1/ratings/progress').then((row: any) => ({
      current: row.rating?.current ?? 1500,
      gamesPlayed: row.rating?.gamesPlayed ?? 0,
      wins: row.rating?.wins ?? 0,
      losses: row.rating?.losses ?? 0,
      draws: row.rating?.draws ?? 0,
      highestRating: row.rating?.highestRating ?? 1500,
    })),
    fallback,
  ) as Promise<RatingsProgress>
}

export async function fetchLeaderboard({
  limit = 10,
}: { limit?: number } = {}): Promise<LeaderboardEntry[]> {
  return withFallback(
    () =>
      jsonRequest(
        `/api/v1/leaderboard?limit=${encodeURIComponent(String(limit))}`,
      ).then((data: any) => data.leaderboard ?? []),
    [],
  ) as Promise<LeaderboardEntry[]>
}

// ---------------------------------------------------------------------------
// Notifications
// ---------------------------------------------------------------------------

const mockNotifications: ApiNotification[] = [
  {
    id: 'mock-1',
    category: 'Ratings & Achievements',
    title: 'Welcome to CheckmaîtréX',
    message: 'Play your first game to establish a rating.',
    iconKey: 'Trophy',
    destination: '/play',
    read: false,
    createdAt: new Date().toISOString(),
  },
]

export async function fetchNotifications({
  unread,
  limit = 50,
}: { unread?: boolean; limit?: number } = {}): Promise<ApiNotification[]> {
  const fallback = unread
    ? mockNotifications.filter((n) => !n.read).slice(0, limit)
    : mockNotifications.slice(0, limit)
  return withFallback(
    () =>
      jsonRequest(
        `/api/v1/notifications?unread=${unread === true ? 'true' : 'false'}&limit=${encodeURIComponent(String(limit))}`,
      ).then((data: any) => data.items ?? []),
    fallback,
  ) as Promise<ApiNotification[]>
}

export async function markNotificationRead(id: string): Promise<void> {
  await withFallback(
    () => jsonRequest(`/api/v1/notifications/${encodeURIComponent(id)}/read`, { method: 'POST' }),
    undefined,
  )
}

export async function markAllNotificationsRead(): Promise<void> {
  await withFallback(
    () => jsonRequest('/api/v1/notifications/read-all', { method: 'POST' }),
    undefined,
  )
}

export async function fetchUnreadCount(): Promise<number> {
  return withFallback(
    () => jsonRequest('/api/v1/notifications/unread-count').then((data: any) => data.unreadCount ?? 0),
    mockNotifications.filter((n) => !n.read).length,
  ) as Promise<number>
}

// ---------------------------------------------------------------------------
// Streak
// ---------------------------------------------------------------------------

export async function fetchStreak(): Promise<Streak> {
  const fallback: Streak = {
    currentStreak: 0,
    longestStreak: 0,
    lastActivityDate: null,
    freezeCount: 0,
    maxFreezes: 3,
  }
  return withFallback(
    () => jsonRequest('/api/v1/streak').then((data: any) => data.streak ?? fallback),
    fallback,
  ) as Promise<Streak>
}

export async function recordStreakActivity(): Promise<Streak> {
  const fallback: Streak = {
    currentStreak: 1,
    longestStreak: 1,
    lastActivityDate: new Date().toISOString().split('T')[0],
    freezeCount: 0,
    maxFreezes: 3,
  }
  return withFallback(
    () => jsonRequest('/api/v1/streak/activity', { method: 'POST' }).then((data: any) => data.streak ?? fallback),
    fallback,
  ) as Promise<Streak>
}
