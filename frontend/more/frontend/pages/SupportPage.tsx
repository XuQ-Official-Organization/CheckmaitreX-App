import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft, CheckCircle2, HelpCircle, LifeBuoy, Mail, MessageCircle, Send, Shield
} from 'lucide-react'
import '../../../play/frontend/styles/PlayFeaturesPage.css'
import '../styles/SupportPage.css'

function SupportPage() {
  const navigate = useNavigate()
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [sent, setSent] = useState(false)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!subject.trim() || !message.trim()) return
    setSent(true)
  }

  return (
    <div className="cx-pf-page cx-support-page">
      <header className="cx-pf-header">
        <button className="cx-pf-back" onClick={() => navigate('/more')} aria-label="Back"><ArrowLeft size={18}/></button>
        <div className="cx-pf-title">
          <span className="cx-pf-title-icon"><LifeBuoy size={18}/></span>
          <div><span className="cx-pf-eyebrow">HELP</span><h1>Support</h1></div>
        </div>
        <button className="cx-pf-home-btn" onClick={() => navigate('/home')}>Home</button>
      </header>

      <div className="cx-pf-body">
        <div className="cx-pf-grid">
          <section className="cx-pf-panel">
            <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">CONTACT US</span><h3>Send a message</h3></div><Mail size={17}/></div>
            {sent ? (
              <div className="cx-pf-drill" style={{textAlign:'center',padding:30}}>
                <CheckCircle2 size={40} style={{color:'#4ade80',marginBottom:12}}/>
                <h4 style={{margin:'0 0 6px'}}>Message sent</h4>
                <p className="cx-pf-note">Our team will reply within 24 hours.</p>
                <button className="cx-pf-btn" style={{marginTop:14}} onClick={() => { setSent(false); setSubject(''); setMessage('') }}>Send another</button>
              </div>
            ) : (
              <form onSubmit={submit} className="cx-pf-form">
                <label><span className="cx-pf-overline">SUBJECT</span><input value={subject} onChange={e=>setSubject(e.target.value)} placeholder="What do you need help with?" aria-label="Subject"/></label>
                <label><span className="cx-pf-overline">MESSAGE</span><textarea value={message} onChange={e=>setMessage(e.target.value)} placeholder="Describe your issue…" aria-label="Message" style={{minHeight:140}}/></label>
                <button className="cx-pf-btn" type="submit"><Send size={14}/> Send message</button>
              </form>
            )}
          </section>

          <aside className="cx-pf-side">
            <section className="cx-pf-panel">
              <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">CHANNELS</span><h3>Other ways to reach us</h3></div><MessageCircle size={17}/></div>
              <div className="cx-pf-list">
                <article className="cx-pf-row"><span className="cx-pf-room-icon"><Mail size={15}/></span><div className="cx-pf-row-info"><strong>Email</strong><small>support@checkmaitrex.com</small></div></article>
                <article className="cx-pf-row"><span className="cx-pf-room-icon"><MessageCircle size={15}/></span><div className="cx-pf-row-info"><strong>Live chat</strong><small>Available 9am-5pm UTC</small></div></article>
                <article className="cx-pf-row"><span className="cx-pf-room-icon"><HelpCircle size={15}/></span><div className="cx-pf-row-info"><strong>Help Center</strong><small>Browse FAQs</small></div><button className="cx-pf-btn-ghost cx-pf-btn-sm" onClick={() => navigate('/help')}>Open</button></article>
              </div>
            </section>
            <section className="cx-pf-panel">
              <div className="cx-pf-panel-head"><div><span className="cx-pf-overline">SAFETY</span><h3>Report an issue</h3></div><Shield size={17}/></div>
              <p className="cx-pf-side-text">Report cheating, abuse or safety concerns. We review all reports.</p>
              <button className="cx-pf-btn cx-pf-btn-block" style={{marginTop:12}} onClick={() => setMessage('Report submitted.')}>Report a player</button>
            </section>
          </aside>
        </div>
      </div>
    </div>
  )
}

export default SupportPage
