import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft, Compass, Database, Globe, Play, Search, Star
} from 'lucide-react'
import '../../../play/frontend/styles/PlayFeaturesPage.css'
import '../styles/ExplorerPage.css'

const openings = [
  { eco: 'B96', name: 'Sicilian Defense: Najdorf', moves: '1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6', games: 42180, win: 38, draw: 31, loss: 31 },
  { eco: 'C92', name: 'Ruy Lopez: Closed', moves: '1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7', games: 38920, win: 41, draw: 33, loss: 26 },
  { eco: 'D37', name: "Queen's Gambit Declined", moves: '1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Nf3 Be7', games: 35410, win: 39, draw: 36, loss: 25 },
  { eco: 'E97', name: "King's Indian Defense", moves: '1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6', games: 29870, win: 42, draw: 28, loss: 30 },
  { eco: 'A00', name: "Réti Opening", moves: '1.Nf3 d5 2.g3', games: 18760, win: 36, draw: 34, loss: 30 },
  { eco: 'C50', name: 'Italian Game', moves: '1.e4 e5 2.Nf3 Nc6 3.Bc4', games: 27340, win: 40, draw: 32, loss: 28 }
]

const recentGames = [
  { id: 1, white: 'Carlsen', black: 'Nakamura', result: '1-0', year: 2024, event: 'Speed Chess' },
  { id: 2, white: 'Firouzja', black: 'Ding', result: '1/2-1/2', year: 2023, event: 'Candidates' },
  { id: 3, white: 'Giri', black: 'Rapport', result: '0-1', year: 2023, event: 'Grand Prix' }
]

const pieceGlyphs: Record<string,string> = { r:'♜',n:'♞',b:'♝',q:'♛',k:'♚',p:'♟',R:'♖',N:'♘',B:'♗',Q:'♕',K:'♔',P:'♙' }
const boardRows = ['rnbqkbnr','pppppppp','........','........','........','........','PPPPPPPP','RNBQKBNR']

function ExplorerPage() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [message, setMessage] = useState('')
  const [selected, setSelected] = useState(openings[0])
  const [tab, setTab] = useState<'moves'|'games'|'stats'>('moves')

  const filtered = useMemo(() => openings.filter(o => o.name.toLowerCase().includes(query.toLowerCase()) || o.eco.toLowerCase().includes(query.toLowerCase())), [query])

  return (
    <div className="cx-pf-page cx-explorer-page">
      <header className="cx-pf-header">
        <button className="cx-pf-back" onClick={() => navigate('/more')} aria-label="Back"><ArrowLeft size={18}/></button>
        <div className="cx-pf-title">
          <span className="cx-pf-title-icon"><Compass size={18}/></span>
          <div><span className="cx-pf-eyebrow">OPENING EXPLORER</span><h1>Explorer</h1></div>
        </div>
        <button className="cx-pf-home-btn" onClick={() => navigate('/home')}>Home</button>
      </header>

      <div className="cx-pf-body">
        <div className="cx-pf-grid">
          <section className="cx-pf-panel">
            <div className="cx-pf-panel-head">
              <div><span className="cx-pf-overline">POSITION</span><h3>Analysis board</h3></div>
              <div className="cx-pf-search"><Search size={14}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search opening or ECO…" aria-label="Search openings"/></div>
            </div>
            <div className="cx-pf-board" role="img" aria-label="Explorer chess board">
              {boardRows.flatMap((row,r) => row.split('').map((char,c) => (
                <span key={`${r}-${c}`} className={(r+c)%2===0?'light':'dark'}>{pieceGlyphs[char]??''}</span>
              )))}
            </div>
            <p className="cx-pf-note" style={{marginTop:10}}>Click a move on the right to update the board. Database covers 2M+ master games.</p>
          </section>

          <aside className="cx-pf-side">
            <section className="cx-pf-panel">
              <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">OPENINGS</span><h3>Database</h3></div><Database size={17}/></div>
              <div className="cx-pf-tabs" style={{marginBottom:10}}>
                {(['moves','games','stats'] as const).map(t => (
                  <button key={t} className={`cx-pf-tab ${tab===t?'active':''}`} onClick={() => setTab(t)}>{t.charAt(0).toUpperCase()+t.slice(1)}</button>
                ))}
              </div>
              {tab === 'moves' && (
                <div className="cx-pf-list">
                  {filtered.map(o => (
                    <button key={o.eco} className={`cx-pf-row ${selected.eco===o.eco?'cx-pf-selected':''}`} onClick={() => setSelected(o)} style={{cursor:'pointer',width:'100%'}}>
                      <span className="cx-pf-badge">{o.eco}</span>
                      <div className="cx-pf-row-info"><strong>{o.name}</strong><small>{o.moves}</small></div>
                      <div className="cx-pf-row-tags"><span className="cx-pf-badge subtle">{o.games.toLocaleString()} games</span></div>
                    </button>
                  ))}
                </div>
              )}
              {tab === 'games' && (
                <div className="cx-pf-list">
                  {recentGames.map(g => (
                    <article className="cx-pf-row" key={g.id}>
                      <span className="cx-pf-room-icon"><Globe size={15}/></span>
                      <div className="cx-pf-row-info"><strong>{g.white} vs {g.black}</strong><small>{g.event} · {g.year}</small></div>
                      <span className="cx-pf-badge">{g.result}</span>
                    </article>
                  ))}
                </div>
              )}
              {tab === 'stats' && (
                <div className="cx-pf-side-stats">
                  <div><strong>{selected.win}%</strong><span>White win</span></div>
                  <div><strong>{selected.draw}%</strong><span>Draw</span></div>
                  <div><strong>{selected.loss}%</strong><span>Black win</span></div>
                </div>
              )}
            </section>

            <section className="cx-pf-panel">
              <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">SELECTED</span><h3>{selected.name}</h3></div><Star size={17}/></div>
              <p className="cx-pf-side-text"><strong>ECO {selected.eco}</strong></p>
              <p className="cx-pf-note" style={{fontFamily:'monospace'}}>{selected.moves}</p>
              <div className="cx-pf-side-stats" style={{marginTop:12}}>
                <div><strong>{selected.games.toLocaleString()}</strong><span>Games</span></div>
                <div><strong>{selected.win}%</strong><span>Win</span></div>
                <div><strong>{selected.draw}%</strong><span>Draw</span></div>
              </div>
              <button className="cx-pf-btn cx-pf-btn-block" style={{marginTop:12}} onClick={() => setMessage(`Loaded ${selected.name} into analysis board.`)}><Play size={14}/> Explore moves</button>
              {message && <p className="cx-pf-note" style={{marginTop:10}}>{message}</p>}
            </section>
          </aside>
        </div>
      </div>
    </div>
  )
}

export default ExplorerPage
