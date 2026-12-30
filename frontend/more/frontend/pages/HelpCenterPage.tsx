import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft, ChevronRight, HelpCircle, MessageCircle, Search, BookOpen, Zap, Shield
} from 'lucide-react'
import '../../../play/frontend/styles/PlayFeaturesPage.css'
import '../styles/HelpCenterPage.css'

const faqs = [
  { id: 1, q: 'How do I start a game?', a: 'Go to Play and choose Local, Computer, or Friend. Pick a time control and start.', category: 'Getting Started' },
  { id: 2, q: 'How are ratings calculated?', a: 'Ratings use a Glicko-style system updated after each rated game.', category: 'Ratings' },
  { id: 3, q: 'Can I analyze a past game?', a: 'Yes. Open Analysis and paste the PGN or load from Game History.', category: 'Analysis' },
  { id: 4, q: 'How do I join a tournament?', a: 'Visit Events or Tournaments, register, and wait for the start time.', category: 'Events' },
  { id: 5, q: 'Is there a mobile app?', a: 'Yes. CheckmaîtréX is available on iOS and Android.', category: 'General' },
  { id: 6, q: 'How do I report a player?', a: 'Open their profile and use the report option, or contact Support.', category: 'Safety' }
]

const categories = [
  { name: 'Getting Started', icon: Zap, count: 12 },
  { name: 'Account', icon: HelpCircle, count: 8 },
  { name: 'Gameplay', icon: BookOpen, count: 15 },
  { name: 'Ratings', icon: Shield, count: 6 },
  { name: 'Events', icon: Zap, count: 9 },
  { name: 'Safety', icon: Shield, count: 7 }
]

function HelpCenterPage() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState<number | null>(null)

  const filtered = faqs.filter(f => f.q.toLowerCase().includes(query.toLowerCase()) || f.a.toLowerCase().includes(query.toLowerCase()))

  return (
    <div className="cx-pf-page cx-help-page">
      <header className="cx-pf-header">
        <button className="cx-pf-back" onClick={() => navigate('/more')} aria-label="Back"><ArrowLeft size={18}/></button>
        <div className="cx-pf-title">
          <span className="cx-pf-title-icon"><HelpCircle size={18}/></span>
          <div><span className="cx-pf-eyebrow">SUPPORT</span><h1>Help Center</h1></div>
        </div>
        <button className="cx-pf-home-btn" onClick={() => navigate('/home')}>Home</button>
      </header>

      <div className="cx-pf-body">
        <div className="cx-pf-search" style={{marginBottom:16}}><Search size={14}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search help articles…" aria-label="Search help"/></div>

        <div className="cx-pf-grid">
          <section className="cx-pf-panel">
            <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">CATEGORIES</span><h3>Browse topics</h3></div><BookOpen size={17}/></div>
            <div className="cx-pf-mode-grid">
              {categories.map(c => {
                const Icon = c.icon
                return (
                  <button key={c.name} className="cx-pf-mode-card" onClick={() => setQuery(c.name)}>
                    <Icon size={20}/><span>{c.name}</span><small>{c.count} articles</small>
                  </button>
                )
              })}
            </div>
          </section>

          <section className="cx-pf-panel">
            <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">FAQ</span><h3>Frequently asked questions</h3></div><HelpCircle size={17}/></div>
            <div className="cx-pf-list">
              {filtered.map(f => (
                <article className="cx-pf-row" key={f.id} onClick={() => setOpen(open===f.id?null:f.id)} style={{cursor:'pointer',flexDirection:'column',alignItems:'stretch'}}>
                  <div style={{display:'flex',alignItems:'center',gap:10,width:'100%'}}>
                    <span className="cx-pf-room-icon"><HelpCircle size={15}/></span>
                    <div className="cx-pf-row-info"><strong>{f.q}</strong><small>{f.category}</small></div>
                    <ChevronRight size={14} style={{transform: open===f.id?'rotate(90deg)':'',transition:'transform .2s'}}/>
                  </div>
                  {open===f.id && <p className="cx-pf-note" style={{marginTop:8,marginLeft:44}}>{f.a}</p>}
                </article>
              ))}
            </div>
          </section>

          <aside className="cx-pf-side">
            <section className="cx-pf-panel">
              <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">CONTACT</span><h3>Need more help?</h3></div><MessageCircle size={17}/></div>
              <p className="cx-pf-side-text">Can't find what you need? Reach out to our support team.</p>
              <button className="cx-pf-btn cx-pf-btn-block" style={{marginTop:12}} onClick={() => navigate('/support')}>Contact support</button>
            </section>
          </aside>
        </div>
      </div>
    </div>
  )
}

export default HelpCenterPage
