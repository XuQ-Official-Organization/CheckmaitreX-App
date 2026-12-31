import { useState } from 'react'
import {
  BookOpen,
  Check,
  Compass,
  Lightbulb,
  Puzzle,
  Target,
} from 'lucide-react'
import MotionScope from '../../motion/MotionScope.tsx'
import ChessBoard from '../../visuals/ChessBoard.tsx'
import { OPENING_STUDIES, PUZZLE_PREVIEW } from '../landingData.ts'

const lessonPath = [
  { step: '01', title: 'Foundations', meta: '12 lessons', icon: BookOpen },
  { step: '02', title: 'Tactics', meta: '18 puzzles', icon: Target },
  { step: '03', title: 'Openings', meta: '24 studies', icon: Compass },
]

const dictionaryTiles = [
  { term: 'Opening', note: 'How a game begins' },
  { term: 'Fork', note: 'One piece, two targets' },
  { term: 'Tempo', note: 'A valuable unit of time' },
  { term: 'Zugzwang', note: 'The compulsion to move' },
]

export default function LearnSection() {
  const [openingId, setOpeningId] = useState(OPENING_STUDIES[0].id)
  const [puzzleOpen, setPuzzleOpen] = useState(false)

  const opening =
    OPENING_STUDIES.find((study) => study.id === openingId) ?? OPENING_STUDIES[0]

  return (
    <section className="cxp-section cxp-learn-section" id="learn" aria-labelledby="cxp-learn-title">
      <MotionScope experience="landing" scope="landing-learn" className="cxp-container">
        <header className="cxp-section-head cxp-section-head--split">
          <div>
            <p className="cxp-overline" data-motion="learn-overline">
              LEARN
            </p>
            <h2 id="cxp-learn-title" className="cxp-section-title" data-motion="learn-title">
              Train with <em>intention.</em>
            </h2>
          </div>
          <p className="cxp-section-lead" data-motion="learn-lead">
            Lessons, opening studies, puzzles, and a chess dictionary — organised
            as a real learning path that builds from first principles to sharper
            decisions.
          </p>
        </header>

        <div className="cxp-learn-grid">
          <div className="cxp-learn-panel cxp-glass" data-motion="learn-path">
            <div className="cxp-learn-panel-head">
              <span className="cxp-mini-title">LEARNING PATH · PREVIEW</span>
              <span className="cxp-demo-badge">FRONTEND DEMO</span>
            </div>

            <ol className="cxp-learn-steps">
              {lessonPath.map((item) => {
                const Icon = item.icon
                return (
                  <li key={item.step} data-motion="learn-step">
                    <span className="cxp-learn-step-icon">
                      <Icon size={16} aria-hidden="true" />
                    </span>
                    <div>
                      <strong>
                        {item.step} · {item.title}
                      </strong>
                      <small>{item.meta}</small>
                    </div>
                    <span className="cxp-learn-step-check" aria-hidden="true">
                      <Check size={12} />
                    </span>
                  </li>
                )
              })}
            </ol>

            <div className="cxp-learn-progress cxp-learn-progress--panel">
              <div className="cxp-learn-ring" data-motion="learn-progress-ring">
                <svg viewBox="0 0 64 64" aria-hidden="true">
                  <circle cx="32" cy="32" r="26" className="cxp-learn-ring-track" />
                  <circle cx="32" cy="32" r="26" className="cxp-learn-ring-arc" pathLength="1" />
                </svg>
                <span className="cxp-learn-ring-glow" aria-hidden="true" />
              </div>
              <div>
                <strong>68%</strong>
                <small>of the preview path complete</small>
              </div>
            </div>

            <div className="cxp-learn-dictionary" data-motion="learn-dict">
              <span className="cxp-mini-title">CHESS DICTIONARY</span>
              <div className="cxp-learn-dict-tiles">
                {dictionaryTiles.map((tile) => (
                  <span key={tile.term} data-motion="learn-dict-tile">
                    <strong>{tile.term}</strong>
                    <small>{tile.note}</small>
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="cxp-learn-board-panel cxp-glass" data-motion="learn-board-panel">
            <span className="cxp-learn-board-glow" data-motion="learn-board-glow" aria-hidden="true" />

            <div className="cxp-learn-board-head">
              <span className="cxp-mini-title">OPENING EXPLORER</span>
              <div className="cxp-learn-tabs" role="group" aria-label="Preview an opening study">
                {OPENING_STUDIES.map((study) => (
                  <button
                    key={study.id}
                    type="button"
                    className={study.id === opening.id ? 'is-active' : ''}
                    aria-pressed={study.id === opening.id}
                    onClick={() => setOpeningId(study.id)}
                    data-motion="learn-tab"
                  >
                    {study.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="cxp-learn-board-stage">
              <div className="cxp-learn-board" data-motion="learn-board">
                <ChessBoard
                  pieces={opening.pieces}
                  label={`Opening study board — ${opening.name}`}
                  tileMotion="learn-board-tiles"
                />
              </div>

              <div className="cxp-learn-board-side">
                <h3 data-motion="learn-opening-name">{opening.name}</h3>
                <div className="cxp-learn-moves" data-motion="learn-moves" aria-live="polite">
                  {opening.moves.map((move) => (
                    <span key={move}>{move}</span>
                  ))}
                </div>
                <p className="cxp-learn-idea" data-motion="learn-idea">
                  <Lightbulb size={13} aria-hidden="true" />
                  {opening.idea}
                </p>
              </div>
            </div>

            <div className="cxp-learn-puzzle" data-motion="learn-puzzle">
              <span className="cxp-learn-puzzle-glow" data-motion="learn-puzzle-glow" aria-hidden="true" />
              <span className="cxp-learn-puzzle-icon" aria-hidden="true">
                <Puzzle size={17} />
              </span>
              <div>
                <strong>Puzzle preview</strong>
                <p>{PUZZLE_PREVIEW.prompt}</p>
                <p
                  id="cxp-learn-puzzle-answer"
                  className={`cxp-learn-puzzle-answer${puzzleOpen ? ' is-revealed' : ''}`}
                >
                  {PUZZLE_PREVIEW.answer}
                </p>
              </div>
              <button
                type="button"
                className="cxp-btn cxp-btn--ghost cxp-btn--sm"
                aria-expanded={puzzleOpen}
                aria-controls="cxp-learn-puzzle-answer"
                onClick={() => setPuzzleOpen((open) => !open)}
                data-motion="learn-puzzle-button"
              >
                {puzzleOpen ? 'Hide idea' : 'Reveal idea'}
              </button>
            </div>
          </div>
        </div>

        <p className="cxp-section-note" data-motion="learn-note">
          Interactive frontend demo · lesson progress, puzzle data and study
          content are previews, not a connected learning service.
        </p>
      </MotionScope>
    </section>
  )
}
