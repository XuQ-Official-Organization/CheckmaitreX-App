import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import MotionScope from '../../motion/MotionScope.tsx'
import ChessPiece from '../../visuals/ChessPiece.tsx'
import type { PieceKind } from '../../visuals/ChessPiece.tsx'

const wordmark = Array.from('CheckmaîtréX')

const pieces: Array<{ kind: PieceKind; tone: 'gold' | 'ivory' | 'obsidian'; className: string }> = [
  { kind: 'king', tone: 'gold', className: 'is-1' },
  { kind: 'queen', tone: 'ivory', className: 'is-2' },
  { kind: 'knight', tone: 'gold', className: 'is-3' },
  { kind: 'bishop', tone: 'ivory', className: 'is-4' },
]

export default function FinalCtaSection() {
  return (
    <section className="cxp-section cxp-final-cta" id="register" aria-labelledby="cxp-final-title">
      <MotionScope experience="landing" scope="landing-final" className="cxp-final-inner">
        <span className="cxp-final-glow" data-motion="cta-glow" aria-hidden="true" />
        <span className="cxp-final-halo" data-motion="cta-halo" aria-hidden="true" />
        <span className="cxp-final-ring" data-motion="cta-ring" aria-hidden="true" />

        <div className="cxp-final-pieces" aria-hidden="true">
          {pieces.map((piece) => (
            <span key={piece.kind} className={`cxp-final-piece ${piece.className}`} data-motion="cta-piece">
              <ChessPiece kind={piece.kind} tone={piece.tone} />
            </span>
          ))}
        </div>

        <p className="cxp-overline" data-motion="cta-overline">
          YOUR NEXT MOVE
        </p>

        <h2 id="cxp-final-title" className="cxp-final-title" data-motion="cta-title">
          The board is set. <em>Take your seat.</em>
        </h2>

        <p className="cxp-final-lead" data-motion="cta-lead">
          Create your CheckmaîtréX App account, step back into your games, and make
          the whole chess universe yours.
        </p>

        <div className="cxp-final-actions" data-motion="cta-actions">
          <Link to="/register" className="cxp-btn cxp-btn--gold cxp-final-btn" data-motion="cta-register">
            Register <ArrowRight size={15} aria-hidden="true" />
          </Link>
          <Link to="/sign-in" className="cxp-btn cxp-btn--ghost cxp-final-btn" data-motion="cta-signin">
            Sign In <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </div>

        <p className="cxp-final-note" data-motion="cta-note">
          Frontend preview · account creation and sign-in are not connected yet.
        </p>

        <span className="cxp-final-rule" data-motion="cta-rule" aria-hidden="true" />

        <p className="cxp-final-wordmark" aria-label="CheckmaîtréX App" data-motion="cta-wordmark">
          {wordmark.map((letter, index) => (
            <span key={`${letter}-${index}`} data-motion="cta-letter" aria-hidden="true">
              {letter}
            </span>
          ))}
          <span className="cxp-final-wordmark-app" aria-hidden="true">App</span>
        </p>
      </MotionScope>
    </section>
  )
}
