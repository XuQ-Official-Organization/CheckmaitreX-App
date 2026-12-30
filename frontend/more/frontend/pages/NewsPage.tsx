import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft, CalendarDays, ChevronRight, Flame, Globe, Newspaper, Search
} from 'lucide-react'
import '../../../play/frontend/styles/PlayFeaturesPage.css'
import '../styles/NewsPage.css'

const news = [
  { id: 1, title: 'World Championship match announced', category: 'World', date: 'Dec 28, 2026', excerpt: 'The next title match will take place in Singapore.', hot: true },
  { id: 2, title: 'New rapid rating record set', category: 'Records', date: 'Dec 26, 2026', excerpt: 'A new peak rating in rapid chess.', hot: false },
  { id: 3, title: 'CheckmaîtréX launches new analysis tools', category: 'Platform', date: 'Dec 24, 2026', excerpt: 'Enhanced analysis and explorer features now live.', hot: true },
  { id: 4, title: 'Youth chess boom continues', category: 'Community', date: 'Dec 22, 2026', excerpt: 'Junior tournaments see record participation.', hot: false },
  { id: 5, title: 'Grandmaster interview: strategy secrets', category: 'Interview', date: 'Dec 20, 2026', excerpt: 'Exclusive Q&A with a top grandmaster.', hot: false }
]

const categories = ['All','World','Records','Platform','Community','Interview']

function NewsPage() {
  const navigate = useNavigate()
  const [cat, setCat] = useState('All')
  const [query, setQuery] = useState('')

  const filtered = news.filter(n => (cat==='All' || n.category===cat) && n.title.toLowerCase().includes(query.toLowerCase()))

  return (
    <div className="cx-pf-page cx-news-page">
      <header className="cx-pf-header">
        <button className="cx-pf-back" onClick={() => navigate('/more')} aria-label="Back"><ArrowLeft size={18}/></button>
        <div className="cx-pf-title">
          <span className="cx-pf-title-icon"><Newspaper size={18}/></span>
          <div><span className="cx-pf-eyebrow">UPDATES</span><h1>News</h1></div>
        </div>
        <button className="cx-pf-home-btn" onClick={() => navigate('/home')}>Home</button>
      </header>

      <div className="cx-pf-body">
        <div className="cx-pf-search" style={{marginBottom:12}}><Search size={14}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search news…" aria-label="Search news"/></div>
        <div className="cx-pf-chips" style={{marginBottom:16}}>
          {categories.map(c => <button key={c} className={`cx-pf-chip ${cat===c?'active':''}`} onClick={() => setCat(c)}>{c}</button>)}
        </div>

        <div className="cx-pf-grid">
          <section className="cx-pf-panel" style={{gridColumn:'1 / -1'}}>
            <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">LATEST</span><h3>{filtered.length} stories</h3></div><Globe size={17}/></div>
            <div className="cx-pf-list">
              {filtered.map(n => (
                <article className="cx-pf-row" key={n.id}>
                  <span className="cx-pf-room-icon">{n.hot ? <Flame size={15} style={{color:'#f87171'}}/> : <Newspaper size={15}/>}</span>
                  <div className="cx-pf-row-info"><strong>{n.title}</strong><small>{n.excerpt}</small><small style={{display:'flex',gap:8,marginTop:4}}><CalendarDays size={11}/> {n.date}</small></div>
                  <div className="cx-pf-row-tags">
                    <span className="cx-pf-badge">{n.category}</span>
                    {n.hot && <span className="cx-pf-badge" style={{background:'rgba(248,113,113,0.18)',color:'#f87171'}}>Hot</span>}
                  </div>
                  <ChevronRight size={14}/>
                </article>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

export default NewsPage
