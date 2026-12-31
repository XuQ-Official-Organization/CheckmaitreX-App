import type { CSSProperties } from 'react'
import ChessPiece from './ChessPiece.tsx'
import type { PieceKind, PieceTone } from './ChessPiece.tsx'

export interface BoardPieceSpec {
  id: string
  kind: PieceKind
  tone: PieceTone
  /** file 0..7 = a..h */
  file: number
  /** rank 0..7 = 8th rank (top) .. 1st rank (bottom) */
  rank: number
  motion?: string
  className?: string
  scale?: number
}

export interface BoardHighlightSpec {
  file: number
  rank: number
  tone?: 'gold' | 'soft'
}

interface ChessBoardProps {
  pieces: BoardPieceSpec[]
  highlights?: BoardHighlightSpec[]
  className?: string
  label?: string
  coordinates?: boolean
  tileMotion?: string
  lightSquareClassName?: string
  darkSquareClassName?: string
}

/**
 * Reusable 8×8 board. Squares and highlight layers are CSS; pieces are
 * absolutely positioned by file/rank. `motion` puts a `data-motion` hook on
 * the piece's inner layer so WAAPI can slide it in square-sized percentages.
 */
export default function ChessBoard({
  pieces,
  highlights = [],
  className,
  label,
  coordinates = false,
  tileMotion,
  lightSquareClassName = '',
  darkSquareClassName = '',
}: ChessBoardProps) {
  return (
    <div
      className={`cxp-board${className ? ` ${className}` : ''}`}
      role="img"
      aria-label={label ?? 'Illustrative chess board'}
    >
      <div className="cxp-board-squares" aria-hidden="true">
        {Array.from({ length: 64 }, (_, index) => {
          const file = index % 8
          const rank = Math.floor(index / 8)
          const isLight = (file + rank) % 2 === 0
          return (
            <span
              key={index}
              {...(tileMotion ? { 'data-motion': tileMotion } : {})}
              className={
                isLight
                  ? `cxp-board-square cxp-board-square--light ${lightSquareClassName}`.trim()
                  : `cxp-board-square cxp-board-square--dark ${darkSquareClassName}`.trim()
              }
            />
          )
        })}
      </div>

      {coordinates && (
        <div className="cxp-board-coords" aria-hidden="true">
          {['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'].map((file) => (
            <span key={file} style={{ '--file': file.charCodeAt(0) - 97 } as CSSProperties}>
              {file}
            </span>
          ))}
        </div>
      )}

      <div className="cxp-board-highlights" aria-hidden="true">
        {highlights.map((highlight) => (
          <span
            key={`${highlight.file}-${highlight.rank}-${highlight.tone ?? 'gold'}`}
            className={`cxp-board-highlight cxp-board-highlight--${highlight.tone ?? 'gold'}`}
            style={
              {
                '--fx': highlight.file,
                '--ry': highlight.rank,
              } as CSSProperties
            }
          />
        ))}
      </div>

      {pieces.map((piece) => (
        <div
          key={piece.id}
          className={`cxp-board-piece${piece.className ? ` ${piece.className}` : ''}`}
          style={
            {
              '--fx': piece.file,
              '--ry': piece.rank,
              '--piece-scale': piece.scale ?? 1,
            } as CSSProperties
          }
        >
          <div
            className="cxp-board-piece-inner"
            {...(piece.motion ? { 'data-motion': piece.motion } : {})}
          >
            <ChessPiece kind={piece.kind} tone={piece.tone} />
          </div>
        </div>
      ))}
    </div>
  )
}
