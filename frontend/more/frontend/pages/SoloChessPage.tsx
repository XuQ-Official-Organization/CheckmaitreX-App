import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft, BarChart3, Crown, Play, RotateCcw, Settings, Trophy, User
} from 'lucide-react'
import '../../../play/frontend/styles/PlayFeaturesPage.css'
import '../styles/SoloChessPage.css'

const levels = [
  { id: 1, name: 'Beginner', rating: 800, desc: 'Perfect for new players' },
  { id: 2, name: 'Casual', rating: 1200, desc: 'For club players' },
  { id: 3, name: 'Intermediate', rating: 1600, desc: 'Challenging puzzles' },
  { id: 4, name: 'Advanced', rating: 2000, desc: 'Strong opponent' },
  { id: 5, name: 'Master', rating: 2400, desc: 'For experts only' }
]

const pieceGlyphs: Record<string,string> = { r:'♜',n:'♞',b:'♝',q:'♛',k:'♚',p:'♟',R:'♖',N:'♘',B:'♗',Q:'♕',K:'♔',P:'♙' }
const boardRows = ['rnbqkbnr','pppppppp','........','........','........','........','PPPPPPPP','RNBQKBNR']

function SoloChessPage() {
  const navigate = useNavigate()
  const [level, setLevel] = useState(levels[1])
  const [started, setStarted] = useState(false)
  const [message, setMessage] = useState('')

  return (
    <div className="cx-pf-page cx-solo-page">
      <header className="cx-pf-header">
        <button className="cx-pf-back" onClick={() => navigate('/more')} aria-label="Back"><ArrowLeft size={18}/></button>
        <div className="cx-pf-title">
          <span className="cx-pf-title-icon"><User size={18}/></span>
          <div><span className="cx-pf-eyebrow">SOLO CHESS</span><h1>Solo Chess</h1></div>
        </div>
        <button className="cx-pf-home-btn" onClick={() => navigate('/home')}>Home</button>
      </header>

      <div className="cx-pf-hero">
        <div className="cx-pf-hero-card"><span className="cx-pf-overline">GAMES PLAYED</span><strong className="cx-pf-hero-value">87</strong><small>Solo sessions</small></div>
        <div className="cx-pf-hero-card"><span className="cx-pf-overline">BEST SCORE</span><strong className="cx-pf-hero-value">2,450</strong><small>Points</small></div>
        <div className="cx-pf-hero-card"><span className="cx-pf-overline">CURRENT LEVEL</span><strong className="cx-pf-hero-value">{level.name}</strong><small>Rating {level.rating}</small></div>
      </div>

      <div className="cx-pf-body">
        <div className="cx-pf-grid">
          <section className="cx-pf-panel">
            <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">BOARD</span><h3>Solo challenge</h3></div><Play size={17}/></div>
            <div className="cx-pf-board" role="img" aria-label="Solo chess board">
              {boardRows.flatMap((row,r) => row.split('').map((char,c) => (
                <span key={`${r}-${c}`} className={(r+c)%2===0?'light':'dark'}>{pieceGlyphs[char]??''}</span>
              )))}
            </div>
            <p className="cx-pf-note" style={{marginTop:10}}>Play against yourself. Track your moves, accuracy and time. No opponent, just you and the board.</p>
            <div style={{marginTop:12,display:'flex',gap:8,justifyContent:'center'}}>
              {!started ? <button className="cx-pf-btn" onClick={() => {setStarted(true); setMessage('Solo game started.')}}><Play size={14}/> Start game</button> : <button className="cx-pf-btn" onClick={() => {setStarted(false); setMessage('Game ended.')}}><RotateCcw size={14}/> End game</button>}
            </div>
            {message && <p className="cx-pf-note" style={{marginTop:10,textAlign:'center'}}>{message}</p>}
          </section>

          <aside className="cx-pf-side">
            <section className="cx-pf-panel">
              <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">DIFFICULTY</span><h3>Select level</h3></div><Settings size={17}/></div>
              <div className="cx-pf-list">
                {levels.map(l => (
                  <button key={l.id} className={`cx-pf-row ${level.id===l.id?'cx-pf-selected':''}`} onClick={() => setLevel(l)} style={{cursor:'pointer',width:'100%'}}>
                    <span className="cx-pf-room-icon"><Crown size={15}/></span>
                    <div className="cx-pf-row-info"><strong>{l.name}</strong><small>{l.desc}</small></div>
                    <span className="cx-pf-badge subtle">{l.rating}</span>
                  </button>
                ))}
              </div>
            </section>
            <section className="cx-pf-panel">
              <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">STATS</span><h3>This session</h3></div><BarChart3 size={17}/></div>
              <div className="cx-pf-side-stats">
                <div><strong>0</strong><span>Moves</span></div>
                <div><strong>0</strong><span>Accuracy</span></div>
                <div><strong>0:00</strong><span>Time</span></div>
              </div>
            </section>
            <section className="cx-pf-panel">
              <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">LEADERBOARD</span><h3>Top solo players</h3></div><Trophy size={17}/></div>
              <ul className="cx-pf-tip-list">
                <li>1. You — 2,450 pts</li>
                <li>2. Alex M. — 2,120 pts</li>
                <li>3. Mika T. — 1,980 pts</li>
              </ul>
            </section>
          </aside>
        </div>
      </div>
    </div>
  )
}

export default SoloChessPage
