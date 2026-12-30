import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft, Flame, MessageSquare, Plus, Search, Users, ChevronRight, Hash
} from 'lucide-react'
import '../../../play/frontend/styles/PlayFeaturesPage.css'
import '../styles/ForumsPage.css'

const categories = [
  { id: 1, name: 'General Discussion', threads: 234, icon: Hash },
  { id: 2, name: 'Openings', threads: 189, icon: Hash },
  { id: 3, name: 'Endgames', threads: 98, icon: Hash },
  { id: 4, name: 'Tournaments', threads: 156, icon: Hash },
  { id: 5, name: 'Puzzles', threads: 77, icon: Hash }
]

const threads = [
  { id: 1, title: 'Best response to 1.e4?', category: 'Openings', author: 'KnightRider', replies: 42, views: 1203, last: '2h ago', hot: true },
  { id: 2, title: 'Rook endgame: Lucena position tips', category: 'Endgames', author: 'BishopBoss', replies: 18, views: 540, last: '5h ago', hot: false },
  { id: 3, title: 'Weekly tournament schedule', category: 'Tournaments', author: 'Admin', replies: 67, views: 2100, last: '1d ago', hot: true },
  { id: 4, title: 'Favorite puzzle themes?', category: 'Puzzles', author: 'PawnStorm', replies: 29, views: 890, last: '3h ago', hot: false },
  { id: 5, title: 'Welcome to CheckmaîtréX forums!', category: 'General Discussion', author: 'Admin', replies: 120, views: 5400, last: '1w ago', hot: true }
]

function ForumsPage() {
  const navigate = useNavigate()
  const [cat, setCat] = useState('All')
  const [query, setQuery] = useState('')

  const filtered = threads.filter(t => (cat==='All' || t.category===cat) && t.title.toLowerCase().includes(query.toLowerCase()))

  return (
    <div className="cx-pf-page cx-forums-page">
      <header className="cx-pf-header">
        <button className="cx-pf-back" onClick={() => navigate('/more')} aria-label="Back"><ArrowLeft size={18}/></button>
        <div className="cx-pf-title">
          <span className="cx-pf-title-icon"><MessageSquare size={18}/></span>
          <div><span className="cx-pf-eyebrow">COMMUNITY</span><h1>Forums</h1></div>
        </div>
        <button className="cx-pf-home-btn" onClick={() => navigate('/home')}>Home</button>
      </header>

      <div className="cx-pf-body">
        <div className="cx-pf-grid">
          <section className="cx-pf-panel">
            <div className="cx-pf-panel-head">
              <div><span className="cx-pf-overline">THREADS</span><h3>Latest discussions</h3></div>
              <button className="cx-pf-btn cx-pf-btn-sm"><Plus size={13}/> New thread</button>
            </div>
            <div className="cx-pf-search" style={{marginBottom:12}}><Search size={14}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search threads…" aria-label="Search threads"/></div>
            <div className="cx-pf-chips" style={{marginBottom:12}}>
              {['All',...categories.map(c=>c.name)].map(c => <button key={c} className={`cx-pf-chip ${cat===c?'active':''}`} onClick={() => setCat(c)}>{c}</button>)}
            </div>
            <div className="cx-pf-list">
              {filtered.map(t => (
                <article className="cx-pf-row" key={t.id}>
                  <span className="cx-pf-room-icon">{t.hot ? <Flame size={15} style={{color:'#f87171'}}/> : <MessageSquare size={15}/>}</span>
                  <div className="cx-pf-row-info"><strong>{t.title}</strong><small>by {t.author} · {t.category}</small></div>
                  <div className="cx-pf-row-tags">
                    <span className="cx-pf-badge">{t.replies} replies</span>
                    <span className="cx-pf-badge subtle">{t.views} views</span>
                    <span className="cx-pf-badge subtle">{t.last}</span>
                  </div>
                  <ChevronRight size={14}/>
                </article>
              ))}
            </div>
          </section>

          <aside className="cx-pf-side">
            <section className="cx-pf-panel">
              <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">CATEGORIES</span><h3>Browse</h3></div><Hash size={17}/></div>
              <div className="cx-pf-list">
                {categories.map(c => {
                  const Icon = c.icon
                  return (
                    <button key={c.id} className={`cx-pf-row ${cat===c.name?'cx-pf-selected':''}`} onClick={() => setCat(c.name)} style={{cursor:'pointer',width:'100%'}}>
                      <span className="cx-pf-room-icon"><Icon size={15}/></span>
                      <div className="cx-pf-row-info"><strong>{c.name}</strong><small>{c.threads} threads</small></div>
                    </button>
                  )
                })}
              </div>
            </section>
            <section className="cx-pf-panel">
              <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">TOP CONTRIBUTORS</span><h3>This week</h3></div><Users size={17}/></div>
              <ul className="cx-pf-tip-list">
                <li>1. GrandMaster_X — 42 posts</li>
                <li>2. KnightRider — 31 posts</li>
                <li>3. BishopBoss — 24 posts</li>
              </ul>
            </section>
          </aside>
        </div>
      </div>
    </div>
  )
}

export default ForumsPage
