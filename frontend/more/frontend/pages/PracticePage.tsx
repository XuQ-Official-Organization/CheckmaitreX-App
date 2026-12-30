import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft, Brain, CheckCircle2, GraduationCap, Play, RotateCcw, Sparkles, Target, Trophy
} from 'lucide-react'
import '../../../play/frontend/styles/PlayFeaturesPage.css'
import '../styles/PracticePage.css'

const drills = [
  { id: 1, title: 'Fork Tactics', category: 'Tactics', difficulty: 'Beginner', progress: 68, total: 20, done: 14, xp: 120 },
  { id: 2, title: 'Pin & Skewer', category: 'Tactics', difficulty: 'Intermediate', progress: 42, total: 15, done: 6, xp: 90 },
  { id: 3, title: 'Back Rank Mate', category: 'Checkmate', difficulty: 'Beginner', progress: 90, total: 10, done: 9, xp: 80 },
  { id: 4, title: 'Rook Endgames', category: 'Endgame', difficulty: 'Advanced', progress: 25, total: 12, done: 3, xp: 150 },
  { id: 5, title: 'Opposition', category: 'Endgame', difficulty: 'Intermediate', progress: 55, total: 8, done: 4, xp: 70 },
  { id: 6, title: 'Pawn Promotion', category: 'Endgame', difficulty: 'Beginner', progress: 100, total: 6, done: 6, xp: 60 }
]

const categories = ['All','Tactics','Endgame','Checkmate','Openings']

function PracticePage() {
  const navigate = useNavigate()
  const [cat, setCat] = useState('All')
  const [active, setActive] = useState<number | null>(null)
  const [message, setMessage] = useState('')

  const filtered = drills.filter(d => cat === 'All' || d.category === cat)

  return (
    <div className="cx-pf-page cx-practice-page">
      <header className="cx-pf-header">
        <button className="cx-pf-back" onClick={() => navigate('/more')} aria-label="Back"><ArrowLeft size={18}/></button>
        <div className="cx-pf-title">
          <span className="cx-pf-title-icon"><GraduationCap size={18}/></span>
          <div><span className="cx-pf-eyebrow">TRAINING GROUND</span><h1>Practice</h1></div>
        </div>
        <button className="cx-pf-home-btn" onClick={() => navigate('/home')}>Home</button>
      </header>

      <div className="cx-pf-hero">
        <div className="cx-pf-hero-card">
          <span className="cx-pf-overline">DAILY STREAK</span>
          <strong className="cx-pf-hero-value">7 days</strong>
          <small>Keep practicing to maintain your streak.</small>
        </div>
        <div className="cx-pf-hero-card">
          <span className="cx-pf-overline">TOTAL XP</span>
          <strong className="cx-pf-hero-value">1,240</strong>
          <small>Earned from drills.</small>
        </div>
        <div className="cx-pf-hero-card">
          <span className="cx-pf-overline">DRILLS DONE</span>
          <strong className="cx-pf-hero-value">42 / 60</strong>
          <small>Across all categories.</small>
        </div>
      </div>

      <div className="cx-pf-body">
        <div className="cx-pf-chips" style={{marginBottom:16}}>
          {categories.map(c => <button key={c} className={`cx-pf-chip ${cat===c?'active':''}`} onClick={() => setCat(c)}>{c}</button>)}
        </div>

        <div className="cx-pf-grid">
          <section className="cx-pf-panel">
            <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">DRILLS</span><h3>Available exercises</h3></div><Target size={17}/></div>
            <div className="cx-pf-list">
              {filtered.map(d => (
                <article className={`cx-pf-row ${active===d.id?'cx-pf-selected':''}`} key={d.id} onClick={() => setActive(d.id)} style={{cursor:'pointer'}}>
                  <span className="cx-pf-room-icon"><Brain size={15}/></span>
                  <div className="cx-pf-row-info"><strong>{d.title}</strong><small>{d.category} · {d.difficulty}</small></div>
                  <div className="cx-pf-row-tags">
                    <span className="cx-pf-badge">{d.done}/{d.total}</span>
                    <span className="cx-pf-badge subtle">{d.xp} XP</span>
                  </div>
                  <div className="cx-pf-progress-bar" style={{width:80}}><div className="cx-pf-progress-fill" style={{width:`${d.progress}%`}}/></div>
                </article>
              ))}
            </div>
          </section>

          <aside className="cx-pf-side">
            <section className="cx-pf-panel">
              <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">SELECTED DRILL</span><h3>{active ? drills.find(d=>d.id===active)!.title : 'Choose a drill'}</h3></div><Play size={17}/></div>
              {active ? (() => {
                const d = drills.find(x=>x.id===active)!
                return (
                  <div>
                    <p className="cx-pf-side-text">{d.category} · {d.difficulty}</p>
                    <p className="cx-pf-side-text">Progress: {d.done}/{d.total} ({d.progress}%)</p>
                    <div className="cx-pf-progress-bar" style={{marginTop:8}}><div className="cx-pf-progress-fill" style={{width:`${d.progress}%`}}/></div>
                    <button className="cx-pf-btn cx-pf-btn-block" style={{marginTop:14}} onClick={() => setMessage(`Started drill: ${d.title}`)}><Play size={14}/> Start drill</button>
                    <button className="cx-pf-btn cx-pf-btn-block" style={{marginTop:8}} onClick={() => setMessage(`Reset drill: ${d.title}`)}><RotateCcw size={14}/> Reset progress</button>
                  </div>
                )
              })() : <p className="cx-pf-side-text">Select a drill from the list to start practicing.</p>}
              {message && <p className="cx-pf-note" style={{marginTop:10}}>{message}</p>}
            </section>

            <section className="cx-pf-panel">
              <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">REWARDS</span><h3>Recent achievements</h3></div><Trophy size={17}/></div>
              <ul className="cx-pf-tip-list">
                <li><CheckCircle2 size={13} style={{color:'#4ade80'}}/> Fork Master — 7 day streak</li>
                <li><CheckCircle2 size={13} style={{color:'#4ade80'}}/> Endgame Novice — 5 drills done</li>
                <li><Sparkles size={13} style={{color:'var(--cx-gold)'}}/> Next: Checkmate Expert</li>
              </ul>
            </section>
          </aside>
        </div>
      </div>
    </div>
  )
}

export default PracticePage
