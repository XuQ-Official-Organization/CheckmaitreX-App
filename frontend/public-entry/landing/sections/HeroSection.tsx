import { ArrowRight, ArrowUpRight, ChevronDown } from 'lucide-react'
import { Link } from 'react-router-dom'
import MotionScope from '../../motion/MotionScope.tsx'
import AmbientCanvas from '../../visuals/AmbientCanvas.tsx'
import ChessBoard from '../../visuals/ChessBoard.tsx'
import ChessPiece from '../../visuals/ChessPiece.tsx'
import { HERO_PIECES } from '../landingData.ts'

export default function HeroSection() {
  return (
    <section className="cxp-hero" id="hero" aria-labelledby="cxp-hero-title">
      <MotionScope experience="landing" scope="landing-hero" className="cxp-hero-inner">
        <AmbientCanvas className="cxp-hero-canvas" density={36} speed={1.1} />
        <span className="cxp-hero-aurora" data-motion="hero-aurora" aria-hidden="true" />
        <span className="cxp-hero-beam cxp-hero-beam--a" data-motion="hero-beam-a" aria-hidden="true" />
        <span className="cxp-hero-beam cxp-hero-beam--b" data-motion="hero-beam-b" aria-hidden="true" />

        <div className="cxp-hero-copy">
          <p className="cxp-hero-eyebrow" data-motion="hero-eyebrow">
            <i data-motion="hero-eyebrow-line" aria-hidden="true" />
            CHECKMAÎTRÉX APP · THE CHESS ECOSYSTEM
          </p>

          <h1 id="cxp-hero-title" className="cxp-hero-title" aria-label="Every move. One universe.">
            <span className="cxp-hero-title-line" data-motion="hero-title-line-1" aria-hidden="true">
              Every move.
            </span>
            <span className="cxp-hero-title-line cxp-hero-title-line--gold" data-motion="hero-title-line-2" aria-hidden="true">
              One universe.
            </span>
          </h1>

          <p className="cxp-hero-lead" data-motion="hero-lead">
            Play, train, watch, and build your chess identity inside one cinematic
            platform. CheckmaîtréX App brings the board, the lessons, and the
            community into a single dark-gold experience.
          </p>

          <div className="cxp-hero-actions" data-motion="hero-actions">
            <Link to="/register" className="cxp-btn cxp-btn--gold" data-motion="hero-cta-register">
              Create your account <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <Link to="/sign-in" className="cxp-btn cxp-btn--ghost" data-motion="hero-cta-signin">
              Sign in <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>

          <p className="cxp-hero-preview-note" data-motion="hero-note">
            Frontend preview · account services are not connected in this build.
          </p>

          <ul className="cxp-hero-chips" aria-label="Platform preview highlights">
            <li data-motion="hero-chip">
              <b>10</b>
              <span>cinematic stages</span>
            </li>
            <li data-motion="hero-chip">
              <b>06</b>
              <span>core modules</span>
            </li>
            <li data-motion="hero-chip">
              <b>05</b>
              <span>rating formats</span>
            </li>
          </ul>
        </div>

        <div className="cxp-hero-stage" aria-hidden="true">
          <span className="cxp-hero-halo" data-motion="hero-halo" />
          <div className="cxp-hero-board-rig">
            <div className="cxp-hero-board-tilt">
              <div className="cxp-hero-board" data-motion="hero-board">
                <ChessBoard
                  pieces={HERO_PIECES}
                  className="cxp-hero-board-real"
                  label="Hero chess board"
                  tileMotion="hero-tiles"
                />
                <span className="cxp-hero-board-sheen" data-motion="hero-sheen" />
              </div>
            </div>

            <div className="cxp-hero-floaters">
              <span className="cxp-hero-floater cxp-hero-floater--knight" data-motion="hero-knight">
                <ChessPiece kind="knight" tone="ivory" />
              </span>
              <span className="cxp-hero-floater cxp-hero-floater--queen" data-motion="hero-queen">
                <ChessPiece kind="queen" tone="gold" />
              </span>
              <span className="cxp-hero-floater cxp-hero-floater--king" data-motion="hero-king">
                <ChessPiece kind="king" tone="gold" />
              </span>
              <span className="cxp-hero-floater cxp-hero-floater--pawn" data-motion="hero-pawn">
                <ChessPiece kind="pawn" tone="obsidian" />
              </span>
            </div>
          </div>
          <span className="cxp-hero-pulse" data-motion="hero-pulse" />
        </div>

        <a className="cxp-hero-scroll" href="#platform" data-motion="hero-scroll" aria-label="Scroll to the platform introduction">
          <span>Discover the platform</span>
          <ChevronDown size={15} aria-hidden="true" />
        </a>
      </MotionScope>
    </section>
  )
}
