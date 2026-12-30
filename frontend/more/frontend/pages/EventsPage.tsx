import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft, CalendarDays, ChevronRight, Crown, Flame, Globe, Medal, Trophy, Users, Zap
} from 'lucide-react'
import '../../../play/frontend/styles/PlayFeaturesPage.css'
import '../styles/EventsPage.css'

const events = [
  { id: 1, title: 'Weekly Blitz Arena', type: 'Tournament', date: 'Sat, Dec 28', time: '18:00 UTC', players: 128, prize: '$500', status: 'Upcoming' },
  { id: 2, title: 'Daily Puzzle Sprint', type: 'Challenge', date: 'Every day', time: 'All day', players: 412, prize: 'XP', status: 'Live' },
  { id: 3, title: 'Endgame Masterclass', type: 'Lesson', date: 'Sun, Dec 29', time: '15:00 UTC', players: 64, prize: 'Certificate', status: 'Upcoming' },
  { id: 4, title: 'Club Championship', type: 'Tournament', date: 'Jan 5, 2027', time: '10:00 UTC', players: 32, prize: '$1000', status: 'Registration' },
  { id: 5, title: 'Analysis Workshop', type: 'Workshop', date: 'Jan 8, 2027', time: '14:00 UTC', players: 48, prize: 'Badge', status: 'Upcoming' }
]

const activities = [
  { id: 1, label: 'Tournaments', desc: 'Join competitive events', icon: Trophy, path: '/play/tournaments' },
  { id: 2, label: 'Leaderboard', desc: 'See top players', icon: Medal, path: null },
  { id: 3, label: 'Friends', desc: 'Play with friends', icon: Users, path: '/profile/friends' },
  { id: 4, label: 'Clubs & Teams', desc: 'Join a club', icon: Globe, path: null },
  { id: 5, label: 'Messages', desc: 'Chat with players', icon: Zap, path: null },
  { id: 6, label: 'Forums', desc: 'Discuss chess', icon: Flame, path: null }
]

function EventsPage() {
  const navigate = useNavigate()
  const [tab, setTab] = useState<'upcoming'|'live'|'past'>('upcoming')
  const [message, setMessage] = useState('')

  const filtered = events.filter(e => tab === 'live' ? e.status === 'Live' : tab === 'upcoming' ? e.status !== 'Past' : e.status === 'Past')

  return (
    <div className="cx-pf-page cx-events-page">
      <header className="cx-pf-header">
        <button className="cx-pf-back" onClick={() => navigate('/more')} aria-label="Back"><ArrowLeft size={18}/></button>
        <div className="cx-pf-title">
          <span className="cx-pf-title-icon"><CalendarDays size={18}/></span>
          <div><span className="cx-pf-eyebrow">EVENTS & COMMUNITY</span><h1>Events</h1></div>
        </div>
        <button className="cx-pf-home-btn" onClick={() => navigate('/home')}>Home</button>
      </header>

      <div className="cx-pf-hero">
        <div className="cx-pf-hero-card"><span className="cx-pf-overline">UPCOMING</span><strong className="cx-pf-hero-value">4</strong><small>Events this week</small></div>
        <div className="cx-pf-hero-card"><span className="cx-pf-overline">LIVE NOW</span><strong className="cx-pf-hero-value">1</strong><small>Active event</small></div>
        <div className="cx-pf-hero-card"><span className="cx-pf-overline">REGISTERED</span><strong className="cx-pf-hero-value">2</strong><small>Your events</small></div>
        <div className="cx-pf-hero-card"><span className="cx-pf-overline">PRIZE POOL</span><strong className="cx-pf-hero-value">$1.5K</strong><small>Total prizes</small></div>
      </div>

      <div className="cx-pf-body">
        <div className="cx-pf-tabs" style={{marginBottom:16}}>
          {(['upcoming','live','past'] as const).map(t => (
            <button key={t} className={`cx-pf-tab ${tab===t?'active':''}`} onClick={() => setTab(t)}>{t.charAt(0).toUpperCase()+t.slice(1)}</button>
          ))}
        </div>

        <div className="cx-pf-grid">
          <section className="cx-pf-panel">
            <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">EVENTS</span><h3>Scheduled events</h3></div><CalendarDays size={17}/></div>
            <div className="cx-pf-list">
              {filtered.map(e => (
                <article className="cx-pf-row" key={e.id}>
                  <span className="cx-pf-room-icon"><CalendarDays size={15}/></span>
                  <div className="cx-pf-row-info"><strong>{e.title}</strong><small>{e.type} · {e.date} · {e.time}</small></div>
                  <div className="cx-pf-row-tags">
                    <span className={`cx-pf-badge ${e.status==='Live'?'live':''}`}>{e.status}</span>
                    <span className="cx-pf-badge subtle">{e.players} players</span>
                  </div>
                  <button className="cx-pf-btn cx-pf-btn-sm" onClick={() => setMessage(`Registered for ${e.title}`)}>{e.status==='Live'?'Join':'Register'}</button>
                </article>
              ))}
            </div>
            {message && <p className="cx-pf-note" style={{marginTop:10}}>{message}</p>}
          </section>

          <aside className="cx-pf-side">
            <section className="cx-pf-panel">
              <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">QUICK ACCESS</span><h3>Related features</h3></div><ChevronRight size={17}/></div>
              <div className="cx-pf-list">
                {activities.map(a => {
                  const Icon = a.icon
                  return (
                    <button key={a.id} className="cx-pf-row" onClick={() => a.path ? navigate(a.path) : setMessage(`${a.label} coming soon.`)} style={{cursor:'pointer',width:'100%'}}>
                      <span className="cx-pf-room-icon"><Icon size={15}/></span>
                      <div className="cx-pf-row-info"><strong>{a.label}</strong><small>{a.desc}</small></div>
                      <ChevronRight size={14}/>
                    </button>
                  )
                })}
              </div>
            </section>
            <section className="cx-pf-panel">
              <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">HIGHLIGHTS</span><h3>Top players</h3></div><Crown size={17}/></div>
              <ul className="cx-pf-tip-list">
                <li>1. GrandMaster_X — 2850</li>
                <li>2. KnightRider — 2720</li>
                <li>3. BishopBoss — 2680</li>
              </ul>
            </section>
          </aside>
        </div>
      </div>
    </div>
  )
}

export default EventsPage
