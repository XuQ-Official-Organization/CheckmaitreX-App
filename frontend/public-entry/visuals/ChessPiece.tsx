import { useId } from 'react'

export type PieceKind = 'king' | 'queen' | 'rook' | 'bishop' | 'knight' | 'pawn'
export type PieceTone = 'gold' | 'ivory' | 'obsidian' | 'outline'

interface ChessPieceProps {
  kind: PieceKind
  tone?: PieceTone
  className?: string
  title?: string
}

/**
 * Custom geometric chess pieces drawn as inline SVG.
 * Colours come from the tone class so one drawing can be lit as gold,
 * ivory, obsidian or a gold outline without external image assets.
 */
export default function ChessPiece({
  kind,
  tone = 'gold',
  className,
  title,
}: ChessPieceProps) {
  const gradientId = `cxp-piece-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`

  const body = (() => {
    switch (kind) {
      case 'pawn':
        return (
          <>
            <circle cx="32" cy="19" r="8.5" />
            <path d="M25 28h14l-2.5 6h-9z" />
            <path d="M27 34h10c1.5 7 5 13 11 19H16c6-6 9.5-12 11-19z" />
            <path d="M14 53h36l3 7H11z" />
            <path d="M25 41c2 4 5 7 9 9" className="cxp-piece-shine" />
          </>
        )
      case 'rook':
        return (
          <>
            <path d="M15 12h8v6h6v-6h6v6h6v-6h8v16H15z" />
            <path d="M20 28h24l-3 9 4 16H19l4-16z" />
            <path d="M14 53h36l3 7H11z" />
            <rect x="21" y="31" width="22" height="2.5" rx="1.25" className="cxp-piece-shine" />
            <path d="M25 45h14" className="cxp-piece-shine" />
          </>
        )
      case 'bishop':
        return (
          <>
            <circle cx="32" cy="7" r="3.2" />
            <path d="M32 11c9 7 11 18 4 25h-8c-7-7-5-18 4-25z" />
            <path d="M24 36h16v4H24z" />
            <path d="M26 40h12c1 8 4 13 8 13H18c4 0 7-5 8-13z" />
            <path d="M14 53h36l3 7H11z" />
            <path d="M32 16v12M27 22h10" className="cxp-piece-line" fill="none" />
          </>
        )
      case 'knight':
        return (
          <>
            <path d="M17 52c0-10 4-18 12-23l-2-10 7 5 4-12c8 3 14 10 17 20l6 5-7 3c0 7 1 10 1 12z" />
            <path d="M35 22c-4 4-6 9-6 15" className="cxp-piece-line" fill="none" />
            <circle cx="46" cy="28" r="1.7" className="cxp-piece-eye" />
            <path d="M52 34c2 1 4 1 5 0" className="cxp-piece-line" fill="none" />
            <path d="M14 53h36l3 7H11z" />
          </>
        )
      case 'queen':
        return (
          <>
            <circle cx="32" cy="7.5" r="3" />
            <circle cx="13" cy="16" r="3" />
            <circle cx="51" cy="16" r="3" />
            <circle cx="22.5" cy="10" r="2" />
            <circle cx="41.5" cy="10" r="2" />
            <path d="M12 20l6 20h28l6-20-12 10-8-17-8 17z" />
            <path d="M20 40h24l-3 7 4 7H19l4-7z" />
            <path d="M14 54h36l3 6H11z" />
            <path d="M26 45h12" className="cxp-piece-shine" />
          </>
        )
      case 'king':
      default:
        return (
          <>
            <path d="M29.5 4h5v5.5H40V14h-5.5v6h-5v-6H24V9.5h5.5z" />
            <path d="M17 38c0-10 6-18 15-18s15 8 15 18z" />
            <path d="M20 38h24v5H20z" />
            <path d="M23 43h18c1 7 3 10 6 10H17c3 0 5-3 6-10z" />
            <path d="M14 53h36l3 7H11z" />
            <path d="M25 26c2-4 5-6 8-7" className="cxp-piece-shine" />
          </>
        )
    }
  })()

  return (
    <svg
      viewBox="0 0 64 64"
      className={`cxp-piece cxp-piece--${tone}${className ? ` ${className}` : ''}`}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      <defs>
        <linearGradient id={gradientId} x1="18%" y1="4%" x2="82%" y2="96%">
          <stop offset="0%" stopColor="var(--cxp-piece-light)" />
          <stop offset="48%" stopColor="var(--cxp-piece-mid)" />
          <stop offset="100%" stopColor="var(--cxp-piece-dark)" />
        </linearGradient>
      </defs>
      <g
        fill={tone === 'outline' ? 'none' : `url(#${gradientId})`}
        stroke="var(--cxp-piece-stroke)"
        strokeWidth="0.9"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {body}
      </g>
    </svg>
  )
}
