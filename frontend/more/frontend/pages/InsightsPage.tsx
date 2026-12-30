import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft, BarChart3, Brain, Clock3, Lightbulb, Medal, Star, Target, TrendingUp, Users, Zap
} from 'lucide-react'
import '../../../play/frontend/styles/PlayFeaturesPage.css'
import '../styles/InsightsPage.css'

const ratingHistory = [
  { month: 'Jul', rapid: 1420, blitz: 1380, bullet: 1310 },
  { month: 'Aug', rapid: 1455, blitz: 1402, bullet: 1335 },
  { month: 'Sep', rapid: 1480, blitz: 1425, bullet: 1360 },
  { month: 'Oct', rapid: 1510, blitz: 1448, bullet: 1382 },
  { month: 'Nov', rapid: 1535, blitz: 1470, bullet: 1405 },
  { month: 'Dec', rapid: 1562, blitz: 1495, bullet: 1428 }
]

const recentGames = [
  { id: 1, opp: 'Alex Morgan', result: 'W', rating: '+12', mode: 'Rapid', date: 'Today' },
  { id: 2, opp: 'Mika Tanaka', result: 'L', rating: '-8', mode: 'Blitz', date: 'Yesterday' },
  { id: 3, opp: 'Diego Silva', result: 'D', rating: '+2', mode: 'Rapid', date: '2 days ago' },
  { id: 4, opp: 'Hana Kim', result: 'W', rating: '+15', mode: 'Bullet', date: '3 days ago' }
]

const openings = [
  { name: 'Sicilian Defense', games: 42, win: 52, draw: 24, loss: 24 },
  { name: 'Ruy Lopez', games: 38, win: 47, draw: 31, loss: 22 },
  { name: "Queen's Gambit", games: 29, win: 41, draw: 34, loss: 25 },
  { name: "King's Indian", games: 21, win: 57, draw: 19, loss: 24 }
]

function InsightsPage() {
  const navigate = useNavigate()
  const [tab, setTab] = useState<'overview'|'ratings'|'games'|'openings'|'stats'>('overview')

  const maxR = Math.max(...ratingHistory.map(r => Math.max(r.rapid, r.blitz, r.bullet)))

  return (
    <div className="cx-pf-page cx-insights-page">
      <header className="cx-pf-header">
        <button className="cx-pf-back" onClick={() => navigate('/more')} aria-label="Back"><ArrowLeft size={18}/></button>
        <div className="cx-pf-title">
          <span className="cx-pf-title-icon"><Lightbulb size={18}/></span>
          <div><span className="cx-pf-eyebrow">ACCOUNT INSIGHTS</span><h1>Insights</h1></div>
        </div>
        <button className="cx-pf-home-btn" onClick={() => navigate('/home')}>Home</button>
      </header>

      <div className="cx-pf-hero">
        <div className="cx-pf-hero-card"><span className="cx-pf-overline">RAPID RATING</span><strong className="cx-pf-hero-value">1562</strong><small>+27 this month</small></div>
        <div className="cx-pf-hero-card"><span className="cx-pf-overline">GAMES PLAYED</span><strong className="cx-pf-hero-value">312</strong><small>Across all modes</small></div>
        <div className="cx-pf-hero-card"><span className="cx-pf-overline">WIN RATE</span><strong className="cx-pf-hero-value">54%</strong><small>168 wins · 92 losses</small></div>
        <div className="cx-pf-hero-card"><span className="cx-pf-overline">BEST STREAK</span><strong className="cx-pf-hero-value">9</strong><small>Consecutive wins</small></div>
      </div>

      <div className="cx-pf-body">
        <div className="cx-pf-tabs" style={{marginBottom:16}}>
          {(['overview','ratings','games','openings','stats'] as const).map(t => (
            <button key={t} className={`cx-pf-tab ${tab===t?'active':''}`} onClick={() => setTab(t)}>{t.charAt(0).toUpperCase()+t.slice(1)}</button>
          ))}
        </div>

        {tab === 'overview' && (
          <div className="cx-pf-grid">
            <section className="cx-pf-panel">
              <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">RATING TREND</span><h3>6-month progress</h3></div><TrendingUp size={17}/></div>
              <div className="cx-pf-chart">
                {ratingHistory.map(r => (
                  <div key={r.month} className="cx-pf-chart-col">
                    <div className="cx-pf-chart-bars">
                      <span style={{height:`${(r.rapid/maxR)*100}%`,background:'#d9b45b'}} title={`Rapid ${r.rapid}`}/>
                      <span style={{height:`${(r.blitz/maxR)*100}%`,background:'#7c6cf0'}} title={`Blitz ${r.blitz}`}/>
                      <span style={{height:`${(r.bullet/maxR)*100}%`,background:'#4ade80'}} title={`Bullet ${r.bullet}`}/>
                    </div>
                    <span className="cx-pf-chart-label">{r.month}</span>
                  </div>
                ))}
              </div>
              <div className="cx-pf-legend">
                <span><i style={{background:'#d9b45b'}}/>Rapid</span>
                <span><i style={{background:'#7c6cf0'}}/>Blitz</span>
                <span><i style={{background:'#4ade80'}}/>Bullet</span>
              </div>
            </section>
            <aside className="cx-pf-side">
              <section className="cx-pf-panel">
                <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">RECENT GAMES</span><h3>Latest results</h3></div><Clock3 size={17}/></div>
                <div className="cx-pf-list">
                  {recentGames.map(g => (
                    <article className="cx-pf-row" key={g.id}>
                      <span className={`cx-pf-result ${g.result==='W'?'win':g.result==='L'?'loss':'draw'}`}>{g.result}</span>
                      <div className="cx-pf-row-info"><strong>vs {g.opp}</strong><small>{g.mode} · {g.date}</small></div>
                      <span className="cx-pf-badge subtle">{g.rating}</span>
                    </article>
                  ))}
                </div>
              </section>
            </aside>
          </div>
        )}

        {tab === 'ratings' && (
          <div className="cx-pf-grid">
            <section className="cx-pf-panel">
              <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">RATINGS</span><h3>Current ratings</h3></div><Medal size={17}/></div>
              <div className="cx-pf-side-stats" style={{gridTemplateColumns:'repeat(3,1fr)'}}>
                <div><strong>1562</strong><span>Rapid</span></div>
                <div><strong>1495</strong><span>Blitz</span></div>
                <div><strong>1428</strong><span>Bullet</span></div>
              </div>
              <div className="cx-pf-list" style={{marginTop:14}}>
                {[
                  {mode:'Rapid',peak:1580,current:1562,games:124},
                  {mode:'Blitz',peak:1510,current:1495,games:98},
                  {mode:'Bullet',peak:1440,current:1428,games:90}
                ].map(r => (
                  <article className="cx-pf-row" key={r.mode}>
                    <span className="cx-pf-room-icon"><Zap size={15}/></span>
                    <div className="cx-pf-row-info"><strong>{r.mode}</strong><small>{r.games} games</small></div>
                    <div className="cx-pf-row-tags"><span className="cx-pf-badge">Peak {r.peak}</span><span className="cx-pf-badge subtle">Now {r.current}</span></div>
                  </article>
                ))}
              </div>
            </section>
            <aside className="cx-pf-side">
              <section className="cx-pf-panel">
                <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">PERFORMANCE</span><h3>Best results</h3></div><Star size={17}/></div>
                <ul className="cx-pf-tip-list">
                  <li>Highest rating: 1580 (Rapid)</li>
                  <li>Best win streak: 9 games</li>
                  <li>Favorite time control: 10+0</li>
                  <li>Most played opening: Sicilian</li>
                </ul>
              </section>
            </aside>
          </div>
        )}

        {tab === 'games' && (
          <div className="cx-pf-grid">
            <section className="cx-pf-panel">
              <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">GAMES</span><h3>Game history summary</h3></div><Users size={17}/></div>
              <div className="cx-pf-list">
                {recentGames.map(g => (
                  <article className="cx-pf-row" key={g.id}>
                    <span className={`cx-pf-result ${g.result==='W'?'win':g.result==='L'?'loss':'draw'}`}>{g.result}</span>
                    <div className="cx-pf-row-info"><strong>vs {g.opp}</strong><small>{g.mode} · {g.date}</small></div>
                    <span className="cx-pf-badge subtle">{g.rating}</span>
                  </article>
                ))}
              </div>
            </section>
            <aside className="cx-pf-side">
              <section className="cx-pf-panel">
                <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">STATS</span><h3>Totals</h3></div><BarChart3 size={17}/></div>
                <div className="cx-pf-side-stats">
                  <div><strong>312</strong><span>Games</span></div>
                  <div><strong>168</strong><span>Wins</span></div>
                  <div><strong>92</strong><span>Losses</span></div>
                  <div><strong>52</strong><span>Draws</span></div>
                </div>
              </section>
            </aside>
          </div>
        )}

        {tab === 'openings' && (
          <div className="cx-pf-grid">
            <section className="cx-pf-panel">
              <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">OPENINGS</span><h3>Your opening performance</h3></div><Brain size={17}/></div>
              <div className="cx-pf-list">
                {openings.map(o => (
                  <article className="cx-pf-row" key={o.name}>
                    <span className="cx-pf-room-icon"><Target size={15}/></span>
                    <div className="cx-pf-row-info"><strong>{o.name}</strong><small>{o.games} games</small></div>
                    <div className="cx-pf-row-tags">
                      <span className="cx-pf-badge">{o.win}% W</span>
                      <span className="cx-pf-badge subtle">{o.draw}% D</span>
                      <span className="cx-pf-badge subtle">{o.loss}% L</span>
                    </div>
                    <div className="cx-pf-progress-bar" style={{width:90}}><div className="cx-pf-progress-fill" style={{width:`${o.win}%`}}/></div>
                  </article>
                ))}
              </div>
            </section>
            <aside className="cx-pf-side">
              <section className="cx-pf-panel">
                <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">TIP</span><h3>Improvement</h3></div><Lightbulb size={17}/></div>
                <p className="cx-pf-side-text">Your King's Indian has the highest win rate. Consider playing it more often.</p>
              </section>
            </aside>
          </div>
        )}

        {tab === 'stats' && (
          <div className="cx-pf-grid">
            <section className="cx-pf-panel">
              <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">STATS</span><h3>Detailed statistics</h3></div><BarChart3 size={17}/></div>
              <div className="cx-pf-side-stats" style={{gridTemplateColumns:'repeat(4,1fr)'}}>
                <div><strong>54%</strong><span>Win rate</span></div>
                <div><strong>1240</strong><span>Avg game</span></div>
                <div><strong>42</strong><span>Accuracy</span></div>
                <div><strong>9</strong><span>Best streak</span></div>
              </div>
              <div className="cx-pf-list" style={{marginTop:14}}>
                {[
                  {label:'Avg moves per game',value:'42'},
                  {label:'Avg game length',value:'12 min'},
                  {label:'Favorite opening',value:'Sicilian'},
                  {label:'Most active day',value:'Saturday'},
                  {label:'Total play time',value:'62 hrs'}
                ].map(s => (
                  <article className="cx-pf-row" key={s.label}>
                    <div className="cx-pf-row-info"><strong>{s.label}</strong></div>
                    <span className="cx-pf-badge">{s.value}</span>
                  </article>
                ))}
              </div>
            </section>
            <aside className="cx-pf-side">
              <section className="cx-pf-panel">
                <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">ACCOUNT</span><h3>Profile summary</h3></div><Users size={17}/></div>
                <p className="cx-pf-side-text">Member since Jan 2024. 312 games played. 4 achievements unlocked.</p>
              </section>
            </aside>
          </div>
        )}
      </div>
    </div>
  )
}

export default InsightsPage
