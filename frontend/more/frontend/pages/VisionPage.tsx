import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft, Eye, Grid3X3, Play, RotateCcw, Sparkles, Target, Trophy, Zap
} from 'lucide-react'
import '../../../play/frontend/styles/PlayFeaturesPage.css'
import '../styles/VisionPage.css'

const modes = [
  { id: 'coords', label: 'Coordinates', desc: 'Name the square', icon: Grid3X3 },
  { id: 'moves', label: 'Moves', desc: 'Find the move', icon: Zap },
  { id: 'both', label: 'Coordinates & Moves', desc: 'Combined challenge', icon: Target }
]

const squares = ['a1','b2','c3','d4','e5','f6','g7','h8','a8','h1']

function VisionPage() {
  const navigate = useNavigate()
  const [mode, setMode] = useState<'coords'|'moves'|'both'>('coords')
  const [running, setRunning] = useState(false)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [timeLeft, setTimeLeft] = useState(60)
  const [current, setCurrent] = useState(squares[0])
  const [input, setInput] = useState('')
  const [message, setMessage] = useState('')

  const start = () => {
    setRunning(true); setScore(0); setStreak(0); setTimeLeft(60); setCurrent(squares[Math.floor(Math.random()*squares.length)]); setInput(''); setMessage('Game started!')
  }
  const submit = () => {
    if (!running) return
    if (input.toLowerCase() === current) { setScore(s=>s+10); setStreak(s=>s+1); setMessage('Correct! +10') }
    else { setStreak(0); setMessage(`Wrong. It was ${current}.`) }
    setCurrent(squares[Math.floor(Math.random()*squares.length)]); setInput('')
  }

  return (
    <div className="cx-pf-page cx-vision-page">
      <header className="cx-pf-header">
        <button className="cx-pf-back" onClick={() => navigate('/more')} aria-label="Back"><ArrowLeft size={18}/></button>
        <div className="cx-pf-title">
          <span className="cx-pf-title-icon"><Eye size={18}/></span>
          <div><span className="cx-pf-eyebrow">BOARD VISION</span><h1>Vision</h1></div>
        </div>
        <button className="cx-pf-home-btn" onClick={() => navigate('/home')}>Home</button>
      </header>

      <div className="cx-pf-hero">
        <div className="cx-pf-hero-card"><span className="cx-pf-overline">SCORE</span><strong className="cx-pf-hero-value">{score}</strong><small>Current round</small></div>
        <div className="cx-pf-hero-card"><span className="cx-pf-overline">STREAK</span><strong className="cx-pf-hero-value">{streak}</strong><small>Consecutive correct</small></div>
        <div className="cx-pf-hero-card"><span className="cx-pf-overline">TIME</span><strong className="cx-pf-hero-value">{timeLeft}s</strong><small>Remaining</small></div>
        <div className="cx-pf-hero-card"><span className="cx-pf-overline">BEST</span><strong className="cx-pf-hero-value">320</strong><small>Personal best</small></div>
      </div>

      <div className="cx-pf-body">
        <div className="cx-pf-chips" style={{marginBottom:16}}>
          {modes.map(m => {
            const Icon = m.icon
            return <button key={m.id} className={`cx-pf-chip ${mode===m.id?'active':''}`} onClick={() => setMode(m.id as any)}><Icon size={13}/> {m.label}</button>
          })}
        </div>

        <div className="cx-pf-grid">
          <section className="cx-pf-panel">
            <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">CHALLENGE</span><h3>{modes.find(m=>m.id===mode)!.label}</h3></div><Target size={17}/></div>
            <div className="cx-pf-drill" style={{textAlign:'center',padding:30}}>
              <div style={{fontSize:48,fontWeight:800,color:'var(--cx-gold)',marginBottom:12}}>{current}</div>
              <p className="cx-pf-note">{mode==='coords'?'Type the square name (e.g. e4).':mode==='moves'?'Find the correct move for this position.':'Combine coordinates and move recognition.'}</p>
              <div className="cx-pf-form-row" style={{marginTop:16,justifyContent:'center'}}>
                <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==='Enter'&&submit()} placeholder="Enter square…" aria-label="Answer" style={{maxWidth:200}}/>
                <button className="cx-pf-btn" onClick={submit} disabled={!running}>Submit</button>
              </div>
              {message && <p className="cx-pf-note" style={{marginTop:10}}>{message}</p>}
              <div style={{marginTop:16,display:'flex',gap:8,justifyContent:'center'}}>
                {!running ? <button className="cx-pf-btn" onClick={start}><Play size={14}/> Start</button> : <button className="cx-pf-btn" onClick={() => setRunning(false)}><RotateCcw size={14}/> Stop</button>}
              </div>
            </div>
          </section>

          <aside className="cx-pf-side">
            <section className="cx-pf-panel">
              <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">MODES</span><h3>Training modes</h3></div><Eye size={17}/></div>
              <div className="cx-pf-list">
                {modes.map(m => {
                  const Icon = m.icon
                  return (
                    <button key={m.id} className={`cx-pf-row ${mode===m.id?'cx-pf-selected':''}`} onClick={() => setMode(m.id as any)} style={{cursor:'pointer',width:'100%'}}>
                      <span className="cx-pf-room-icon"><Icon size={15}/></span>
                      <div className="cx-pf-row-info"><strong>{m.label}</strong><small>{m.desc}</small></div>
                    </button>
                  )
                })}
              </div>
            </section>
            <section className="cx-pf-panel">
              <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">LEADERBOARD</span><h3>Top players</h3></div><Trophy size={17}/></div>
              <ul className="cx-pf-tip-list">
                <li>1. You — 320 pts</li>
                <li>2. Alex M. — 298 pts</li>
                <li>3. Mika T. — 275 pts</li>
              </ul>
            </section>
            <section className="cx-pf-panel">
              <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">TIPS</span><h3>Improve vision</h3></div><Sparkles size={17}/></div>
              <ul className="cx-pf-tip-list">
                <li>Practice daily for 5 minutes.</li>
                <li>Focus on one color at a time.</li>
                <li>Use the keyboard for faster input.</li>
              </ul>
            </section>
          </aside>
        </div>
      </div>
    </div>
  )
}

export default VisionPage
