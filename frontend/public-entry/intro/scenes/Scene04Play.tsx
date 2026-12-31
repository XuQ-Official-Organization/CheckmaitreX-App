import type { CSSProperties } from 'react'
import { Trophy } from 'lucide-react'
import MotionScope from '../../motion/MotionScope.tsx'
import ChessBoard from '../../visuals/ChessBoard.tsx'
import ChessPiece from '../../visuals/ChessPiece.tsx'
import { piecesFromMoves } from '../../visuals/positions.ts'
import IntroTarget from '../IntroTarget.tsx'
import type { IntroSceneProps } from './sceneProps.ts'

/** Verified position after 1. e4 e5; the g1 knight is the tap target. */
const playPieces = piecesFromMoves(['e4', 'e5'], { prefix: 'play', omit: ['g1'] })


const ratingBars = [
  { label: 'Blitz', base: '48%' },
  { label: 'Rapid', base: '64%' },
  { label: 'Daily', base: '78%' },
]

const playModes = ['Casual', 'Rated', 'Arena', 'Daily']

export default function Scene03Play({
  phase,
  onActivate,
  targetRef,
  meta,
}: IntroSceneProps) {
  return (
    <MotionScope
      experience="intro"
      scope="intro-play"
      phase={phase}
      className={`cxp-scene cxp-scene--play is-${phase}`}
    >
      <div className="cxp-scene-bg cxp-play-bg" aria-hidden="true">
        <span className="cxp-play-bg-glow" data-motion="play-bg-glow" />
        <span className="cxp-play-bg-rings" data-motion="play-bg-rings" />
      </div>

      <div className="cxp-scene-stage" data-motion="play-stage">
        <div className="cxp-scene-copy">
          <p className="cxp-kicker" data-motion="play-kicker">
            {meta.kicker}
          </p>
          <h2 className="cxp-scene-title" id="cxp-intro-scene-title" data-motion="play-title">
            Play <em>your way.</em>
          </h2>
          <p className="cxp-scene-body" data-motion="play-body">
            {meta.body}
          </p>
        </div>

        <div className="cxp-scene-visual cxp-scene-visual--play">
          <div className="cxp-play-layout">
            <div className="cxp-play-arena" data-motion="play-arena">
              <span className="cxp-play-arena-glow" data-motion="play-arena-glow" aria-hidden="true" />
              <div className="cxp-play-board" data-motion="play-board">
                <ChessBoard
                  pieces={playPieces}
                  className="cxp-play-board-real"
                  label="Position after 1. e4 e5 with the white knight on g1 ready to develop to f3"
                  highlights={[
                    { file: 5, rank: 5, tone: 'gold' },
                    { file: 4, rank: 4, tone: 'soft' },
                  ]}
                />

                <IntroTarget
                  phase={phase}
                  onActivate={onActivate}
                  label={meta.targetLabel}
                  motion={meta.targetMotion}
                  buttonRef={targetRef}
                  className="cxp-board-target cxp-play-knight"
                  style={{ '--fx': 6, '--ry': 7 } as CSSProperties}
                >
                  <span
                    className="cxp-play-target-ring"
                    data-motion="play-target-ring"
                    aria-hidden="true"
                  />
                  <span className="cxp-play-pawn-piece">
                    <ChessPiece kind="knight" tone="ivory" />
                  </span>
                </IntroTarget>

                <span className="cxp-play-move-chip" data-motion="play-move-chip" aria-hidden="true">
                  Nf3
                </span>
              </div>
            </div>

            <div className="cxp-play-side">
              <div className="cxp-play-card" data-motion="play-card">
                <div className="cxp-play-clocks">
                  <div className="cxp-play-clock">
                    <svg viewBox="0 0 64 64" aria-hidden="true">
                      <circle cx="32" cy="32" r="26" className="cxp-clock-track" />
                      <circle
                        cx="32"
                        cy="32"
                        r="26"
                        className="cxp-clock-arc"
                        data-motion="play-clock-a"
                        pathLength="1"
                      />
                    </svg>
                    <strong>5+0</strong>
                    <small>You</small>
                  </div>
                  <div className="cxp-play-score" data-motion="play-score">
                    <span>+0.3</span>
                    <small>eval preview</small>
                  </div>
                  <div className="cxp-play-clock">
                    <svg viewBox="0 0 64 64" aria-hidden="true">
                      <circle cx="32" cy="32" r="26" className="cxp-clock-track" />
                      <circle
                        cx="32"
                        cy="32"
                        r="26"
                        className="cxp-clock-arc cxp-clock-arc--bot"
                        data-motion="play-clock-b"
                        pathLength="1"
                      />
                    </svg>
                    <strong>5+0</strong>
                    <small>Opponent</small>
                  </div>
                </div>

                <div className="cxp-play-modes">
                  {playModes.map((mode, index) => (
                    <span
                      key={mode}
                      className={index === 1 ? 'is-active' : ''}
                      data-motion="play-modes"
                    >
                      {mode}
                    </span>
                  ))}
                </div>
              </div>

              <div className="cxp-play-lower">
                <div className="cxp-play-trophy" data-motion="play-trophy">
                  <span className="cxp-play-trophy-icon">
                    <Trophy size={18} aria-hidden="true" />
                  </span>
                  <span>
                    <strong>Tournaments</strong>
                    <small>Competitive preview</small>
                  </span>
                </div>

                <div className="cxp-play-bars" aria-hidden="true">
                  {ratingBars.map((bar) => (
                    <span key={bar.label} className="cxp-play-bar-row">
                      <small>{bar.label}</small>
                      <i className="cxp-play-bar-track">
                        <b
                          data-motion="play-bars"
                          style={{ '--bar-base': bar.base } as CSSProperties}
                        />
                      </i>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <p className="cxp-scene-hint" data-motion="play-hint">
            <span className="cxp-tap-glyph" aria-hidden="true" />
            {meta.hint}
          </p>
        </div>
      </div>

      <p className="cxp-scene-note" data-motion="play-note">
        {meta.note}
      </p>
    </MotionScope>
  )
}
