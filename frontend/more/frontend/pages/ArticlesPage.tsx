import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft, BookOpen, CalendarDays, ChevronRight, Clock3, Search, Tag, User
} from 'lucide-react'
import '../../../play/frontend/styles/PlayFeaturesPage.css'
import '../styles/ArticlesPage.css'

const articles = [
  { id: 1, title: 'How to improve your chess rating fast', category: 'Strategy', author: 'GrandMaster_X', date: 'Dec 20, 2026', read: 8, excerpt: 'Practical tips to climb the rating ladder with focused practice.', featured: true },
  { id: 2, title: 'Understanding the Sicilian Defense', category: 'Openings', author: 'KnightRider', date: 'Dec 18, 2026', read: 12, excerpt: 'A deep dive into the most popular opening in chess.', featured: false },
  { id: 3, title: 'Endgame essentials: King and Pawn', category: 'Endgames', author: 'BishopBoss', date: 'Dec 15, 2026', read: 6, excerpt: 'Master the basics of king and pawn endings.', featured: false },
  { id: 4, title: 'Tactical patterns you must know', category: 'Tactics', author: 'PawnStorm', date: 'Dec 12, 2026', read: 10, excerpt: 'Forks, pins, skewers and more.', featured: true },
  { id: 5, title: 'Time management in blitz', category: 'Strategy', author: 'RookRoller', date: 'Dec 10, 2026', read: 5, excerpt: 'How to use your clock effectively.', featured: false }
]

const categories = ['All','Strategy','Openings','Endgames','Tactics']

function ArticlesPage() {
  const navigate = useNavigate()
  const [cat, setCat] = useState('All')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<number | null>(null)

  const filtered = articles.filter(a => (cat==='All' || a.category===cat) && a.title.toLowerCase().includes(query.toLowerCase()))

  return (
    <div className="cx-pf-page cx-articles-page">
      <header className="cx-pf-header">
        <button className="cx-pf-back" onClick={() => navigate('/more')} aria-label="Back"><ArrowLeft size={18}/></button>
        <div className="cx-pf-title">
          <span className="cx-pf-title-icon"><BookOpen size={18}/></span>
          <div><span className="cx-pf-eyebrow">LEARN & READ</span><h1>Articles</h1></div>
        </div>
        <button className="cx-pf-home-btn" onClick={() => navigate('/home')}>Home</button>
      </header>

      <div className="cx-pf-body">
        <div className="cx-pf-search" style={{marginBottom:12}}><Search size={14}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search articles…" aria-label="Search articles"/></div>
        <div className="cx-pf-chips" style={{marginBottom:16}}>
          {categories.map(c => <button key={c} className={`cx-pf-chip ${cat===c?'active':''}`} onClick={() => setCat(c)}>{c}</button>)}
        </div>

        <div className="cx-pf-grid">
          <section className="cx-pf-panel" style={{gridColumn:'1 / -1'}}>
            <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">ARTICLES</span><h3>{filtered.length} articles</h3></div><Tag size={17}/></div>
            <div className="cx-pf-list">
              {filtered.map(a => (
                <article className={`cx-pf-row ${selected===a.id?'cx-pf-selected':''}`} key={a.id} onClick={() => setSelected(a.id)} style={{cursor:'pointer'}}>
                  <span className="cx-pf-room-icon"><BookOpen size={15}/></span>
                  <div className="cx-pf-row-info">
                    <strong>{a.title}</strong>
                    <small>{a.excerpt}</small>
                    <small style={{display:'flex',gap:8,marginTop:4}}><User size={11}/> {a.author} · <CalendarDays size={11}/> {a.date} · <Clock3 size={11}/> {a.read} min read</small>
                  </div>
                  <div className="cx-pf-row-tags">
                    <span className="cx-pf-badge">{a.category}</span>
                    {a.featured && <span className="cx-pf-badge" style={{background:'rgba(217,180,91,0.2)',color:'var(--cx-gold)'}}>Featured</span>}
                  </div>
                  <ChevronRight size={14}/>
                </article>
              ))}
            </div>
          </section>

          {selected && (() => {
            const a = articles.find(x=>x.id===selected)!
            return (
              <section className="cx-pf-panel" style={{gridColumn:'1 / -1'}}>
                <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">READING</span><h3>{a.title}</h3></div><BookOpen size={17}/></div>
                <p className="cx-pf-side-text" style={{fontStyle:'italic'}}>{a.excerpt}</p>
                <p className="cx-pf-note">Full article content loads here. This is a preview of the reading view with author info, read time and category tags.</p>
                <div className="cx-pf-row-tags" style={{marginTop:10}}>
                  <span className="cx-pf-badge">{a.category}</span>
                  <span className="cx-pf-badge subtle">{a.author}</span>
                  <span className="cx-pf-badge subtle">{a.read} min read</span>
                </div>
              </section>
            )
          })()}
        </div>
      </div>
    </div>
  )
}

export default ArticlesPage
