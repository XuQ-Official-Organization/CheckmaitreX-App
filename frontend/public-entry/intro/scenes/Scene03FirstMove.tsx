import type { CSSProperties } from 'react'
import MotionScope from '../../motion/MotionScope.tsx'
import ChessBoard from '../../visuals/ChessBoard.tsx'
import ChessPiece from '../../visuals/ChessPiece.tsx'
import { legalDestinations, piecesFromMoves } from '../../visuals/positions.ts'
import IntroTarget from '../IntroTarget.tsx'
import type { IntroSceneProps } from './sceneProps.ts'

/** Starting position; the e2 pawn is rendered by the tap target. */
const firstPieces = piecesFromMoves([], { prefix: 'first', omit: ['e2'] })

/** The two squares the e2 pawn can legally reach: e3 and e4. */
const firstHighlights = legalDestinations([], 'e2').map((destination) => ({
  file: destination.file,
  rank: destination.rank,
  tone: destination.square === 'e4' ? ('gold' as const) : ('soft' as const),
}))

export default function Scene03FirstMove({
  phase,
  onActivate,
  targetRef,
  meta,
}: IntroSceneProps) {
  return (
    <MotionScope
      experience="intro"
      scope="intro-first"
      phase={phase}
      className={`cxp-scene cxp-scene--first is-${phase}`}
    >
      <div className="cxp-scene-bg cxp-first-bg" aria-hidden="true">
        <span className="cxp-first-bg-glow" data-motion="first-bg-glow" />
        <span className="cxp-first-bg-rings" data-motion="first-bg-rings" />
      </div>

      <div className="cxp-scene-stage" data-motion="first-stage">
        <div className="cxp-scene-copy">
          <p className="cxp-kicker" data-motion="first-kicker">
            {meta.kicker}
          </p>
          <h2 className="cxp-scene-title" id="cxp-intro-scene-title" data-motion="first-title">
            Every game begins with <em>one small step.</em>
          </h2>
          <p className="cxp-scene-body" data-motion="first-body">
            {meta.body}
          </p>
        </div>

        <div className="cxp-scene-visual cxp-scene-visual--first">
          <div className="cxp-first-layout">
            <div className="cxp-first-board-wrap">
              <span className="cxp-first-board-glow" data-motion="first-board-glow" aria-hidden="true" />
              <div className="cxp-first-board" data-motion="first-board">
                <ChessBoard
                  pieces={firstPieces}
                  className="cxp-first-board-real"
                  label="Starting position with the white pawn on e2 ready to move to e4"
                  highlights={firstHighlights}
                  tileMotion="first-tiles"
                />

                <IntroTarget
                  phase={phase}
                  onActivate={onActivate}
                  label={meta.targetLabel}
                  motion={meta.targetMotion}
                  buttonRef={targetRef}
                  className="cxp-board-target cxp-first-pawn"
                  style={
                    {
                      '--fx': 4,
                      '--ry': phase === 'idle' ? 6 : 4,
                    } as CSSProperties
                  }
                >
                  <span className="cxp-first-target-ring" data-motion="first-target-ring" aria-hidden="true" />
                  <span className="cxp-first-pawn-piece">
                    <ChessPiece kind="pawn" tone="ivory" />
                  </span>
                </IntroTarget>

                <span className="cxp-first-move-chip" data-motion="first-move-chip" aria-hidden="true">
                  e4
                </span>
              </div>
            </div>

            <div className="cxp-first-side">
              <div className="cxp-first-card" data-motion="first-side-card">
                <span className="cxp-first-card-kicker" data-motion="first-side-kicker">
                  MOVE 01 · WHITE
                </span>
                <strong className="cxp-first-card-notation" data-motion="first-side-title">
                  1. e4
                </strong>
                <p className="cxp-first-card-note" data-motion="first-side-note">
                  Two squares forward from e2. The pawn takes space in the centre
                  and opens the way for the bishop and queen.
                </p>
                <span className="cxp-first-card-route" data-motion="first-pip" aria-hidden="true">
                  <b>e2</b>
                  <i />
                  <b>e4</b>
                  <small>pawn · two squares</small>
                </span>
              </div>

              <span className="cxp-first-rule" data-motion="first-rule" aria-hidden="true" />

              <p className="cxp-first-tip" data-motion="first-tip">
                A pawn moves straight ahead, never backwards. On its first move
                it may advance two squares.
              </p>
            </div>
          </div>

          <p className="cxp-scene-hint" data-motion="first-hint">
            <span className="cxp-tap-glyph" aria-hidden="true" />
            {meta.hint}
          </p>
        </div>
      </div>

      <p className="cxp-scene-note" data-motion="first-note">
        {meta.note}
      </p>
    </MotionScope>
  )
}
