
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Puzzle,
  Target,
  Lightbulb,
  SkipForward,
  CheckCircle2,
} from 'lucide-react'
import '../styles/PlayPuzzlesPage.css'

function PlayPuzzlesPage() {
  const navigate = useNavigate()
  const [showHint, setShowHint] = useState(false)
  const [notice, setNotice] = useState('')

  const handleNextPuzzle = () => {
    setShowHint(false)
    setNotice(
      'Random puzzle content will be connected during puzzle data integration.'
    )
  }

  return (
    <main className="cx-play-puzzles">
      <header className="cx-play-puzzles-header">
        <button
          type="button"
          onClick={() => navigate('/puzzles')}
          aria-label="Back to Puzzle Dashboard"
        >
          <ArrowLeft size={20} />
        </button>

        <h1>
          <Puzzle size={19} />
          Play Puzzles
        </h1>

        <div />
      </header>

      <div className="cx-play-puzzles-content">
        <section className="cx-play-puzzles-hero">
          <span>CHECKMAÎTRÉX PUZZLES</span>
          <h2>Sharpen Your Chess Skills</h2>
          <p>
            Solve random chess puzzles and improve your
            tactical vision through continuous practice.
          </p>
        </section>

        <section className="cx-play-puzzles-stats">
          <div>
            <strong>—</strong>
            <span>Puzzles Solved</span>
          </div>

          <div>
            <strong>—</strong>
            <span>Accuracy</span>
          </div>

          <div>
            <strong>—</strong>
            <span>Current Streak</span>
          </div>
        </section>

        <section className="cx-play-puzzles-game">
          <div className="cx-play-puzzles-game-heading">
            <div>
              <span>YOUR TRAINING SESSION</span>
              <h2>Current Puzzle</h2>
            </div>

            <span className="cx-play-puzzles-random">
              <Target size={14} />
              RANDOM
            </span>
          </div>

          <div className="cx-play-puzzles-board">
            <div className="cx-play-puzzles-board-inner">
              <Puzzle size={38} />
              <strong>Chessboard Placeholder</strong>
              <span>
                The interactive puzzle board will be
                connected during puzzle gameplay development.
              </span>
            </div>
          </div>

          <div className="cx-play-puzzles-instruction">
            <span>PUZZLE INSTRUCTION</span>
            <strong>Find the best move.</strong>
            <p>
              Study the position and find the strongest
              continuation.
            </p>
          </div>

          {showHint && (
            <div className="cx-play-puzzles-hint">
              <Lightbulb size={17} />
              <span>
                Hint support will be connected when puzzle
                data becomes available.
              </span>
            </div>
          )}

          {notice && (
            <div className="cx-play-puzzles-notice">
              {notice}
            </div>
          )}

          <div className="cx-play-puzzles-controls">
            <button
              type="button"
              className="cx-play-puzzles-hint-button"
              onClick={() => {
                setShowHint((value) => !value)
                setNotice('')
              }}
            >
              <Lightbulb size={17} />
              Hint
            </button>

            <button
              type="button"
              className="cx-play-puzzles-next-button"
              onClick={handleNextPuzzle}
            >
              <SkipForward size={17} />
              Next Puzzle
            </button>
          </div>
        </section>

        <section className="cx-play-puzzles-features">
          <div>
            <CheckCircle2 size={18} />
            <span>
              <strong>Continuous Practice</strong>
              <small>Keep solving without a timer.</small>
            </span>
          </div>

          <div>
            <Target size={18} />
            <span>
              <strong>Mixed Difficulty</strong>
              <small>Practice different puzzle types.</small>
            </span>
          </div>
        </section>
      </div>
    </main>
  )
}

export default PlayPuzzlesPage
