import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft, Crown, Medal, Search, Trophy
} from 'lucide-react'
import '../../../play/frontend/styles/PlayFeaturesPage.css'
import '../styles/LeaderboardPage.css'

const tabs = ['Global','Friends','All','Bullet','Blitz','Rapid','Classical','Daily'] as const
type Tab = typeof tabs[number]

const players = [
  { rank: 1, name: 'GrandMaster_X', country: '🇺🇸', rating: 2850, change: +12, games: 1240, win: 68 },
  { rank: 2, name: 'KnightRider', country: '🇩🇪', rating: 2720, change: -5, games: 980, win: 64 },
  { rank: 3, name: 'BishopBoss', country: '🇷🇺', rating: 2680, change: +8, games: 1120, win: 62 },
  { rank: 4, name: 'RookRoller', country: '🇮🇳', rating: 2610, change: +3, games: 870, win: 60 },
  { rank: 5, name: 'PawnStorm', country: '🇧🇷', rating: 2540, change: -2, games: 760, win: 58 },
  { rank: 6, name: 'You', country: '🇵🇭', rating: 1562, change: +27, games: 312, win: 54 },
  { rank: 7, name: 'QueenSlayer', country: '🇨🇳', rating: 2490, change: +15, games: 650, win: 57 },
  { rank: 8, name: 'KingMe', country: '🇫🇷', rating: 2420, change: -1, games: 540, win: 55 }
]

function LeaderboardPage() {
  const navigate = useNavigate()
  const [tab, setTab] = useState<Tab>('Global')
  const [query, setQuery] = useState('')

  const filtered = players.filter(p => p.name.toLowerCase().includes(query.toLowerCase()))

  return (
    <div className="cx-pf-page cx-leaderboard-page2">
      <header className="cx-pf-header">
        <button className="cx-pf-back" onClick={() => navigate('/more')} aria-label="Back"><ArrowLeft size={18}/></button>
        <div className="cx-pf-title">
          <span className="cx-pf-title-icon"><Trophy size={18}/></span>
          <div><span className="cx-pf-eyebrow">RANKINGS</span><h1>Leaderboard</h1></div>
        </div>
        <button className="cx-pf-home-btn" onClick={() => navigate('/home')}>Home</button>
      </header>

      <div className="cx-pf-hero">
        <div className="cx-pf-hero-card"><span className="cx-pf-overline">YOUR RANK</span><strong className="cx-pf-hero-value">#6</strong><small>Global Rapid</small></div>
        <div className="cx-pf-hero-card"><span className="cx-pf-overline">RATING</span><strong className="cx-pf-hero-value">1562</strong><small>+27 this month</small></div>
        <div className="cx-pf-hero-card"><span className="cx-pf-overline">TOP PLAYER</span><strong className="cx-pf-hero-value">2850</strong><small>GrandMaster_X</small></div>
      </div>

      <div className="cx-pf-body">
        <div className="cx-pf-chips" style={{marginBottom:12, flexWrap:'wrap'}}>
          {tabs.map(t => (
            <button key={t} className={`cx-pf-chip ${tab===t?'active':''}`} onClick={() => setTab(t)}>{t}</button>
          ))}
        </div>

        <div className="cx-pf-search" style={{marginBottom:14}}>
          <Search size={14}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search player…" aria-label="Search players"/>
        </div>

        <div className="cx-pf-grid">
          <section className="cx-pf-panel" style={{gridColumn:'1 / -1'}}>
            <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">{tab.toUpperCase()}</span><h3>Top players</h3></div><Medal size={17}/></div>
            <div className="cx-pf-list">
              {filtered.map(p => (
                <article className={`cx-pf-row ${p.name==='You'?'cx-pf-selected':''}`} key={p.name}>
                  <span className="cx-pf-rank">#{p.rank}</span>
                  <span className="cx-pf-country">{p.country}</span>
                  <div className="cx-pf-row-info"><strong>{p.name}</strong><small>{p.games} games · {p.win}% win</small></div>
                  <div className="cx-pf-row-tags">
                    <span className="cx-pf-badge">{p.rating}</span>
                    <span className={`cx-pf-badge subtle ${p.change>=0?'cx-positive':'cx-negative'}`}>{p.change>=0?'+':''}{p.change}</span>
                  </div>
                  {p.rank <= 3 && <Crown size={16} style={{color:'var(--cx-gold)'}}/>}
                </article>
              ))}
            </div>
          </section>
        </div>

        <div className="cx-pf-panel" style={{marginTop:16,padding:'12px 16px'}}>
          <p className="cx-pf-note" style={{margin:0}}>Sample data for preview. Real global rankings connect when backend is available.</p>
        </div>
      </div>
    </div>
  )
}

export default LeaderboardPage
