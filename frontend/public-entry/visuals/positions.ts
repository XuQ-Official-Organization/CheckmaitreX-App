import { Chess } from 'chess.js'
import type { BoardPieceSpec } from './ChessBoard.tsx'
import type { PieceKind } from './ChessPiece.tsx'

/**
 * Verified chess positions for the public entry.
 *
 * Every piece on every public board comes from chess.js: either the standard
 * starting array or a position reached by playing a list of legal SAN moves.
 * Nothing here is typed by hand, so the board can never show an impossible
 * placement or a move that breaks the rules.
 */

const KIND_BY_TYPE: Record<string, PieceKind> = {
  k: 'king',
  q: 'queen',
  r: 'rook',
  b: 'bishop',
  n: 'knight',
  p: 'pawn',
}

export interface PositionOptions {
  /** Prefix for the generated piece ids (unique within a board). */
  prefix: string
  /** Squares whose piece is rendered by an interactive target instead. */
  omit?: readonly string[]
}

/** Plays `moves` from the starting position and returns the resulting pieces. */
export function piecesFromMoves(
  moves: readonly string[] = [],
  options: PositionOptions,
): BoardPieceSpec[] {
  const chess = new Chess()
  for (const san of moves) {
    chess.move(san)
  }

  const omit = new Set(options.omit ?? [])
  const pieces: BoardPieceSpec[] = []

  chess.board().forEach((row, rank) => {
    row.forEach((square, file) => {
      if (!square || omit.has(square.square)) return
      pieces.push({
        id: `${options.prefix}-${square.square}`,
        kind: KIND_BY_TYPE[square.type],
        tone: square.color === 'w' ? 'ivory' : 'gold',
        file,
        rank,
      })
    })
  })

  return pieces
}

/** File/rank (0..7) for a square name such as "g1" (rank 0 = 8th rank). */
export function coordsOf(square: string): { file: number; rank: number } {
  const file = square.charCodeAt(0) - 97
  const rank = 8 - Number(square[1])
  return { file, rank }
}

/** Legal destination squares for the piece on `square` in this position. */
export function legalDestinations(
  moves: readonly string[],
  square: string,
): Array<{ square: string; file: number; rank: number }> {
  const chess = new Chess()
  for (const san of moves) chess.move(san)
  const destinations = chess.moves({ square: square as never, verbose: true })
  return destinations.map((move) => ({ square: move.to, ...coordsOf(move.to) }))
}

/** FEN after playing `moves`; used by the chess-accuracy audit script. */
export function fenAfter(moves: readonly string[] = []): string {
  const chess = new Chess()
  for (const san of moves) chess.move(san)
  return chess.fen()
}
