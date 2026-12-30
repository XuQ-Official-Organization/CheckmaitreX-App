import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Activity,
  Archive,
  ArrowLeft,
  BarChart3,
  Brain,
  Camera,
  ChevronRight,
  ClipboardPaste,
  Clock3,
  Download,
  FileText,
  History,
  Lightbulb,
  Play,
  Plus,
  Search,
  Settings,
  Star,
  Target,
  Upload,
  Zap
} from 'lucide-react'

import '../styles/PlayFeaturesPage.css'
import '../styles/AnalysisPage.css'

const recentAnalyses = [
  { id: 1, title: 'Sicilian Defense · Najdorf', result: '1-0', accuracy: 92, date: 'Today', moves: 46, opening: 'B96' },
  { id: 2, title: 'Ruy Lopez · Closed', result: '1/2-1/2', accuracy: 88, date: 'Yesterday', moves: 62, opening: 'C92' },
  { id: 3, title: 'Queen\'s Gambit Declined', result: '0-1', accuracy: 79, date: '2 days ago', moves: 38, opening: 'D37' },
  { id: 4, title: 'King\'s Indian Defense', result: '1-0', accuracy: 95, date: '3 days ago', moves: 51, opening: 'E97' }
]

const gameHistory = [
  { id: 1, white: 'You', black: 'Alex Morgan', result: '1-0', time: '10+0', date: 'Today', pgn: '1. e4 e5 2. Nf3 Nc6 3. Bb5 a6' },
  { id: 2, white: 'Mika Tanaka', black: 'You', result: '0-1', time: '5+0', date: 'Yesterday', pgn: '1. d4 Nf6 2. c4 e6 3. Nc3 Bb4' },
  { id: 3, white: 'You', black: 'Diego Silva', result: '1/2-1/2', time: '15+10', date: '2 days ago', pgn: '1. Nf3 d5 2. g3 Nf6 3. Bg2' },
  { id: 4, white: 'Hana Kim', black: 'You', result: '1-0', time: '3+2', date: '3 days ago', pgn: '1. e4 c5 2. Nf3 d6 3. d4' }
]

const archives = [
  { id: 1, name: 'Opening Studies', count: 12, updated: 'Today' },
  { id: 2, name: 'Endgame Collection', count: 8, updated: 'Yesterday' },
  { id: 3, name: 'Tactical Puzzles', count: 24, updated: '3 days ago' },
  { id: 4, name: 'Master Games', count: 18, updated: '1 week ago' }
]

const sampleBoardRows = ['rnbqkbnr','pppppppp','........','........','........','........','PPPPPPPP','RNBQKBNR']
const pieceGlyphs: Record<string,string> = { r:'♜',n:'♞',b:'♝',q:'♛',k:'♚',p:'♟',R:'♖',N:'♘',B:'♗',Q:'♕',K:'♔',P:'♙' }

function AnalysisPage() {
  const navigate = useNavigate()
  const [tab, setTab] = useState<'board'|'paste'|'setup'|'history'|'recent'|'scan'|'select'|'archives'>('board')
  const [importText, setImportText] = useState('')
  const [importKind, setImportKind] = useState<'fen'|'pgn'>('fen')
  const [message, setMessage] = useState('')
  const [setupFen, setSetupFen] = useState('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1')
  const [selectedGame, setSelectedGame] = useState<number | null>(null)
  const [scanMode, setScanMode] = useState(false)

  const handleLoad = () => {
    if (!importText.trim()) { setMessage('Paste a FEN or PGN first.'); return }
    setMessage(importKind === 'fen' ? 'Position loaded from FEN.' : 'Game loaded from PGN.')
  }

  const handleNewAnalysis = () => {
    setImportText('')
    setMessage('New analysis started. Position reset to starting position.')
  }

  return (
    <div className="cx-pf-page cx-analysis-page">
      <header className="cx-pf-header">
        <button className="cx-pf-back" onClick={() => navigate('/more')} aria-label="Back"><ArrowLeft size={18}/></button>
        <div className="cx-pf-title">
          <span className="cx-pf-title-icon"><Activity size={18}/></span>
          <div>
            <span className="cx-pf-eyebrow">ANALYSIS STUDIO</span>
            <h1>Analysis</h1>
          </div>
        </div>
        <button className="cx-pf-home-btn" onClick={() => navigate('/home')}>Home</button>
      </header>

      <div className="cx-pf-tabs" role="tablist">
        {([
          ['board','Analysis Board',Brain],
          ['paste','Paste PGN/FEN',ClipboardPaste],
          ['setup','Setup Position',Settings],
          ['history','Game History',History],
          ['recent','Recent Analysis',Clock3],
          ['scan','Scan a Board',Camera],
          ['select','Select from History',FileText],
          ['archives','Analysis Archives',Archive],
        ] as const).map(([key,label,Icon]) => (
          <button key={key} role="tab" aria-selected={tab===key} className={`cx-pf-tab ${tab===key?'active':''}`} onClick={() => setTab(key)}>
            <Icon size={13}/> {label}
          </button>
        ))}
      </div>

      <div className="cx-pf-body">
        {tab === 'board' && (
          <div className="cx-pf-grid">
            <section className="cx-pf-panel">
              <div className="cx-pf-panel-head">
                <div><span className="cx-pf-overline">ANALYSIS BOARD</span><h3>Position analysis</h3></div>
                <button className="cx-pf-btn cx-pf-btn-sm" onClick={handleNewAnalysis}><Plus size={13}/> New Analysis</button>
              </div>
              <div className="cx-pf-board" role="img" aria-label="Analysis chess board">
                {sampleBoardRows.flatMap((row,r) => row.split('').map((char,c) => (
                  <span key={`${r}-${c}`} className={(r+c)%2===0?'light':'dark'}>{pieceGlyphs[char]??''}</span>
                )))}
              </div>
              <div className="cx-pf-viewer-side" style={{marginTop:12}}>
                <p className="cx-pf-note">Click squares to move pieces. Use Paste PGN/FEN to load a position. Material estimate: Level.</p>
              </div>
            </section>
            <aside className="cx-pf-side">
              <section className="cx-pf-panel">
                <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">QUICK ACTIONS</span><h3>Analysis tools</h3></div><Zap size={17}/></div>
                <div className="cx-pf-list">
                  {[
                    {label:'Paste PGN or FEN',icon:ClipboardPaste,action:()=>setTab('paste')},
                    {label:'Setup Position',icon:Settings,action:()=>setTab('setup')},
                    {label:'Scan a Board',icon:Camera,action:()=>setTab('scan')},
                    {label:'Select from History',icon:FileText,action:()=>setTab('select')},
                    {label:'New Analysis',icon:Plus,action:handleNewAnalysis},
                  ].map(a => {
                    const Icon=a.icon
                    return (
                      <button key={a.label} className="cx-pf-row" onClick={a.action} style={{cursor:'pointer',width:'100%'}}>
                        <span className="cx-pf-room-icon"><Icon size={15}/></span>
                        <div className="cx-pf-row-info"><strong>{a.label}</strong><small>Open tool</small></div>
                        <ChevronRight size={14}/>
                      </button>
                    )
                  })}
                </div>
              </section>
              <section className="cx-pf-panel">
                <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">RECENT</span><h3>Recent analyses</h3></div><Clock3 size={17}/></div>
                <ul className="cx-pf-room-list">
                  {recentAnalyses.slice(0,3).map(a => (
                    <li key={a.id}><div><strong>{a.title}</strong><small>{a.opening} · {a.moves} moves · {a.accuracy}% acc</small></div><span className="cx-pf-badge subtle">{a.result}</span></li>
                  ))}
                </ul>
              </section>
            </aside>
          </div>
        )}

        {tab === 'paste' && (
          <div className="cx-pf-grid">
            <section className="cx-pf-panel">
              <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">PASTE PGN OR FEN</span><h3>Load a position or game</h3></div><ClipboardPaste size={17}/></div>
              <div className="cx-pf-form-row" style={{marginBottom:10}}>
                <label>
                  <span className="cx-pf-overline">INPUT TYPE</span>
                  <select value={importKind} onChange={e=>setImportKind(e.target.value as 'fen'|'pgn')} aria-label="Input type">
                    <option value="fen">FEN position</option>
                    <option value="pgn">PGN game</option>
                  </select>
                </label>
              </div>
              <textarea className="glass-textarea" value={importText} onChange={e=>setImportText(e.target.value)} placeholder={importKind==='fen'?'Paste FEN here, e.g. rnbqkbnr/... w KQkq - 0 1':'Paste PGN here, e.g. 1. e4 e5 2. Nf3...'} aria-label="PGN or FEN input" style={{minHeight:160}}/>
              <div className="cx-pf-report-actions" style={{marginTop:12}}>
                <small>Paste a FEN position or a full PGN game. The board will update on load.</small>
                <button className="cx-pf-btn" onClick={handleLoad}><Upload size={14}/> Load {importKind.toUpperCase()}</button>
              </div>
              {message && <p className="cx-pf-note" style={{marginTop:10}}>{message}</p>}
            </section>
            <aside className="cx-pf-side">
              <section className="cx-pf-panel">
                <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">TIPS</span><h3>Loading positions</h3></div><Lightbulb size={17}/></div>
                <ul className="cx-pf-tip-list">
                  <li>Use FEN for a single position, PGN for a full game.</li>
                  <li>Export PGN from any finished game to analyze later.</li>
                  <li>Copy FEN from the board menu to share a position.</li>
                </ul>
              </section>
            </aside>
          </div>
        )}

        {tab === 'setup' && (
          <div className="cx-pf-grid">
            <section className="cx-pf-panel">
              <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">SETUP POSITION</span><h3>Build a position by hand</h3></div><Settings size={17}/></div>
              <div className="cx-pf-board" role="img" aria-label="Setup board">
                {sampleBoardRows.flatMap((row,r) => row.split('').map((char,c) => (
                  <span key={`${r}-${c}`} className={(r+c)%2===0?'light':'dark'}>{pieceGlyphs[char]??''}</span>
                )))}
              </div>
              <div className="cx-pf-form-row" style={{marginTop:14}}>
                <label><span className="cx-pf-overline">FEN</span><input value={setupFen} onChange={e=>setSetupFen(e.target.value)} aria-label="Setup FEN"/></label>
              </div>
              <div className="cx-pf-report-actions" style={{marginTop:12}}>
                <small>Edit the FEN or drag pieces on the board to set up any position.</small>
                <button className="cx-pf-btn" onClick={() => setMessage('Position set. Ready for analysis.')}><Play size={14}/> Start Analysis</button>
              </div>
              {message && <p className="cx-pf-note" style={{marginTop:10}}>{message}</p>}
            </section>
            <aside className="cx-pf-side">
              <section className="cx-pf-panel">
                <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">PIECE PALETTE</span><h3>Drag to board</h3></div><Target size={17}/></div>
                <div className="cx-pf-mode-grid">
                  {['♔','♕','♖','♗','♘','♙','♚','♛','♜','♝','♞','♟'].map((p,i) => (
                    <button key={i} className="cx-pf-mode-card" style={{alignItems:'center',justifyContent:'center',minHeight:44}}><span style={{fontSize:22}}>{p}</span></button>
                  ))}
                </div>
              </section>
            </aside>
          </div>
        )}

        {tab === 'history' && (
          <div className="cx-pf-grid">
            <section className="cx-pf-panel">
              <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">GAME HISTORY</span><h3>Your played games</h3></div><History size={17}/></div>
              <div className="cx-pf-list">
                {gameHistory.map(g => (
                  <article className="cx-pf-row" key={g.id}>
                    <div className="cx-pf-duel"><span className="cx-pf-avatar" style={{background:'#d9b45b'}}>W</span><span className="cx-pf-avatar" style={{background:'#7c6cf0',marginLeft:-10}}>B</span></div>
                    <div className="cx-pf-row-info"><strong>{g.white} vs {g.black}</strong><small>{g.time} · {g.date}</small></div>
                    <div className="cx-pf-row-tags"><span className="cx-pf-badge">{g.result}</span><span className="cx-pf-badge subtle">{g.time}</span></div>
                    <button className="cx-pf-btn cx-pf-btn-sm" onClick={() => { setImportText(g.pgn); setImportKind('pgn'); setTab('paste'); setMessage(`Loaded game: ${g.white} vs ${g.black}`) }}>Analyze</button>
                  </article>
                ))}
              </div>
            </section>
            <aside className="cx-pf-side">
              <section className="cx-pf-panel">
                <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">FILTERS</span><h3>Sort games</h3></div><Search size={17}/></div>
                <div className="cx-pf-chips">
                  {['All','Won','Lost','Draw'].map(f => <button key={f} className="cx-pf-chip">{f}</button>)}
                </div>
                <div className="cx-pf-chips" style={{marginTop:8}}>
                  {['Bullet','Blitz','Rapid','Classical'].map(f => <button key={f} className="cx-pf-chip subtle">{f}</button>)}
                </div>
              </section>
            </aside>
          </div>
        )}

        {tab === 'recent' && (
          <div className="cx-pf-grid">
            <section className="cx-pf-panel">
              <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">RECENT ANALYSIS</span><h3>Recently analyzed positions</h3></div><Clock3 size={17}/></div>
              <div className="cx-pf-list">
                {recentAnalyses.map(a => (
                  <article className="cx-pf-row" key={a.id}>
                    <span className="cx-pf-room-icon"><Brain size={15}/></span>
                    <div className="cx-pf-row-info"><strong>{a.title}</strong><small>{a.opening} · {a.moves} moves · {a.accuracy}% accuracy</small></div>
                    <div className="cx-pf-row-tags"><span className="cx-pf-badge">{a.result}</span><span className="cx-pf-badge subtle">{a.date}</span></div>
                    <button className="cx-pf-btn cx-pf-btn-sm" onClick={() => setMessage(`Opened analysis: ${a.title}`)}>Open</button>
                  </article>
                ))}
              </div>
            </section>
            <aside className="cx-pf-side">
              <section className="cx-pf-panel">
                <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">STATS</span><h3>Analysis overview</h3></div><BarChart3 size={17}/></div>
                <div className="cx-pf-side-stats">
                  <div><strong>4</strong><span>Recent</span></div>
                  <div><strong>89%</strong><span>Avg acc</span></div>
                  <div><strong>197</strong><span>Moves</span></div>
                </div>
              </section>
            </aside>
          </div>
        )}

        {tab === 'scan' && (
          <div className="cx-pf-grid">
            <section className="cx-pf-panel">
              <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">SCAN A BOARD</span><h3>Scan a physical board</h3></div><Camera size={17}/></div>
              <div className="cx-pf-drill" style={{textAlign:'center',padding:40}}>
                <Camera size={48} style={{color:'var(--cx-gold)',marginBottom:12}}/>
                <h4 style={{margin:'0 0 6px'}}>Point your camera at a board</h4>
                <p className="cx-pf-note">Capture a photo of a chessboard to analyze the position. Works with any standard board setup.</p>
                <button className="cx-pf-btn" style={{marginTop:16}} onClick={() => { setScanMode(!scanMode); setMessage(scanMode?'Camera closed.':'Camera opened. Align the board within the frame.') }}>
                  {scanMode ? 'Stop scanning' : 'Start scanning'}
                </button>
              </div>
              {scanMode && <p className="cx-pf-note" style={{marginTop:12,textAlign:'center'}}>Scanning… detected position: starting position. Tap to confirm.</p>}
              {message && <p className="cx-pf-note" style={{marginTop:10}}>{message}</p>}
            </section>
            <aside className="cx-pf-side">
              <section className="cx-pf-panel">
                <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">TIPS</span><h3>Better scans</h3></div><Lightbulb size={17}/></div>
                <ul className="cx-pf-tip-list">
                  <li>Use good lighting and a top-down angle.</li>
                  <li>Keep the whole board in frame.</li>
                  <li>Remove pieces from the board edges.</li>
                </ul>
              </section>
            </aside>
          </div>
        )}

        {tab === 'select' && (
          <div className="cx-pf-grid">
            <section className="cx-pf-panel">
              <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">SELECT FROM GAME HISTORY</span><h3>Choose a game to analyze</h3></div><FileText size={17}/></div>
              <div className="cx-pf-list">
                {gameHistory.map(g => (
                  <article className={`cx-pf-row ${selectedGame===g.id?'cx-pf-selected':''}`} key={g.id} onClick={() => setSelectedGame(g.id)} style={{cursor:'pointer'}}>
                    <div className="cx-pf-duel"><span className="cx-pf-avatar" style={{background:'#d9b45b'}}>W</span><span className="cx-pf-avatar" style={{background:'#7c6cf0',marginLeft:-10}}>B</span></div>
                    <div className="cx-pf-row-info"><strong>{g.white} vs {g.black}</strong><small>{g.time} · {g.date}</small></div>
                    <div className="cx-pf-row-tags"><span className="cx-pf-badge">{g.result}</span></div>
                    {selectedGame===g.id && <button className="cx-pf-btn cx-pf-btn-sm" onClick={(e)=>{e.stopPropagation(); setImportText(g.pgn); setImportKind('pgn'); setTab('paste'); setMessage(`Selected: ${g.white} vs ${g.black}`)}}>Analyze</button>}
                  </article>
                ))}
              </div>
            </section>
            <aside className="cx-pf-side">
              <section className="cx-pf-panel">
                <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">SELECTED</span><h3>Game details</h3></div><Star size={17}/></div>
                {selectedGame ? (() => {
                  const g = gameHistory.find(x=>x.id===selectedGame)!
                  return (
                    <div>
                      <p className="cx-pf-side-text"><strong>{g.white} vs {g.black}</strong></p>
                      <p className="cx-pf-side-text">{g.time} · {g.date} · {g.result}</p>
                      <p className="cx-pf-note" style={{fontFamily:'monospace'}}>{g.pgn}</p>
                      <button className="cx-pf-btn cx-pf-btn-block" style={{marginTop:12}} onClick={() => { setImportText(g.pgn); setImportKind('pgn'); setTab('paste') }}>Analyze this game</button>
                    </div>
                  )
                })() : <p className="cx-pf-side-text">Select a game from the list to view details.</p>}
              </section>
            </aside>
          </div>
        )}

        {tab === 'archives' && (
          <div className="cx-pf-grid">
            <section className="cx-pf-panel">
              <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">ANALYSIS ARCHIVES</span><h3>Saved analyses</h3></div><Archive size={17}/></div>
              <div className="cx-pf-list">
                {archives.map(a => (
                  <article className="cx-pf-row" key={a.id}>
                    <span className="cx-pf-room-icon"><Archive size={15}/></span>
                    <div className="cx-pf-row-info"><strong>{a.name}</strong><small>{a.count} analyses · updated {a.updated}</small></div>
                    <div className="cx-pf-row-tags"><span className="cx-pf-badge subtle">{a.count}</span></div>
                    <button className="cx-pf-btn-ghost cx-pf-btn-sm" onClick={() => setMessage(`Opened archive: ${a.name}`)}>Open</button>
                  </article>
                ))}
              </div>
              <button className="cx-pf-btn" style={{marginTop:12}} onClick={() => setMessage('New archive created.')}><Plus size={14}/> New archive</button>
            </section>
            <aside className="cx-pf-side">
              <section className="cx-pf-panel">
                <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">MANAGE</span><h3>Archive actions</h3></div><Settings size={17}/></div>
                <div className="cx-pf-list">
                  <button className="cx-pf-row" style={{cursor:'pointer',width:'100%'}} onClick={() => setMessage('Exported all archives.')}><Download size={14}/><div className="cx-pf-row-info"><strong>Export all</strong><small>Download as PGN</small></div></button>
                  <button className="cx-pf-row" style={{cursor:'pointer',width:'100%'}} onClick={() => setMessage('Imported archives.')}><Upload size={14}/><div className="cx-pf-row-info"><strong>Import</strong><small>From file</small></div></button>
                </div>
              </section>
            </aside>
          </div>
        )}

        {message && (
          <div className="cx-pf-panel" style={{marginTop:16,padding:'10px 14px'}}>
            <p className="cx-pf-note" style={{margin:0}}>{message}</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default AnalysisPage
