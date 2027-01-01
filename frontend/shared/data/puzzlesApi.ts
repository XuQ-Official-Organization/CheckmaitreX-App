/// <reference types="vite/client" />

const API_BASE = 'https://checkmaitrex-auth-api.vercel.app/api/v1'

export interface PuzzleProgress {
  puzzle_id: string
  solved: boolean
  attempts: number
  rating_before?: number
  rating_after?: number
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

export async function fetchPuzzleProgress(): Promise<PuzzleProgress[]> {
  try {
    const res = await apiRequest('/puzzles/progress')
    if (!res.ok) {
      console.error('Puzzle progress API error:', res.status)
      return []
    }
    const data = await res.json()
    if (!data.success || !data.data) return []

    return data.data.progress.map((p: any) => ({
      puzzle_id: p.puzzle_id,
      solved: p.solved,
      attempts: p.attempts,
      rating_before: p.rating_before,
      rating_after: p.rating_after,
    }))
  } catch (error) {
    console.error('Fetch puzzle progress error:', error)
    return []
  }
}

export async function savePuzzleProgress(progress: PuzzleProgress): Promise<boolean> {
  try {
    const res = await apiRequest('/puzzles/solve', {
      method: 'POST',
      body: JSON.stringify({
        puzzleId: progress.puzzle_id,
        solved: progress.solved,
        attempts: progress.attempts,
        ratingBefore: progress.rating_before,
        ratingAfter: progress.rating_after,
      }),
    })
    return res.ok
  } catch (error) {
    console.error('Save puzzle progress error:', error)
    return false
  }
}
