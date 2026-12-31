import { useState } from 'react'
import { ChevronRight, Compass } from 'lucide-react'
import MotionScope from '../../motion/MotionScope.tsx'
import ChessBoard from '../../visuals/ChessBoard.tsx'
import type { BoardPieceSpec } from '../../visuals/ChessBoard.tsx'
import ChessPiece from '../../visuals/ChessPiece.tsx'
import { MAITRONX_PIECES } from '../landingData.ts'

const prompts = [
  {
    q: 'Why does White have an advantage?',
    a: 'White has more space and faster development. The knight on f3 already eyes d4 and e5, while Black still needs two moves to finish developing.',
  },
  {
    q: 'What should I look for next?',
    a: 'Finish development before opening the position. Castle, connect the rooks, and only then look for a pawn break in the centre.',
  },
  {
    q: 'How should I study this opening?',
    a: 'Learn the main ideas first — control of the centre, development, and king safety — then revisit the move order with a board.',
  },
]

const analysisLines = [
  { label: 'Space', value: 'White +1.2' },
  { label: 'Development', value: 'White ahead' },
  { label: 'Plan', value: 'Castle, then c-file' },
]

const boardPieces: BoardPieceSpec[] = MAITRONX_PIECES

export default function MaitronXSection() {
  const [promptIndex, setPromptIndex] = useState(0)
  const prompt = prompts[promptIndex]

  return (
    <section className="cxp-section cxp-maitronx-section" id="maitronx" aria-labelledby="cxp-maitronx-title">
      <MotionScope experience="landing" scope="landing-maitronx" className="cxp-container">
        <div className="cxp-maitronx-grid">
          <div className="cxp-maitronx-copy">
            <p className="cxp-overline" data-motion="maitronx-overline">
              MAÎTRONX
            </p>
            <h2 id="cxp-maitronx-title" className="cxp-section-title" data-motion="maitronx-title">
              A chess mind <em>beside yours.</em>
            </h2>
            <p className="cxp-section-lead cxp-maitronx-lead" data-motion="maitronx-lead">
              MaîtronX is the CheckmaîtréX App assistant concept: a calm, precise
              companion that explains ideas in plain language instead of
              burying them under notation.
            </p>

            <ul className="cxp-maitronx-points">
              <li data-motion="maitronx-point">
                <Compass size={15} aria-hidden="true" />
                Explain the plan behind a position
              </li>
              <li data-motion="maitronx-point">
                <Compass size={15} aria-hidden="true" />
                Turn mistakes into a short study list
              </li>
              <li data-motion="maitronx-point">
                <Compass size={15} aria-hidden="true" />
                Build practice sessions around your games
              </li>
            </ul>

            <p className="cxp-maitronx-disclaimer" data-motion="maitronx-disclaimer">
              <strong>CONCEPT PREVIEW</strong> · No AI model, API, account memory
              or live analysis service is connected in this frontend build.
            </p>
          </div>

          <div className="cxp-maitronx-console cxp-glass" data-motion="maitronx-console">
            <span className="cxp-maitronx-console-glow" data-motion="maitronx-console-glow" aria-hidden="true" />
            <span className="cxp-maitronx-console-scan" data-motion="maitronx-console-scan" aria-hidden="true" />

            <div className="cxp-maitronx-console-head">
              <span className="cxp-mini-title" data-motion="maitronx-console-label">
                MAÎTRONX · CONCEPT CONSOLE
              </span>
              <span className="cxp-demo-badge" data-motion="maitronx-console-badge">
                NOT CONNECTED
              </span>
            </div>

            <div className="cxp-maitronx-console-body">
              <div className="cxp-maitronx-board-wrap">
                <div className="cxp-maitronx-board" data-motion="maitronx-board">
                  <ChessBoard
                    pieces={boardPieces}
                    label="MaîtronX analysis board preview"
                    highlights={[
                      { file: 4, rank: 4, tone: 'gold' },
                      { file: 3, rank: 4, tone: 'soft' },
                    ]}
                    tileMotion="maitronx-board-tiles"
                  />
                  <span className="cxp-maitronx-board-glow" data-motion="maitronx-board-glow" aria-hidden="true" />
                </div>

                <div className="cxp-maitronx-analysis" aria-label="Sample analysis lines">
                  {analysisLines.map((line) => (
                    <span key={line.label} data-motion="maitronx-analysis-line">
                      <small>{line.label}</small>
                      <strong>{line.value}</strong>
                    </span>
                  ))}
                </div>
              </div>

              <div className="cxp-maitronx-chat">
                <div className="cxp-maitronx-sigil" data-motion="maitronx-sigil" aria-hidden="true">
                  <span className="cxp-maitronx-sigil-ring" data-motion="maitronx-sigil-ring" />
                  <span className="cxp-maitronx-sigil-core" data-motion="maitronx-sigil-piece">
                    <ChessPiece kind="knight" tone="gold" />
                  </span>
                </div>

                <div className="cxp-maitronx-bubbles">
                  <p className="cxp-maitronx-question" data-motion="maitronx-question" aria-live="polite">
                    <span>You · sample prompt</span>
                    {prompt.q}
                  </p>
                  <p className="cxp-maitronx-answer" data-motion="maitronx-answer" aria-live="polite">
                    <span>MaîtronX · illustrative response</span>
                    {prompt.a}
                  </p>
                </div>

                <div className="cxp-maitronx-prompts" role="group" aria-label="Sample MaîtronX prompts">
                  {prompts.map((item, index) => (
                    <button
                      key={item.q}
                      type="button"
                      className={index === promptIndex ? 'is-active' : ''}
                      aria-pressed={index === promptIndex}
                      onClick={() => setPromptIndex(index)}
                      data-motion="maitronx-prompt"
                    >
                      {item.q} <ChevronRight size={12} aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <p className="cxp-preview-note cxp-maitronx-console-note">
              Illustrative conversation and board lines. Not generated by a live
              model in this build.
            </p>
          </div>
        </div>
      </MotionScope>
    </section>
  )
}
