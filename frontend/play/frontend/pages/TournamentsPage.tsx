import { useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Trophy, Radio, CalendarDays } from 'lucide-react'

import {
  tournaments,
} from '../data/tournaments'

import type { TournamentStatus } from '../data/tournaments'

import '../styles/PlayTournamentsPage.css'

const statusMap: Record<string, TournamentStatus> = {
  upcoming: 'Upcoming',
  live: 'Live',
  past: 'Ended',
}

const statusLabels: TournamentStatus[] = ['Upcoming', 'Live', 'Ended']

function TournamentsPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const segment = (searchParams.get('segment') || 'upcoming').toLowerCase()
  const activeStatus = statusMap[segment] || 'Upcoming'

  const filtered = useMemo(() => {
    return tournaments.filter((item) => item.status === activeStatus)
  }, [activeStatus])

  return (
    <main className="cx-tournaments-page">
      <header className="cx-openings-header">
        <button type="button" className="glass-button" onClick={() => navigate('/home')} aria-label="Back to Home">
          <ArrowLeft size={17} /> Home
        </button>
        <h1>Tournaments</h1>
        <span style={{ width: 92 }} />
      </header>

      <div className="cx-tournaments-tabs" role="tablist" aria-label="Tournament status">
        {statusLabels.map((status) => {
          const key = status === 'Ended' ? 'past' : status.toLowerCase()
          return (
            <button
              key={status}
              type="button"
              role="tab"
              aria-selected={activeStatus === status}
              className={activeStatus === status ? 'active' : ''}
              onClick={() => setSearchParams({ segment: key })}
            >
              {status === 'Ended' ? 'Past' : status}
            </button>
          )
        })}
      </div>

      <p className="cx-discovery-footnote">
        Sample tournament data. Official event data is not connected yet.
      </p>

      <div className="cx-tournaments-list">
        {filtered.map((item) => (
          <article className="cx-tournament-card" key={item.id} onClick={() => navigate(`/play/tournaments/${item.id}`)}>
            <div className="cx-tournament-card-top">
              <div className="cx-tournament-card-heading">
                <div className="cx-tournament-icon">
                  <Trophy size={22} />
                </div>
                <div className="cx-tournament-card-name">
                  <h3>{item.name}</h3>
                  <span>{item.organizer}</span>
                </div>
              </div>
              <span className={`cx-tournament-status ${item.status.toLowerCase()}`}>
                {item.status === 'Live' && <Radio size={12} />}
                {item.status === 'Ended' ? 'Past' : item.status}
              </span>
            </div>
            <div className="cx-tournament-tags">
              <span>{item.format}</span>
              <span>{item.category}</span>
              <span>{item.timeControl}</span>
            </div>
            <div className="cx-tournament-meta">
              <span><CalendarDays size={13} /> {new Date(item.startAt).toLocaleString()}</span>
              <span>{item.players}/{item.capacity} players</span>
            </div>
          </article>
        ))}
      </div>
    </main>
  )
}

export default TournamentsPage
