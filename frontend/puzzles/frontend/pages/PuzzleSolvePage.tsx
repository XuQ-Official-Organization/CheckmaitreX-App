import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Lightbulb,
  Eye,
  RotateCcw,
  ArrowRight,
  Check,
} from 'lucide-react'

import '../styles/PuzzleSolvePage.css'

const puzzleBoards = [
  ['♜', '', '', '♚', '', '', '', '', '', '', '♟', '', '♟', '', '', '', '', '', '', '', '♙', '', '', '', '', '', '♙', '', '', '', '', '', '', '', '', '', '♕', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '♔', '', '', ''],
  ['♜', '', '', '♚', '', '', '', '', '', '', '♟', '', '', '', '', '', '', '', '', '', '♙', '', '', '', '', '', '♙', '', '', '', '', '', '', '', '', '', '♕', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '♔', '', '', ''],
]

const puzzleHints = [
  'Look for a move that attacks two undefended pieces at once.',
  'The king is exposed. Find a forcing check that wins material.',
]

const puzzleSolutions = [
  'Queen to h5+ wins the exchange and exposes the black king.',
  'Bishop to b5+ forks king and rook, winning a piece.',
]

function PuzzleSolvePage() {
  const navigate = useNavigate()
  const [puzzleIndex, setPuzzleIndex] = useState(0)
  const [hintShown, setHintShown] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const [solved, setSolved] = useState(false)

  const board = puzzleBoards[puzzleIndex] ?? puzzleBoards[0]
  const hint = puzzleHints[puzzleIndex] ?? puzzleHints[0]
  const solution = puzzleSolutions[puzzleIndex] ?? puzzleSolutions[0]

  const statusText = useMemo(() => {
    if (solved) return 'Solved. Nice calculation.'
    if (revealed) return solution
    if (hintShown) return hint
    return 'Find the best move for White.'
  }, [hint, hintShown, revealed, solution, solved])

  function handleHint() {
    setHintShown(true)
  }

  function handleReveal() {
    setRevealed(true)
    setSolved(false)
  }

  function handleRetry() {
    setHintShown(false)
    setRevealed(false)
    setSolved(false)
  }

  function handleNext() {
    setPuzzleIndex((value) => (value + 1) % puzzleBoards.length)
    setHintShown(false)
    setRevealed(false)
    setSolved(false)
  }

  return (
    <main className="cx-puzzle-solve-page">
      <header className="cx-puzzle-solve-header">
        <button type="button" onClick={() => navigate('/puzzles')} aria-label="Back to Puzzles">
          <ArrowLeft size={20} />
        </button>
        <h1>Puzzle of the Day</h1>
        <span className="cx-prototype-tag">Prototype</span>
      </header>

      <section className="cx-puzzle-solve-layout">
        <div className="cx-puzzle-solve-board" role="img" aria-label="Illustrative chess puzzle board">
          {board.map((piece, index) => (
            <span className={(Math.floor(index / 8) + (index % 8)) % 2 === 0 ? 'light' : 'dark'} key={index}>
              {piece}
            </span>
          ))}
        </div>

        <div className="cx-puzzle-solve-copy">
          <span className="cx-puzzle-kicker">TODAY'S POSITION · PREVIEW</span>
          <h2>Find the best move</h2>
          <p>White to move. Test your calculation with one carefully selected position.</p>
          <div className="cx-puzzle-meta">
            <span>Difficulty: Intermediate</span>
            <span>White to move</span>
            <span>Puzzle {puzzleIndex + 1} of {puzzleBoards.length}</span>
          </div>

          <div className="cx-puzzle-status" role="status">
            {statusText}
          </div>

          <div className="cx-puzzle-actions">
            <button type="button" onClick={handleHint} disabled={revealed}>
              <Lightbulb size={16} /> Hint
            </button>
            <button type="button" onClick={handleReveal} disabled={revealed || solved}>
              <Eye size={16} /> Show Solution
            </button>
            <button type="button" onClick={handleRetry}>
              <RotateCcw size={16} /> Try Again
            </button>
            <button type="button" onClick={handleNext}>
              <ArrowRight size={16} /> Next Puzzle
            </button>
          </div>

          <button type="button" className="cx-puzzle-mark-solved" onClick={() => setSolved(true)} disabled={revealed}>
            <Check size={16} /> I found it
          </button>

          <p className="cx-discovery-footnote">
            Prototype puzzle flow. The board and solution are illustrative and will be connected to real puzzle data later.
          </p>
        </div>
      </section>
    </main>
  )
}

export default PuzzleSolvePage
