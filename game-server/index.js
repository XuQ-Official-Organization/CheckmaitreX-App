import { WebSocketServer } from 'ws'
import { Chess } from 'chess.js'

// ============================================
// CheckmaîtréX Game Server
// Real-time chess with WebSocket + chess.js validation
// 5 servers: one per time control (Bullet, Blitz, Rapid, Classical, Daily)
// ============================================

const PORT = parseInt(process.env.PORT || "8080", 10)
const TIME_CONTROLS = {
  bullet: { initial: 60, increment: 0 },      // 1+0
  blitz: { initial: 180, increment: 2 },      // 3+2
  rapid: { initial: 600, increment: 0 },      // 10+0
  classical: { initial: 1800, increment: 0 }, // 30+0
  daily: { initial: 86400, increment: 0 },    // 1 day
}

// Active games: gameId -> game state
const games = new Map()
// Connected players: ws -> { playerId, gameId, color }
const players = new Map()

let gameCounter = 0

function generateGameId() {
  return `game-${++gameCounter}-${Date.now()}`
}

function generatePlayerId() {
  return `player-${Math.random().toString(36).slice(2, 10)}`
}

function createGame(timeControl, whitePlayerId, blackPlayerId) {
  const tc = TIME_CONTROLS[timeControl] || TIME_CONTROLS.blitz
  const game = {
    id: generateGameId(),
    timeControl,
    chess: new Chess(),
    white: whitePlayerId,
    black: blackPlayerId,
    whiteTime: tc.initial * 1000,
    blackTime: tc.initial * 1000,
    increment: tc.increment * 1000,
    lastMoveTime: Date.now(),
    moves: [],
    status: 'active', // active, finished, abandoned
    result: null, // '1-0', '0-1', '1/2-1/2'
    createdAt: Date.now(),
  }
  games.set(game.id, game)
  return game
}

function send(ws, data) {
  if (ws.readyState === 1) {
    ws.send(JSON.stringify(data))
  }
}

function broadcast(game, data) {
  for (const [ws, info] of players) {
    if (info.gameId === game.id) {
      send(ws, data)
    }
  }
}

function getGameForPlayer(playerId) {
  for (const game of games.values()) {
    if (game.white === playerId || game.black === playerId) {
      return game
    }
  }
  return null
}

function handleConnection(ws) {
  const playerId = generatePlayerId()
  players.set(ws, { playerId, gameId: null, color: null })
  send(ws, { type: 'connected', playerId })

  ws.on('message', (raw) => {
    let msg
    try {
      msg = JSON.parse(raw.toString())
    } catch {
      send(ws, { type: 'error', message: 'Invalid JSON' })
      return
    }

    const info = players.get(ws)
    if (!info) return

    switch (msg.type) {
      case 'create_game': {
        const { timeControl = 'blitz', color = 'random' } = msg
        const whiteId = color === 'black' ? null : playerId
        const blackId = color === 'white' ? null : playerId
        const game = createGame(timeControl, whiteId, blackId)
        info.gameId = game.id
        info.color = whiteId === playerId ? 'w' : 'b'
        send(ws, {
          type: 'game_created',
          gameId: game.id,
          color: info.color,
          fen: game.chess.fen(),
          timeControl,
        })
        break
      }

      case 'join_game': {
        const { gameId } = msg
        const game = games.get(gameId)
        if (!game) {
          send(ws, { type: 'error', message: 'Game not found' })
          return
        }
        if (game.white && game.black) {
          send(ws, { type: 'error', message: 'Game is full' })
          return
        }
        // Assign the joining player to the empty slot
        if (!game.white) {
          game.white = playerId
          info.color = 'w'
        } else {
          game.black = playerId
          info.color = 'b'
        }
        info.gameId = game.id
        send(ws, {
          type: 'game_joined',
          gameId: game.id,
          color: info.color,
          fen: game.chess.fen(),
          timeControl: game.timeControl,
          whiteTime: game.whiteTime,
          blackTime: game.blackTime,
        })
        // Notify the other player
        broadcast(game, {
          type: 'player_joined',
          playerId,
          color: info.color,
        })
        break
      }

      case 'move': {
        const { gameId, from, to, promotion } = msg
        const game = games.get(gameId)
        if (!game) {
          send(ws, { type: 'error', message: 'Game not found' })
          return
        }
        if (game.status !== 'active') {
          send(ws, { type: 'error', message: 'Game is not active' })
          return
        }
        // Verify it's this player's turn
        const isWhite = info.color === 'w'
        const isBlack = info.color === 'b'
        const turn = game.chess.turn() // 'w' or 'b'
        if ((turn === 'w' && !isWhite) || (turn === 'b' && !isBlack)) {
          send(ws, { type: 'error', message: 'Not your turn' })
          return
        }

        // Update time
        const now = Date.now()
        const elapsed = now - game.lastMoveTime
        if (turn === 'w') {
          game.whiteTime = Math.max(0, game.whiteTime - elapsed + game.increment)
        } else {
          game.blackTime = Math.max(0, game.blackTime - elapsed + game.increment)
        }
        game.lastMoveTime = now

        // Check time
        if (game.whiteTime <= 0) {
          game.status = 'finished'
          game.result = '0-1'
          broadcast(game, { type: 'game_over', result: '0-1', reason: 'timeout' })
          return
        }
        if (game.blackTime <= 0) {
          game.status = 'finished'
          game.result = '1-0'
          broadcast(game, { type: 'game_over', result: '1-0', reason: 'timeout' })
          return
        }

        // Validate and make move
        try {
          const move = game.chess.move({ from, to, promotion })
          if (!move) {
            send(ws, { type: 'error', message: 'Illegal move' })
            return
          }
          game.moves.push(move.san)

          // Check game over
          if (game.chess.isGameOver()) {
            game.status = 'finished'
            if (game.chess.isCheckmate()) {
              game.result = game.chess.turn() === 'w' ? '0-1' : '1-0'
            } else if (game.chess.isDraw()) {
              game.result = '1/2-1/2'
            }
            broadcast(game, {
              type: 'move',
              from, to, promotion,
              san: move.san,
              fen: game.chess.fen(),
              whiteTime: game.whiteTime,
              blackTime: game.blackTime,
            })
            broadcast(game, {
              type: 'game_over',
              result: game.result,
              reason: game.chess.isCheckmate() ? 'checkmate' : 'draw',
            })
          } else {
            broadcast(game, {
              type: 'move',
              from, to, promotion,
              san: move.san,
              fen: game.chess.fen(),
              whiteTime: game.whiteTime,
              blackTime: game.blackTime,
            })
          }
        } catch (e) {
          send(ws, { type: 'error', message: 'Invalid move: ' + e.message })
        }
        break
      }

      case 'resign': {
        const { gameId } = msg
        const game = games.get(gameId)
        if (!game || game.status !== 'active') return
        game.status = 'finished'
        game.result = info.color === 'w' ? '0-1' : '1-0'
        broadcast(game, { type: 'game_over', result: game.result, reason: 'resignation' })
        break
      }

      case 'offer_draw': {
        const { gameId } = msg
        const game = games.get(gameId)
        if (!game || game.status !== 'active') return
        broadcast(game, { type: 'draw_offered', by: info.color })
        break
      }

      case 'accept_draw': {
        const { gameId } = msg
        const game = games.get(gameId)
        if (!game || game.status !== 'active') return
        game.status = 'finished'
        game.result = '1/2-1/2'
        broadcast(game, { type: 'game_over', result: '1/2-1/2', reason: 'draw_agreed' })
        break
      }

      case 'get_state': {
        const { gameId } = msg
        const game = games.get(gameId)
        if (!game) {
          send(ws, { type: 'error', message: 'Game not found' })
          return
        }
        send(ws, {
          type: 'game_state',
          gameId: game.id,
          fen: game.chess.fen(),
          whiteTime: game.whiteTime,
          blackTime: game.blackTime,
          status: game.status,
          result: game.result,
          moves: game.moves,
          timeControl: game.timeControl,
        })
        break
      }

      default:
        send(ws, { type: 'error', message: `Unknown message type: ${msg.type}` })
    }
  })

  ws.on('close', () => {
    const info = players.get(ws)
    if (info?.gameId) {
      const game = games.get(info.gameId)
      if (game && game.status === 'active') {
        // Mark game as abandoned
        game.status = 'finished'
        game.result = info.color === 'w' ? '0-1' : '1-0'
        broadcast(game, { type: 'game_over', result: game.result, reason: 'abandonment' })
      }
    }
    players.delete(ws)
  })
}

// Start server
const wss = new WebSocketServer({ port: PORT })
wss.on('connection', handleConnection)

console.log(`CheckmaîtréX Game Server running on port ${PORT}`)
console.log('Time controls:', Object.keys(TIME_CONTROLS).join(', '))
console.log('WebSocket endpoint: ws://localhost:' + PORT)

// Health check via HTTP (for Vercel/Railway)
import http from 'http'
const httpServer = http.createServer((req, res) => {
  if (req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ status: 'ok', games: games.size, players: players.size }))
  } else if (req.url === '/api/v1/games/active') {
    const activeGames = [...games.values()]
      .filter(g => g.status === 'active')
      .map(g => ({ id: g.id, timeControl: g.timeControl, moves: g.moves.length }))
    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ success: true, data: { games: activeGames } }))
  } else {
    res.writeHead(404)
    res.end('Not found')
  }
})
httpServer.listen(PORT + 1, () => {
  console.log(`HTTP health check on port ${PORT + 1}`)
})
