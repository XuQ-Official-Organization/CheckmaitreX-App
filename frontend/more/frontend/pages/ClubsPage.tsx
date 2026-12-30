import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft, Crown, Plus, Search, Shield, Star, Zap
} from 'lucide-react'
import '../../../play/frontend/styles/PlayFeaturesPage.css'
import '../styles/ClubsPage.css'

const clubs = [
  { id: 1, name: 'Manila Chess Club', members: 1240, rating: 1850, country: '🇵🇭', joined: true, desc: 'Premier chess community in Manila.' },
  { id: 2, name: 'Blitz Warriors', members: 890, rating: 2100, country: '🇺🇸', joined: false, desc: 'Fast chess enthusiasts.' },
  { id: 3, name: 'Endgame Masters', members: 430, rating: 2300, country: '🇩🇪', joined: false, desc: 'Study rook and pawn endings.' },
  { id: 4, name: 'Puzzle Solvers', members: 2100, rating: 1700, country: '🇮🇳', joined: true, desc: 'Daily puzzle challenges.' },
  { id: 5, name: 'Youth Chess League', members: 670, rating: 1500, country: '🇬🇧', joined: false, desc: 'For players under 18.' }
]

const teams = [
  { id: 1, name: 'Team Alpha', members: 8, rating: 2200, wins: 45, losses: 12 },
  { id: 2, name: 'Team Beta', members: 6, rating: 1950, wins: 30, losses: 18 },
  { id: 3, name: 'Team Gamma', members: 10, rating: 2400, wins: 60, losses: 8 }
]

function ClubsPage() {
  const navigate = useNavigate()
  const [tab, setTab] = useState<'clubs'|'teams'>('clubs')
  const [query, setQuery] = useState('')
  const [message, setMessage] = useState('')

  const filtered = clubs.filter(c => c.name.toLowerCase().includes(query.toLowerCase()))

  return (
    <div className="cx-pf-page cx-clubs-page">
      <header className="cx-pf-header">
        <button className="cx-pf-back" onClick={() => navigate('/more')} aria-label="Back"><ArrowLeft size={18}/></button>
        <div className="cx-pf-title">
          <span className="cx-pf-title-icon"><Shield size={18}/></span>
          <div><span className="cx-pf-eyebrow">COMMUNITIES</span><h1>Clubs & Teams</h1></div>
        </div>
        <button className="cx-pf-home-btn" onClick={() => navigate('/home')}>Home</button>
      </header>

      <div className="cx-pf-hero">
        <div className="cx-pf-hero-card"><span className="cx-pf-overline">YOUR CLUBS</span><strong className="cx-pf-hero-value">2</strong><small>Joined</small></div>
        <div className="cx-pf-hero-card"><span className="cx-pf-overline">TEAMS</span><strong className="cx-pf-hero-value">1</strong><small>Active</small></div>
        <div className="cx-pf-hero-card"><span className="cx-pf-overline">TOTAL MEMBERS</span><strong className="cx-pf-hero-value">5.3K</strong><small>Across clubs</small></div>
      </div>

      <div className="cx-pf-body">
        <div className="cx-pf-tabs" style={{marginBottom:16}}>
          <button className={`cx-pf-tab ${tab==='clubs'?'active':''}`} onClick={() => setTab('clubs')}>Clubs</button>
          <button className={`cx-pf-tab ${tab==='teams'?'active':''}`} onClick={() => setTab('teams')}>Teams</button>
        </div>

        {tab === 'clubs' && (
          <div className="cx-pf-grid">
            <section className="cx-pf-panel">
              <div className="cx-pf-panel-head">
                <div><span className="cx-pf-overline">CLUBS</span><h3>Discover clubs</h3></div>
                <button className="cx-pf-btn cx-pf-btn-sm"><Plus size={13}/> Create club</button>
              </div>
              <div className="cx-pf-search" style={{marginBottom:12}}><Search size={14}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search clubs…" aria-label="Search clubs"/></div>
              <div className="cx-pf-list">
                {filtered.map(c => (
                  <article className="cx-pf-row" key={c.id}>
                    <span className="cx-pf-country" style={{fontSize:20}}>{c.country}</span>
                    <div className="cx-pf-row-info"><strong>{c.name}</strong><small>{c.desc}</small></div>
                    <div className="cx-pf-row-tags">
                      <span className="cx-pf-badge">{c.members} members</span>
                      <span className="cx-pf-badge subtle">{c.rating} avg</span>
                    </div>
                    <button className={`cx-pf-btn cx-pf-btn-sm ${c.joined?'cx-pf-btn-ghost':''}`} onClick={() => setMessage(c.joined?`Left ${c.name}`:`Joined ${c.name}`)}>
                      {c.joined ? 'Leave' : 'Join'}
                    </button>
                  </article>
                ))}
              </div>
              {message && <p className="cx-pf-note" style={{marginTop:10}}>{message}</p>}
            </section>
            <aside className="cx-pf-side">
              <section className="cx-pf-panel">
                <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">YOUR CLUBS</span><h3>Joined</h3></div><Star size={17}/></div>
                <div className="cx-pf-list">
                  {clubs.filter(c=>c.joined).map(c => (
                    <article className="cx-pf-row" key={c.id}>
                      <span className="cx-pf-country" style={{fontSize:18}}>{c.country}</span>
                      <div className="cx-pf-row-info"><strong>{c.name}</strong><small>{c.members} members</small></div>
                    </article>
                  ))}
                </div>
              </section>
            </aside>
          </div>
        )}

        {tab === 'teams' && (
          <div className="cx-pf-grid">
            <section className="cx-pf-panel">
              <div className="cx-pf-panel-head">
                <div><span className="cx-pf-overline">TEAMS</span><h3>Your teams</h3></div>
                <button className="cx-pf-btn cx-pf-btn-sm"><Plus size={13}/> Create team</button>
              </div>
              <div className="cx-pf-list">
                {teams.map(t => (
                  <article className="cx-pf-row" key={t.id}>
                    <span className="cx-pf-room-icon"><Shield size={15}/></span>
                    <div className="cx-pf-row-info"><strong>{t.name}</strong><small>{t.members} members</small></div>
                    <div className="cx-pf-row-tags">
                      <span className="cx-pf-badge">{t.rating} avg</span>
                      <span className="cx-pf-badge subtle">{t.wins}W / {t.losses}L</span>
                    </div>
                    <button className="cx-pf-btn cx-pf-btn-sm" onClick={() => setMessage(`Challenge sent from ${t.name}`)}><Zap size={13}/> Challenge</button>
                  </article>
                ))}
              </div>
              {message && <p className="cx-pf-note" style={{marginTop:10}}>{message}</p>}
            </section>
            <aside className="cx-pf-side">
              <section className="cx-pf-panel">
                <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">TEAM LEADERBOARD</span><h3>Top teams</h3></div><Crown size={17}/></div>
                <ul className="cx-pf-tip-list">
                  {teams.sort((a,b)=>b.rating-a.rating).map((t,i) => (
                    <li key={t.id}>{i+1}. {t.name} — {t.rating}</li>
                  ))}
                </ul>
              </section>
            </aside>
          </div>
        )}
      </div>
    </div>
  )
}

export default ClubsPage
