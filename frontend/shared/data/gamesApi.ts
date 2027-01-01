/// <reference types="vite/client" />

const API_BASE = 'https://checkmaitrex-auth-api.vercel.app/api/v1'

export interface StoredGame {
  id: string
  opponent_name: string
  result: 'win' | 'loss' | 'draw'
  mode: string
  time: string
  date: string
  rating: string
  pgn?: string
  fen?: string
  movesCount?: number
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

export async function fetchGamesFromAPI(): Promise<StoredGame[]> {
  try {
    const res = await apiRequest('/games?limit=30')
    if (!res.ok) {
      console.error('Games API error:', res.status)
      return []
    }
    const data = await res.json()
    if (!data.success || !data.data) return []

    return data.data.games.map((g: any) => ({
      id: g.id,
      opponent_name: g.opponent_name || 'Unknown Opponent',
      result: g.result === 'white' ? 'win' : g.result === 'black' ? 'loss' : 'draw',
      mode: g.time_control || 'Blitz',
      time: g.initial_time ? `${g.initial_time} + ${g.increment}` : '5 + 0',
      date: g.created_at ? new Date(g.created_at).toLocaleDateString() : 'Today',
      rating: g.user_rating_change ? `${g.user_rating_change > 0 ? '+' : ''}${g.user_rating_change}` : '0',
      pgn: g.pgn,
      fen: g.fen,
      movesCount: g.moves_count,
    }))
  } catch (error) {
    console.error('Fetch games error:', error)
    return []
  }
}

export async function saveGameToAPI(game: StoredGame): Promise<boolean> {
  try {
    const res = await apiRequest('/games', {
      method: 'POST',
      body: JSON.stringify({
        whiteUsername: 'You',
        blackUsername: game.opponent_name,
        whiteRating: 1200,
        blackRating: 1200,
        timeControl: game.mode.toLowerCase() as any,
        initialTime: 5,
        increment: 0,
        mode: 'standard',
        pgn: game.pgn || '',
        fen: game.fen || 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
        movesCount: game.movesCount || 0,
        status: 'completed',
        result: game.result === 'win' ? 'white' : game.result === 'loss' ? 'black' : 'draw',
        termination: 'normal',
      }),
    })
    return res.ok
  } catch (error) {
    console.error('Save game error:', error)
    return false
  }
}
