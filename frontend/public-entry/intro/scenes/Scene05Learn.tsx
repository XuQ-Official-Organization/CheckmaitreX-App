import { BookOpen, Check, GraduationCap } from 'lucide-react'
import MotionScope from '../../motion/MotionScope.tsx'
import ChessBoard from '../../visuals/ChessBoard.tsx'
import { piecesFromMoves } from '../../visuals/positions.ts'
import IntroTarget from '../IntroTarget.tsx'
import type { IntroSceneProps } from './sceneProps.ts'

/** Verified position after the Italian Game move order shown on the left page. */
const learnPieces = piecesFromMoves(['e4', 'e5', 'Nf3', 'Nc6', 'Bc4'], { prefix: 'learn' })

const openingMoves = [
  { move: '1. e4', note: 'claim the centre' },
  { move: '1… e5', note: 'mirror the claim' },
  { move: '2. Nf3', note: 'develop with tempo' },
]

const dictionaryTiles = ['Opening', 'Fork', 'Tempo', 'Zugzwang']

const pathNodes = [
  { label: 'Foundations', icon: BookOpen },
  { label: 'Tactics', icon: GraduationCap },
  { label: 'Endgames', icon: Check },
]

export default function Scene05Learn({
  phase,
  onActivate,
  targetRef,
  meta,
}: IntroSceneProps) {
  return (
    <MotionScope
      experience="intro"
      scope="intro-learn"
      phase={phase}
      className={`cxp-scene cxp-scene--learn is-${phase}`}
    >
      <div className="cxp-scene-bg cxp-learn-bg" aria-hidden="true">
        <span className="cxp-learn-bg-glow" data-motion="learn-bg-glow" />
        <span className="cxp-learn-bg-rings" data-motion="learn-bg-rings" />
      </div>

      <div className="cxp-scene-stage" data-motion="learn-stage">
        <div className="cxp-scene-copy">
          <p className="cxp-kicker" data-motion="learn-kicker">
            {meta.kicker}
          </p>
          <h2 className="cxp-scene-title" id="cxp-intro-scene-title" data-motion="learn-title">
            Master the game, <em>one idea</em> at a time.
          </h2>
          <p className="cxp-scene-body" data-motion="learn-body">
            {meta.body}
          </p>
        </div>

        <div className="cxp-scene-visual cxp-scene-visual--learn">
          <div className="cxp-learn-layout">
            <div className="cxp-learn-book" data-motion="learn-book">
              <span className="cxp-learn-page-glow" data-motion="learn-page-glow" aria-hidden="true" />
              <div className="cxp-learn-page cxp-learn-page--left" data-motion="learn-book-left">
                <span className="cxp-learn-page-kicker">LESSON 04 · PREVIEW</span>
                <strong>Opening principles</strong>
                <p>Control the centre. Develop pieces. Castle early.</p>
                <div className="cxp-learn-moves">
                  {openingMoves.map((line) => (
                    <span key={line.move} data-motion="learn-opening-chip">
                      <b>{line.move}</b>
                      <small>{line.note}</small>
                    </span>
                  ))}
                </div>
              </div>

              <span className="cxp-learn-spine" data-motion="learn-spine" aria-hidden="true" />

              <div className="cxp-learn-page cxp-learn-page--right" data-motion="learn-book-right">
                <div className="cxp-learn-mini-board" aria-hidden="true">
                  <ChessBoard
                    pieces={learnPieces}
                    label="Lesson preview board"
                  />
                </div>
                <span className="cxp-learn-puzzle-chip" data-motion="learn-puzzle-chip">
                  Puzzle · find the fork
                </span>
              </div>

              <IntroTarget
                phase={phase}
                onActivate={onActivate}
                label={meta.targetLabel}
                motion={meta.targetMotion}
                buttonRef={targetRef}
                className="cxp-learn-target"
              >
                <span className="cxp-learn-node-pulse" data-motion="learn-node-pulse" aria-hidden="true" />
                <span className="cxp-learn-target-ring" data-motion="learn-ring-orbit" aria-hidden="true" />
                <BookOpen size={26} aria-hidden="true" />
              </IntroTarget>
            </div>

            <div className="cxp-learn-side">
              <div className="cxp-learn-path" data-motion="learn-path">
                {pathNodes.map((node) => {
                  const Icon = node.icon
                  return (
                    <span key={node.label} className="cxp-learn-path-step" data-motion="learn-path-node">
                      <i>
                        <Icon size={14} aria-hidden="true" />
                      </i>
                      <small>{node.label}</small>
                    </span>
                  )
                })}
              </div>

              <div className="cxp-learn-progress" data-motion="learn-ring">
                <svg viewBox="0 0 64 64" aria-hidden="true">
                  <circle cx="32" cy="32" r="26" className="cxp-learn-ring-track" />
                  <circle
                    cx="32"
                    cy="32"
                    r="26"
                    className="cxp-learn-ring-arc"
                    data-motion="learn-ring-arc"
                    pathLength="1"
                  />
                </svg>
                <span className="cxp-learn-progress-label">
                  <strong>68%</strong>
                  <small>Progress</small>
                </span>
              </div>

              <div className="cxp-learn-tiles" aria-label="Chess dictionary preview">
                {dictionaryTiles.map((tile) => (
                  <span key={tile} data-motion="learn-tiles">
                    {tile}
                  </span>
                ))}
              </div>

              <span className="cxp-learn-badge" data-motion="learn-lock">
                <Check size={13} aria-hidden="true" /> Lesson complete
              </span>
            </div>
          </div>

          <p className="cxp-scene-hint" data-motion="learn-hint">
            <span className="cxp-tap-glyph" aria-hidden="true" />
            {meta.hint}
          </p>
        </div>
      </div>
    </MotionScope>
  )
}
