import { useEffect, useMemo, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

import '../styles/LiveRankingsPage.css'

const formats = ['Bullet', 'Blitz', 'Rapid', 'Daily'] as const
type Format = (typeof formats)[number]

function buildRows(format: Format) {
  const baseByFormat: Record<Format, number> = {
    Bullet: 2150,
    Blitz: 2280,
    Rapid: 2320,
    Daily: 2200,
  }

  return Array.from({ length: 100 }, (_, index) => ({
    rank: index + 1,
    name: `Sample Player ${String(index + 1).padStart(3, '0')}`,
    rating: baseByFormat[format] - index * 11 + (index % 5) * 3,
    games: 320 - index * 2,
  }))
}

function useAutoVerticalScroll(ref: React.RefObject<HTMLDivElement | null>, speed = 0.7) {
  useEffect(() => {
    const element = ref.current
    if (!element) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let frame = 0
    let idle: ReturnType<typeof setTimeout> | undefined
    let paused = false

    const tick = () => {
      if (!paused) {
        const max = element.scrollHeight - element.clientHeight
        if (max > 1) {
          if (element.scrollTop >= max - 1) element.scrollTop = 0
          else element.scrollTop += speed
        }
      }
      frame = requestAnimationFrame(tick)
    }

    const start = () => {
      if (!frame) frame = requestAnimationFrame(tick)
    }

    const pause = () => {
      paused = true
      if (idle) {
        clearTimeout(idle)
        idle = undefined
      }
    }

    const resume = () => {
      paused = false
      start()
    }

    const pauseTemporarily = () => {
      pause()
      if (idle) clearTimeout(idle)
      idle = setTimeout(() => {
        idle = undefined
        resume()
      }, 2500)
    }

    element.addEventListener('mouseenter', pause)
    element.addEventListener('focusin', pause)
    element.addEventListener('pointermove', pauseTemporarily)
    element.addEventListener('touchstart', pauseTemporarily, { passive: true })
    element.addEventListener('mouseleave', resume)
    element.addEventListener('focusout', resume)

    start()

    return () => {
      cancelAnimationFrame(frame)
      if (idle) clearTimeout(idle)
      element.removeEventListener('mouseenter', pause)
      element.removeEventListener('focusin', pause)
      element.removeEventListener('pointermove', pauseTemporarily)
      element.removeEventListener('touchstart', pauseTemporarily)
      element.removeEventListener('mouseleave', resume)
      element.removeEventListener('focusout', resume)
    }
  }, [ref, speed])
}

function LiveRankingsPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const requested = (searchParams.get('format') || 'bullet').toLowerCase()
  const activeFormat = formats.find((format) => format.toLowerCase() === requested) || 'Bullet'

  const rows = useMemo(() => buildRows(activeFormat), [activeFormat])
  const listRef = useRef<HTMLDivElement | null>(null)
  useAutoVerticalScroll(listRef, 0.7)

  return (
    <main className="cx-live-rankings-page">
      <header className="cx-openings-header">
        <button type="button" className="glass-button" onClick={() => navigate('/home')} aria-label="Back to Home">
          <ArrowLeft size={17} /> Home
        </button>
        <h1>Live Chess Rankings</h1>
        <span style={{ width: 92 }} />
      </header>

      <div className="cx-live-rankings-note">
        <span className="cx-sample-badge">SAMPLE DATA — NOT GLOBAL RANKINGS</span>
        <p>
          This frontend-only preview uses invented sample rows to show the layout.
          No real players are connected. Top 100 is shown for each format.
        </p>
      </div>

      <div className="cx-live-rankings-tabs" role="tablist" aria-label="Ranking format">
        {formats.map((format) => (
          <button
            key={format}
            type="button"
            role="tab"
            aria-selected={activeFormat === format}
            className={activeFormat === format ? 'active' : ''}
            onClick={() => setSearchParams({ format: format.toLowerCase() })}
          >
            {format}
          </button>
        ))}
      </div>

      <div className="cx-live-rankings-list" ref={listRef} tabIndex={0} aria-label={`${activeFormat} top 100`}>
        {rows.map((row) => (
          <article key={row.rank}>
            <span>{row.rank}</span>
            <div>
              <strong>{row.name}</strong>
              <small>{row.games} games</small>
            </div>
            <b>{row.rating}</b>
          </article>
        ))}
      </div>
    </main>
  )
}

export default LiveRankingsPage
