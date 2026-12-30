import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, ChevronLeft, ChevronRight, CalendarDays } from 'lucide-react'

import '../styles/ChessCalendarPage.css'

const SAMPLE_EVENTS: Record<string, string[]> = {
  '2026-12-08': ['CCC Blitz Arena', 'Tactics training'],
  '2026-12-13': ['Puzzle of the Day challenge'],
  '2026-12-15': ['CCC Rapid Open'],
  '2026-12-19': ['Chess calendar review'],
  '2026-12-22': ['CCC Classical League'],
  '2026-12-26': ['Weekend Blitz Cup'],
}

function ChessCalendarPage() {
  const navigate = useNavigate()
  const [monthOffset, setMonthOffset] = useState(0)
  const [selectedDay, setSelectedDay] = useState<number | null>(13)

  const monthDate = useMemo(() => {
    const base = new Date(2026, 11, 1)
    return new Date(base.getFullYear(), base.getMonth() + monthOffset, 1)
  }, [monthOffset])

  const monthLabel = monthDate.toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  })

  const firstWeekday = monthDate.getDay()
  const daysInMonth = new Date(
    monthDate.getFullYear(),
    monthDate.getMonth() + 1,
    0,
  ).getDate()

  const cells = Array.from({ length: firstWeekday + daysInMonth }, (_, index) => {
    const day = index - firstWeekday + 1
    return day > 0 && day <= daysInMonth ? day : null
  })

  const selectedKey = selectedDay
    ? `${monthDate.getFullYear()}-${String(monthDate.getMonth() + 1).padStart(2, '0')}-${String(selectedDay).padStart(2, '0')}`
    : null

  const selectedEvents = selectedKey ? SAMPLE_EVENTS[selectedKey] || [] : []

  return (
    <main className="cx-chess-calendar-page">
      <header className="cx-openings-header">
        <button type="button" className="glass-button" onClick={() => navigate('/home')} aria-label="Back to Home">
          <ArrowLeft size={17} /> Home
        </button>
        <h1>Chess Calendar</h1>
        <span style={{ width: 92 }} />
      </header>

      <section className="cx-chess-calendar-card">
        <div className="cx-chess-calendar-top">
          <button type="button" onClick={() => setMonthOffset((value) => value - 1)} aria-label="Previous month">
            <ChevronLeft size={18} />
          </button>
          <div>
            <h2>{monthLabel}</h2>
            <span>Chess event schedule</span>
          </div>
          <button type="button" onClick={() => setMonthOffset((value) => value + 1)} aria-label="Next month">
            <ChevronRight size={18} />
          </button>
        </div>

        <div className="cx-chess-calendar-weekdays">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
            <span key={day}>{day}</span>
          ))}
        </div>

        <div className="cx-chess-calendar-days">
          {cells.map((day, index) => {
            const key =
              day === null
                ? ''
                : `${monthDate.getFullYear()}-${String(monthDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
            const hasEvent = key in SAMPLE_EVENTS
            return (
              <button
                type="button"
                key={index}
                className={[
                  day === null ? 'empty' : '',
                  selectedDay === day ? 'selected' : '',
                  hasEvent ? 'has-event' : '',
                ].join(' ')}
                onClick={() => day !== null && setSelectedDay(day)}
                disabled={day === null}
                aria-label={day === null ? 'Empty day' : `Day ${day}${hasEvent ? ', has event' : ''}`}
              >
                {day}
              </button>
            )
          })}
        </div>

        <div className="cx-chess-calendar-events">
          <h3>
            <CalendarDays size={16} />
            {selectedDay ? `Events on ${monthLabel.split(' ')[0]} ${selectedDay}` : 'Select a day'}
          </h3>
          {selectedEvents.length ? (
            <ul>
              {selectedEvents.map((event) => (
                <li key={event}>{event}</li>
              ))}
            </ul>
          ) : (
            <p>No chess event scheduled for this day. Prototype schedule only.</p>
          )}
        </div>
      </section>
    </main>
  )
}

export default ChessCalendarPage
