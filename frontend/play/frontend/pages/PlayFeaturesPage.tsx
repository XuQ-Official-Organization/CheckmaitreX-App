import { useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Gamepad2, Eye, Swords, Settings2, Target, Users, ShieldCheck, BarChart3 } from 'lucide-react'

import '../styles/PlayFeaturesPage.css'

const features = [
  { key: 'lobby', title: 'Game Lobby', icon: Gamepad2, description: 'Open challenges, active games, private rooms, and quick join options.' },
  { key: 'spectator', title: 'Spectator Mode', icon: Eye, description: 'Watch live games, featured matches, friends, and tournament spectating.' },
  { key: 'challenge', title: 'Challenge Center', icon: Swords, description: 'Received and sent challenges, invitations, and challenge history.' },
  { key: 'setup', title: 'Game Setup Studio', icon: Settings2, description: 'Advanced match configuration before starting a game.' },
  { key: 'goals', title: 'Playing Goals', icon: Target, description: 'Daily, weekly, rating, and personal playing objectives.' },
  { key: 'friends', title: 'Friends Playing', icon: Users, description: 'Online friends, current games, invites, and recent opponents.' },
  { key: 'fairplay', title: 'Fair Play & Protection', icon: ShieldCheck, description: 'Anti-cheating, monitoring, disconnection handling, and reporting.' },
  { key: 'stats', title: 'Play Statistics', icon: BarChart3, description: 'Compact personal performance summary and detailed stats.' },
]

function PlayFeaturesPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const selectedKey = searchParams.get('feature') || 'lobby'
  const selected = features.find((item) => item.key === selectedKey) || features[0]

  return (
    <main className="cx-play-features-page">
      <header className="cx-openings-header">
        <button type="button" className="glass-button" onClick={() => navigate('/play')} aria-label="Back to Play">
          <ArrowLeft size={17} /> Play
        </button>
        <h1>More Play Features</h1>
        <span style={{ width: 92 }} />
      </header>

      <p className="cx-discovery-footnote">
        Prototype hub. Each feature has a dedicated presentation and will be connected to real data later.
      </p>

      <div className="cx-play-features-grid">
        {features.map((item) => {
          const Icon = item.icon
          return (
            <button
              type="button"
              key={item.key}
              className={`cx-play-feature-card ${selected.key === item.key ? 'active' : ''}`}
              onClick={() => navigate(`/play-features?feature=${item.key}`)}
            >
              <Icon size={20} />
              <strong>{item.title}</strong>
              <span>{item.description}</span>
            </button>
          )
        })}
      </div>

      <section className="cx-play-feature-detail">
        <h2>{selected.title}</h2>
        <p>{selected.description}</p>
        <div className="cx-play-feature-detail-grid">
          <div><strong>Status</strong><span>Prototype</span></div>
          <div><strong>Scope</strong><span>Frontend presentation only</span></div>
          <div><strong>Data</strong><span>Sample / unavailable until backend</span></div>
        </div>
        <p className="cx-discovery-footnote">
          Dedicated interactions, loading, empty, and error states will be implemented per feature.
        </p>
      </section>
    </main>
  )
}

export default PlayFeaturesPage
