import { useCallback, useEffect, useRef, useState } from 'react'

const GAME_SERVER_URL = import.meta.env.VITE_GAME_SERVER_URL || 'ws://localhost:9090'

export type GameState = {
  gameId: string | null
  color: 'w' | 'b' | null
  fen: string
  whiteTime: number
  blackTime: number
  status: 'idle' | 'connecting' | 'waiting' | 'active' | 'finished'
  result: string | null
  moves: string[]
  error: string | null
}

export function useGameServer() {
  const wsRef = useRef<WebSocket | null>(null)
  const [state, setState] = useState<GameState>({
    gameId: null,
    color: null,
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    whiteTime: 0,
    blackTime: 0,
    status: 'idle',
    result: null,
    moves: [],
    error: null,
  })

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return
    setState((s) => ({ ...s, status: 'connecting' }))
    const ws = new WebSocket(GAME_SERVER_URL)
    wsRef.current = ws

    ws.onopen = () => {
      setState((s) => ({ ...s, status: 'idle', error: null }))
    }

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data)
      switch (msg.type) {
        case 'connected':
          break
        case 'game_created':
          setState((s) => ({
            ...s,
            gameId: msg.gameId,
            color: msg.color,
            fen: msg.fen,
            status: 'waiting',
            error: null,
          }))
          break
        case 'game_joined':
          setState((s) => ({
            ...s,
            gameId: msg.gameId,
            color: msg.color,
            fen: msg.fen,
            whiteTime: msg.whiteTime,
            blackTime: msg.blackTime,
            status: 'active',
            error: null,
          }))
          break
        case 'player_joined':
          setState((s) => ({ ...s, status: 'active' }))
          break
        case 'move':
          setState((s) => ({
            ...s,
            fen: msg.fen,
            whiteTime: msg.whiteTime,
            blackTime: msg.blackTime,
            moves: [...s.moves, msg.san],
          }))
          break
        case 'game_over':
          setState((s) => ({
            ...s,
            status: 'finished',
            result: msg.result,
          }))
          break
        case 'error':
          setState((s) => ({ ...s, error: msg.message }))
          break
      }
    }

    ws.onerror = () => {
      setState((s) => ({ ...s, error: 'Connection error', status: 'idle' }))
    }

    ws.onclose = () => {
      wsRef.current = null
    }
  }, [])

  const createGame = useCallback((timeControl: string, color: string) => {
    if (!wsRef.current) connect()
    setTimeout(() => {
      wsRef.current?.send(JSON.stringify({ type: 'create_game', timeControl, color }))
    }, 100)
  }, [connect])

  const joinGame = useCallback((gameId: string) => {
    if (!wsRef.current) connect()
    setTimeout(() => {
      wsRef.current?.send(JSON.stringify({ type: 'join_game', gameId }))
    }, 100)
  }, [connect])

  const makeMove = useCallback((from: string, to: string, promotion?: string) => {
    const gameId = state.gameId
    if (!gameId || !wsRef.current) return
    wsRef.current.send(JSON.stringify({ type: 'move', gameId, from, to, promotion }))
  }, [state.gameId])

  const resign = useCallback(() => {
    if (!state.gameId || !wsRef.current) return
    wsRef.current.send(JSON.stringify({ type: 'resign', gameId: state.gameId }))
  }, [state.gameId])

  const disconnect = useCallback(() => {
    wsRef.current?.close()
    wsRef.current = null
    setState((s) => ({ ...s, status: 'idle' }))
  }, [])

  useEffect(() => {
    return () => {
      wsRef.current?.close()
    }
  }, [])

  return { state, connect, createGame, joinGame, makeMove, resign, disconnect }
}
