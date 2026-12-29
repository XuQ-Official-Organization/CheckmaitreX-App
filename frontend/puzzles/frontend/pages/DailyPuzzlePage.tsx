import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Flame,
  Play,
  Target,
  Trophy,
} from 'lucide-react'
import '../styles/DailyPuzzlePage.css'

type DailyStats = {
  currentStreak: number
  bestStreak: number
  solvedToday: boolean
  totalSolved: number
}

const STORAGE_KEY = 'cx-daily-puzzle-stats'

const DEFAULT_STATS: DailyStats = {
  currentStreak: 0,
  bestStreak: 0,
  solvedToday: false,
  totalSolved: 0,
}

function readStats(): DailyStats {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return DEFAULT_STATS
    const parsed = JSON.parse(saved) as Partial<DailyStats>
    return {
      currentStreak: Math.max(0, Number(parsed.currentStreak) || 0),
      bestStreak: Math.max(0, Number(parsed.bestStreak) || 0),
      solvedToday: Boolean(parsed.solvedToday),
      totalSolved: Math.max(0, Number(parsed.totalSolved) || 0),
    }
  } catch {
    return DEFAULT_STATS
  }
}

function DailyPuzzlePage() {
  const navigate = useNavigate()
  const [stats, setStats] = useState<DailyStats>(readStats)
  const [solved, setSolved] = useState(stats.solvedToday)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stats))
    } catch {
      // Keep stats in memory for this session.
    }
  }, [stats])

  const solveDaily = () => {
    if (solved) return
    setSolved(true)
    setStats((prev) => ({
      currentStreak: prev.currentStreak + 1,
      bestStreak: Math.max(prev.bestStreak, prev.currentStreak + 1),
      solvedToday: true,
      totalSolved: prev.totalSolved + 1,
    }))
  }

  return (
    <main className="cx-daily-puzzle-page">
      <header className="cx-daily-puzzle-header">
        <button
          type="button"
          className="cx-daily-puzzle-back"
          onClick={() => navigate('/puzzles')}
          aria-label="Back to Puzzles"
        >
          <ArrowLeft size={20} />
        </button>
        <h1>Daily Puzzle</h1>
        <span className="cx-daily-puzzle-spacer" />
      </header>

      <div className="cx-daily-puzzle-content">
        <section className="cx-daily-puzzle-hero">
          <div className="cx-daily-puzzle-emblem">
            <CalendarDays size={40} strokeWidth={1.7} />
          </div>
          <span className="cx-daily-puzzle-eyebrow">DAILY TRAINING</span>
          <h2>Today's Puzzle</h2>
          <p>
            One carefully selected puzzle every day. Solve it to keep your daily
            streak alive and sharpen your tactical vision.
          </p>
          <div className="cx-daily-puzzle-date">
            <CalendarDays size={14} />
            <span>December 29, 2026</span>
          </div>
        </section>

        <section className="cx-daily-puzzle-stats" aria-label="Daily puzzle stats">
          <article>
            <Flame size={18} />
            <strong>{stats.currentStreak}</strong>
            <span>Current Streak</span>
          </article>
          <article>
            <Trophy size={18} />
            <strong>{stats.bestStreak}</strong>
            <span>Best Streak</span>
          </article>
          <article>
            <CheckCircle2 size={18} />
            <strong>{stats.totalSolved}</strong>
            <span>Total Solved</span>
          </article>
          <article>
            <Target size={18} />
            <strong>{solved ? 'Solved' : 'Pending'}</strong>
            <span>Today</span>
          </article>
        </section>

        <section className="cx-daily-puzzle-board">
          <div className="cx-daily-puzzle-board-inner">
            <Target size={34} />
            <strong>Chessboard</strong>
            <span>Today's puzzle position will appear here.</span>
          </div>
        </section>

        <section className="cx-daily-puzzle-prompt">
          <span>PUZZLE CHALLENGE</span>
          <h2>Find the best move</h2>
          <p>White to play and win. Look for a tactical motif.</p>
        </section>

        <button
          type="button"
          className="cx-daily-puzzle-primary-button"
          onClick={solveDaily}
          disabled={solved}
        >
          <Play size={17} fill="currentColor" />
          {solved ? 'Daily Puzzle Solved' : 'Solve Daily Puzzle'}
        </button>

        <p className="cx-daily-puzzle-footnote">
          A new puzzle unlocks every day at midnight.
        </p>
      </div>
    </main>
  )
}

export default DailyPuzzlePage
