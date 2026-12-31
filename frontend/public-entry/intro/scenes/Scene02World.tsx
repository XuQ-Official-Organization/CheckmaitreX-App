import type { CSSProperties } from 'react'
import MotionScope from '../../motion/MotionScope.tsx'
import ChessBoard from '../../visuals/ChessBoard.tsx'
import ChessPiece from '../../visuals/ChessPiece.tsx'
import { legalDestinations, piecesFromMoves } from '../../visuals/positions.ts'
import IntroTarget from '../IntroTarget.tsx'
import type { IntroSceneProps } from './sceneProps.ts'

/** Full starting position; the g1 knight is rendered by the tap target. */
const worldPieces = piecesFromMoves([], { prefix: 'world', omit: ['g1'] })

/** Legal knight jumps from g1 at the start: f3 and h3 (e2 is occupied by a pawn). */
const knightMoves = legalDestinations([], 'g1')

const KNIGHT_ORIGIN = { x: ((6 + 0.5) / 8) * 100, y: ((7 + 0.5) / 8) * 100 }

const TOUCHPOINTS: Record<string, string> = {
  f3: 'f3',
  h3: 'h3',
}

const knightJumpLines = knightMoves.map((move) => ({
  ...move,
  x: ((move.file + 0.5) / 8) * 100,
  y: ((move.rank + 0.5) / 8) * 100,
}))

export default function Scene02World({
  phase,
  onActivate,
  targetRef,
  meta,
}: IntroSceneProps) {
  return (
    <MotionScope
      experience="intro"
      scope="intro-world"
      phase={phase}
      className={`cxp-scene cxp-scene--world is-${phase}`}
    >
      <div className="cxp-scene-bg" aria-hidden="true">
        <span className="cxp-world-haze" data-motion="world-haze" />
        <span className="cxp-world-orbit" data-motion="world-orbit" />
        <span className="cxp-world-spot" data-motion="world-spot" />
        <span className="cxp-world-rim" data-motion="world-rim" />
      </div>

      <div className="cxp-scene-stage" data-motion="world-stage">
        <div className="cxp-scene-copy">
          <p className="cxp-kicker" data-motion="world-kicker">
            {meta.kicker}
          </p>
          <h2 className="cxp-scene-title" id="cxp-intro-scene-title" data-motion="world-title">
            Every piece carries a <em>story.</em>
          </h2>
          <p className="cxp-scene-body" data-motion="world-body">
            {meta.body}
          </p>
        </div>

        <div className="cxp-scene-visual cxp-scene-visual--world">
          <div className="cxp-world-board-rig">
            <div className="cxp-world-board-tilt">
              <div className="cxp-world-board-plane" data-motion="world-board">
                <div className="cxp-world-pieces" data-motion="world-pieces">
                  <ChessBoard
                    pieces={worldPieces}
                    className="cxp-world-board-real"
                    label="Starting chess position with the white knight on g1 and its two legal moves, f3 and h3, marked"
                  />
                </div>

                <svg
                  className="cxp-world-trace"
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  {knightJumpLines.map((move) => (
                    <g key={move.square}>
                      <path
                        d={`M ${KNIGHT_ORIGIN.x} ${KNIGHT_ORIGIN.y} L ${move.x} ${KNIGHT_ORIGIN.y} L ${move.x} ${move.y}`}
                        data-motion="world-trace"
                        pathLength="1"
                      />
                      <circle
                        cx={move.x}
                        cy={move.y}
                        r="3.4"
                        data-motion="world-trace"
                      />
                    </g>
                  ))}
                </svg>

                <IntroTarget
                  phase={phase}
                  onActivate={onActivate}
                  label={meta.targetLabel}
                  motion={meta.targetMotion}
                  buttonRef={targetRef}
                  className="cxp-board-target cxp-world-knight"
                  style={{ '--fx': 6, '--ry': 7 } as CSSProperties}
                >
                  <span
                    className="cxp-world-knight-glow"
                    data-motion="world-knight-glow"
                    aria-hidden="true"
                  />
                  <span
                    className="cxp-world-target-ring"
                    data-motion="world-target-ring"
                    aria-hidden="true"
                  />
                  <span className="cxp-world-knight-piece">
                    <ChessPiece kind="knight" tone="ivory" />
                  </span>
                </IntroTarget>

                <span className="cxp-world-runes" data-motion="world-runes" aria-hidden="true">
                  <i>a</i><i>b</i><i>c</i><i>d</i><i>e</i><i>f</i><i>g</i><i>h</i>
                </span>
              </div>
            </div>

            <div className="cxp-world-notation" data-motion="world-notation" aria-hidden="true">
              <strong>g1 · Knight</strong>
              <span>jumps in an L · {knightMoves.map((move) => TOUCHPOINTS[move.square]).join(' or ')}</span>
            </div>
          </div>

          <p className="cxp-scene-hint" data-motion="world-hint">
            <span className="cxp-tap-glyph" aria-hidden="true" />
            {meta.hint}
          </p>
        </div>
      </div>
    </MotionScope>
  )
}
