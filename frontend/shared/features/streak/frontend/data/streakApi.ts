/// <reference types="vite/client" />

const API_BASE = 'https://checkmaitrex-auth-api.vercel.app/api/v1'

export interface StreakData {
  currentStreak: number
  longestStreak: number
  lastSuccessfulActionAt: string | null
  gracePeriodUsed: boolean
  gracePeriodAvailable: boolean
  milestoneLevel: number
  weeklyActivity: Array<{
    date: string
    completed: boolean
    actionType: string | null
  }>
}

async function apiRequest(path: string, options: RequestInit = {}): Promise<Response> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    credentials: 'include',
    ...options,
  })
  return res
}

export async function fetchStreakData(): Promise<StreakData | null> {
  try {
    const res = await apiRequest('/streak')
    if (!res.ok) {
      console.error('Streak API error:', res.status)
      return null
    }
    const data = await res.json()
    if (!data.success || !data.data) return null

    return {
      currentStreak: data.data.currentStreak,
      longestStreak: data.data.longestStreak,
      lastSuccessfulActionAt: data.data.lastSuccessfulActionAt,
      gracePeriodUsed: data.data.gracePeriodUsed,
      gracePeriodAvailable: data.data.gracePeriodAvailable,
      milestoneLevel: data.data.milestoneLevel,
      weeklyActivity: data.data.weeklyActivity,
    }
  } catch (error) {
    console.error('Fetch streak error:', error)
    return null
  }
}

export async function recordStreakActivity(actionType: string): Promise<boolean> {
  try {
    const res = await apiRequest('/streak/activity', {
      method: 'POST',
      body: JSON.stringify({ actionType }),
    })
    return res.ok
  } catch (error) {
    console.error('Record streak activity error:', error)
    return false
  }
}
