import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, User, Swords, MoveRight, BookOpen, Target, Zap, GraduationCap, Trophy, Clock, Quote } from "lucide-react"

import '../styles/DailyChessDiscoveryPage.css'

const DAILY_ITEMS = [
  { key: 'puzzle', title: 'Puzzle of the Day', icon: Target, body: 'Solve today’s tactical challenge.' },
  { key: 'player', title: 'Player of the Day', icon: User, body: 'Garry Kasparov — 13th World Champion.' },
  { key: 'game', title: 'Game of the Day', icon: Swords, body: 'A notable game with move-by-move analysis.' },
  { key: 'move', title: 'Move of the Day', icon: MoveRight, body: 'A remarkable move with explanation.' },
  { key: 'opening', title: 'Opening of the Day', icon: BookOpen, body: 'Sicilian Defense — ideas and sample lines.' },
  { key: 'strategy', title: 'Strategy of the Day', icon: Target, body: 'Prophylaxis in practice.' },
  { key: 'tactic', title: 'Tactic of the Day', icon: Zap, body: 'Discovered attack pattern.' },
  { key: 'lesson', title: 'Lesson of the Day', icon: GraduationCap, body: 'Short interactive chess lesson.' },
  { key: 'endgame', title: 'Endgame of the Day', icon: Trophy, body: 'Rook endgame technique.' },
  { key: 'history', title: 'Chess History of the Day', icon: Clock, body: 'Important chess event in history.' },
  { key: 'term', title: 'Chess Term of the Day', icon: BookOpen, body: 'Zugzwang — when any move worsens your position.' },
  { key: 'quote', title: 'Quote of the Day', icon: Quote, body: '“Chess is the gymnasium of the mind.” — Blaise Pascal' },
]

export default function DailyChessDiscoveryPage() {
  const navigate = useNavigate()
  const feedRef = useRef<HTMLDivElement>(null)
  const [paused, setPaused] = useState(false)
  const [manualPauseUntil, setManualPauseUntil] = useState(0)
  const [completed, setCompleted] = useState<string[]>([])
  const [saved, setSaved] = useState<string[]>([])

  useEffect(() => {
    const el = feedRef.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let frame = 0
    let idle: ReturnType<typeof setTimeout> | undefined

    const tick = () => {
      if (!paused && Date.now() > manualPauseUntil) {
        const max = el.scrollHeight - el.clientHeight
        if (max > 1) {
          if (el.scrollTop >= max - 1) el.scrollTop = 0
          else el.scrollTop += 0.4
        }
      }
      frame = requestAnimationFrame(tick)
    }

    const start = () => { if (!frame) frame = requestAnimationFrame(tick) }
    const pauseTemp = () => {
      setManualPauseUntil(Date.now() + 3000)
    }

    el.addEventListener('wheel', pauseTemp, { passive: true })
    el.addEventListener('touchstart', pauseTemp, { passive: true })
    el.addEventListener('pointerdown', pauseTemp)

    start()
    return () => {
      cancelAnimationFrame(frame)
      if (idle) clearTimeout(idle)
      el.removeEventListener('wheel', pauseTemp)
      el.removeEventListener('touchstart', pauseTemp)
      el.removeEventListener('pointerdown', pauseTemp)
    }
  }, [paused, manualPauseUntil])

  return (
    <main className="cx-dcd-page">
      <header className="cx-openings-header">
        <button type="button" className="glass-button" onClick={() => navigate('/home')} aria-label="Back">
          <ArrowLeft size={17} /> Home
        </button>
        <h1>Daily Chess Discovery</h1>
        <span style={{ width: 92 }} />
      </header>

      <section className="cx-dcd-hero">
        <span className="cx-overline">DAILY CHESS DISCOVERY</span>
        <h2>Discover Something New in Chess Every Day.</h2>
        <p>A slow vertical feed of daily chess content. Pause anytime.</p>
        <button type="button" className="cx-discovery-action" onClick={() => setPaused((p) => !p)}>
          {paused ? 'Resume' : 'Pause'} Auto Scroll
        </button>
      </section>

      <div className="cx-dcd-feed" ref={feedRef} aria-label="Daily chess discovery feed">
        {DAILY_ITEMS.map((item) => {
          const Icon = item.icon
          return (
            <article key={item.key} className={`cx-dcd-card ${completed.includes(item.key) ? 'is-done' : ''}`}>
              <div className="cx-dcd-card-icon">
                <Icon size={20} />
              </div>
              <div className="cx-dcd-card-copy">
                <strong>{item.title}</strong>
                <p>{item.body}</p>
              </div>
              <div className="cx-dcd-card-actions">
                <button type="button" className="cx-dcd-card-action" onClick={() => navigate(`/daily-chess-discovery`)}>
                  Open
                </button>
                <button type="button" className="cx-dcd-card-save" onClick={() => setSaved((prev) => prev.includes(item.key) ? prev.filter((k) => k !== item.key) : [...prev, item.key])}>
                  {saved.includes(item.key) ? '★' : '☆'}
                </button>
                <button type="button" className="cx-dcd-card-done" onClick={() => setCompleted((prev) => prev.includes(item.key) ? prev.filter((k) => k !== item.key) : [...prev, item.key])}>
                  {completed.includes(item.key) ? '✓' : '○'}
                </button>
              </div>
            </article>
          )
        })}
      </div>

      <section className="cx-dcd-extras">
        <div className="cx-dcd-extra">
          <strong>Daily Streak</strong>
          <span>3 days in a row</span>
        </div>
        <div className="cx-dcd-extra">
          <strong>Daily Completion</strong>
          <span>{completed.length} / 12 done</span>
        </div>
      </section>
    </main>
  )
}
