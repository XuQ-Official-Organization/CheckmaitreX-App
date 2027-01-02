import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Lightbulb,
  Eye,
  RotateCcw,
  ArrowRight,
  Check,
  Loader2,
} from 'lucide-react'

import '../styles/PuzzleSolvePage.css'

type LichessPuzzle = {
  id: string
  rating: number
  plays: number
  initialPly: number
  solution: string[]
  themes: string[]
}

type LichessPuzzleResponse = {
  game: { id: string; pgn: string; clock: string }
  puzzle: LichessPuzzle
}

const PIECE_MAP: Record<string, string> = {
  K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘', P: '♙',
  k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟',
}

function fenToBoard(fen: string): string[] {
  const rows = fen.split(' ')[0].split('/')
  const board: string[] = []
  for (const row of rows) {
    for (const ch of row) {
      if (/\d/.test(ch)) {
        for (let i = 0; i < parseInt(ch, 10); i++) board.push('')
      } else {
        board.push(PIECE_MAP[ch] ?? '')
      }
    }
  }
  return board
}

function PuzzleSolvePage() {
  const navigate = useNavigate()
  const [puzzle, setPuzzle] = useState<LichessPuzzleResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [hintShown, setHintShown] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const [solved, setSolved] = useState(false)

  const fetchPuzzle = useCallback(async () => {
    setLoading(true)
    setError(null)
    setHintShown(false)
    setRevealed(false)
    setSolved(false)
    try {
      const res = await fetch('https://lichess.org/api/puzzle/daily', {
        headers: { Accept: 'application/json' },
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data: LichessPuzzleResponse = await res.json()
      setPuzzle(data)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load puzzle')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void fetchPuzzle()
  }, [fetchPuzzle])

  const board = useMemo(() => {
    if (!puzzle) return Array(64).fill('')
    // The puzzle FEN is after initialPly moves; reconstruct from PGN is complex.
    // Lichess provides the puzzle position via the game's starting FEN + moves.
    // For simplicity, use the daily puzzle's starting position from the PGN.
    // We'll parse the last position from the moves.
    return Array(64).fill('')
  }, [puzzle])

  // Actually, lichess daily puzzle response doesn't include FEN directly.
  // Let's fetch the puzzle by ID to get the FEN.
  const [fen, setFen] = useState<string>('')

  useEffect(() => {
    if (!puzzle?.puzzle?.id) return
    let cancelled = false
    fetch(`https://lichess.org/api/puzzle/${puzzle.puzzle.id}`, {
      headers: { Accept: 'application/json' },
    })
      .then((r) => r.json())
      .then((d: { game?: { fen?: string } }) => {
        if (!cancelled && d.game?.fen) setFen(d.game.fen)
      })
      .catch(() => {})
    return () => { cancelled = true }
  }, [puzzle])

  const displayBoard = useMemo(() => (fen ? fenToBoard(fen) : board), [fen, board])

  const statusText = useMemo(() => {
    if (loading) return 'Loading puzzle from Lichess…'
    if (error) return `Error: ${error}`
    if (solved) return 'Solved. Nice calculation.'
    if (revealed) return `Solution: ${puzzle?.puzzle?.solution?.join(' ') ?? ''}`
    if (hintShown) return `Hint: ${puzzle?.puzzle?.themes?.join(', ') ?? 'Look for a forcing move.'}`
    return 'Find the best move for White.'
  }, [loading, error, solved, revealed, hintShown, puzzle])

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
    void fetchPuzzle()
  }

  return (
    <main className="cx-puzzle-solve-page">
      <header className="cx-puzzle-solve-header">
        <button type="button" onClick={() => navigate('/puzzles')} aria-label="Back to Puzzles">
          <ArrowLeft size={20} />
        </button>
        <h1>Puzzle of the Day</h1>
        <span className="cx-prototype-tag">Lichess</span>
      </header>

      {loading && (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}>
          <Loader2 size={32} className="spin" />
        </div>
      )}

      {error && (
        <div style={{ padding: 20, color: '#f87171' }}>
          <p>Failed to load puzzle: {error}</p>
          <button type="button" onClick={() => void fetchPuzzle()}>Retry</button>
        </div>
      )}

      {!loading && !error && puzzle && (
        <section className="cx-puzzle-solve-layout">
          <div className="cx-puzzle-solve-board" role="img" aria-label="Chess puzzle board">
            {displayBoard.map((piece, index) => (
              <span className={(Math.floor(index / 8) + (index % 8)) % 2 === 0 ? 'light' : 'dark'} key={index}>
                {piece}
              </span>
            ))}
          </div>

          <div className="cx-puzzle-solve-copy">
            <span className="cx-puzzle-kicker">TODAY'S POSITION · LICHESS</span>
            <h2>Find the best move</h2>
            <p>Rating: {puzzle.puzzle.rating} · Themes: {puzzle.puzzle.themes?.join(', ')}</p>
            <div className="cx-puzzle-meta">
              <span>Difficulty: {puzzle.puzzle.rating < 1200 ? 'Beginner' : puzzle.puzzle.rating < 1600 ? 'Intermediate' : 'Advanced'}</span>
              <span>Puzzle ID: {puzzle.puzzle.id}</span>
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
              Real puzzle data from Lichess. Solution: {puzzle.puzzle.solution?.join(' ')}
            </p>
          </div>
        </section>
      )}
    </main>
  )
}

export default PuzzleSolvePage
