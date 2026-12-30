import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft, MessageCircle, Plus, Search, Send, Smile, Paperclip, Phone, Video, MoreVertical
} from 'lucide-react'
import '../../../play/frontend/styles/PlayFeaturesPage.css'
import '../styles/MessagesPage.css'

const conversations = [
  { id: 1, name: 'Alex Morgan', avatar: 'A', last: 'Good game! Rematch?', time: '2m', unread: 2, online: true },
  { id: 2, name: 'Mika Tanaka', avatar: 'M', last: 'Thanks for the analysis.', time: '1h', unread: 0, online: true },
  { id: 3, name: 'Diego Silva', avatar: 'D', last: 'See you in the tournament.', time: '3h', unread: 1, online: false },
  { id: 4, name: 'Hana Kim', avatar: 'H', last: 'Nice fork!', time: '1d', unread: 0, online: false }
]

const thread = [
  { id: 1, from: 'them', text: 'Hey! Great game earlier.', time: '10:12' },
  { id: 2, from: 'me', text: 'Thanks! Your Sicilian was sharp.', time: '10:14' },
  { id: 3, from: 'them', text: 'Want a rematch later?', time: '10:15' },
  { id: 4, from: 'me', text: 'Sure, 10+0?', time: '10:16' },
  { id: 5, from: 'them', text: 'Perfect. See you then!', time: '10:17' }
]

function MessagesPage() {
  const navigate = useNavigate()
  const [active, setActive] = useState(conversations[0].id)
  const [draft, setDraft] = useState('')
  const [messages, setMessages] = useState(thread)

  const send = () => {
    if (!draft.trim()) return
    setMessages(m => [...m, { id: m.length+1, from: 'me', text: draft, time: 'now' }])
    setDraft('')
  }

  const activeConv = conversations.find(c => c.id === active)!

  return (
    <div className="cx-pf-page cx-messages-page">
      <header className="cx-pf-header">
        <button className="cx-pf-back" onClick={() => navigate('/more')} aria-label="Back"><ArrowLeft size={18}/></button>
        <div className="cx-pf-title">
          <span className="cx-pf-title-icon"><MessageCircle size={18}/></span>
          <div><span className="cx-pf-eyebrow">CHAT</span><h1>Messages</h1></div>
        </div>
        <button className="cx-pf-home-btn" onClick={() => navigate('/home')}>Home</button>
      </header>

      <div className="cx-pf-body">
        <div className="cx-messages-layout">
          <aside className="cx-messages-sidebar">
            <div className="cx-pf-search"><Search size={14}/><input placeholder="Search conversations…" aria-label="Search"/></div>
            <div className="cx-pf-list" style={{marginTop:10}}>
              {conversations.map(c => (
                <button key={c.id} className={`cx-pf-row ${active===c.id?'cx-pf-selected':''}`} onClick={() => setActive(c.id)} style={{cursor:'pointer',width:'100%'}}>
                  <span className="cx-pf-avatar" style={{background: c.online?'#4ade80':'#7c6cf0'}}>{c.avatar}</span>
                  <div className="cx-pf-row-info"><strong>{c.name}</strong><small>{c.last}</small></div>
                  <div className="cx-pf-row-tags">
                    {c.unread>0 && <span className="cx-pf-badge">{c.unread}</span>}
                    <span className="cx-pf-badge subtle">{c.time}</span>
                  </div>
                </button>
              ))}
            </div>
            <button className="cx-pf-btn cx-pf-btn-block" style={{marginTop:12}}><Plus size={14}/> New chat</button>
          </aside>

          <section className="cx-messages-thread">
            <div className="cx-messages-thread-head">
              <div><strong>{activeConv.name}</strong><small>{activeConv.online?'Online':'Offline'}</small></div>
              <div className="cx-messages-thread-actions">
                <button className="cx-pf-btn-ghost" aria-label="Call"><Phone size={16}/></button>
                <button className="cx-pf-btn-ghost" aria-label="Video"><Video size={16}/></button>
                <button className="cx-pf-btn-ghost" aria-label="More"><MoreVertical size={16}/></button>
              </div>
            </div>
            <div className="cx-messages-messages">
              {messages.map(m => (
                <div key={m.id} className={`cx-message ${m.from==='me'?'me':'them'}`}>
                  <div className="cx-message-bubble">{m.text}</div>
                  <span className="cx-message-time">{m.time}</span>
                </div>
              ))}
            </div>
            <div className="cx-messages-composer">
              <button className="cx-pf-btn-ghost" aria-label="Attach"><Paperclip size={16}/></button>
              <button className="cx-pf-btn-ghost" aria-label="Emoji"><Smile size={16}/></button>
              <input value={draft} onChange={e=>setDraft(e.target.value)} onKeyDown={e=>e.key==='Enter'&&send()} placeholder="Type a message…" aria-label="Message input"/>
              <button className="cx-pf-btn" onClick={send} aria-label="Send"><Send size={16}/></button>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

export default MessagesPage
