import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Bot,
  ChevronDown,
  SlidersHorizontal,
  Search,
  Home,
  Puzzle,
  Play,
  User,
  Eye,
} from 'lucide-react'

import '../styles/PlayComputerPage.css'

const STORAGE_KEY = 'cx-play-computer-last-activity'

const tiers = [
  { id: 'all', label: 'All' },
  { id: 'new-to-chess', label: 'New to Chess' },
  { id: 'beginner', label: 'Beginner' },
  { id: 'intermediate', label: 'Intermediate' },
  { id: 'advanced', label: 'Advanced' },
  { id: 'expert', label: 'Expert' },
  { id: 'master', label: 'Master' },
  { id: 'grandmaster', label: 'Grandmaster' },
  { id: 'personalities', label: 'Personalities' },
]

const botsByTier: Record<string, { name: string; elo: number; style: string; selected?: boolean }[]> = {
  'new-to-chess': [
    { name: 'Jimmy', elo: 250, style: 'Friendly', selected: true },
    { name: 'Martin', elo: 400, style: 'Cautious' },
    { name: 'Wally', elo: 600, style: 'Aggressive' },
    { name: 'Zara', elo: 800, style: 'Tactical' },
    { name: 'Elena', elo: 800, style: 'Positional' },
  ],
  'beginner': [
    { name: 'Coach Bob', elo: 1000, style: 'Solid' },
    { name: 'Nelson', elo: 1200, style: 'Tricky' },
    { name: 'Sven', elo: 1200, style: 'Tricky' },
    { name: 'Rook', elo: 900, style: 'Aggressive' },
    { name: 'Bishop', elo: 700, style: 'Cautious' },
  ],
  'intermediate': [
    { name: 'Magnus Jr', elo: 1500, style: 'Tactical' },
    { name: 'Kasparov Bot', elo: 1600, style: 'Aggressive' },
    { name: 'Fischer Bot', elo: 1700, style: 'Positional' },
    { name: 'Tal Bot', elo: 1800, style: 'Tricky' },
    { name: 'Petrosian Bot', elo: 1900, style: 'Solid' },
  ],
  'advanced': [
    { name: 'Grandmaster X', elo: 2000, style: 'Tactical' },
    { name: 'Engine Alpha', elo: 2100, style: 'Aggressive' },
    { name: 'Engine Beta', elo: 2200, style: 'Positional' },
    { name: 'Engine Gamma', elo: 2300, style: 'Tricky' },
    { name: 'Engine Delta', elo: 2400, style: 'Solid' },
  ],
  'expert': [
    { name: 'IM Bot', elo: 2200, style: 'Tactical' },
    { name: 'FM Bot', elo: 2300, style: 'Aggressive' },
    { name: 'CM Bot', elo: 2100, style: 'Positional' },
    { name: 'NM Bot', elo: 2000, style: 'Tricky' },
    { name: 'WIM Bot', elo: 2250, style: 'Solid' },
  ],
  'master': [
    { name: 'GM Bot', elo: 2500, style: 'Tactical' },
    { name: 'Super GM', elo: 2600, style: 'Aggressive' },
    { name: 'World Champ Bot', elo: 2700, style: 'Positional' },
    { name: 'Legend Bot', elo: 2800, style: 'Tricky' },
    { name: 'Ultimate Bot', elo: 2900, style: 'Solid' },
  ],
  'grandmaster': [
    { name: 'Stockfish', elo: 3200, style: 'Tactical' },
    { name: 'Leela', elo: 3100, style: 'Positional' },
    { name: 'Komodo', elo: 3000, style: 'Aggressive' },
    { name: 'Houdini', elo: 2950, style: 'Tricky' },
    { name: 'Rybka', elo: 2900, style: 'Solid' },
  ],
  'personalities': [
    { name: 'Trash Talker', elo: 1200, style: 'Aggressive' },
    { name: 'Polite Bot', elo: 1000, style: 'Friendly' },
    { name: 'Speed Demon', elo: 1500, style: 'Tactical' },
    { name: 'Slow Thinker', elo: 800, style: 'Cautious' },
    { name: 'Random Bot', elo: 400, style: 'Tricky' },
  ],
}

const timeGroups = [
  { title: 'Bullet', options: ['1+0', '1+1', '2+0', '2+1'] },
  { title: 'Blitz', options: ['3+0', '3+1', '5+0', '5+1'] },
  { title: 'Rapid', options: ['10+0', '10+1', '15+0', '15+1'] },
  { title: 'Classical', options: ['30+0', '30+10', '60+0', '60+10'] },
]



type Side = 'white' | 'random' | 'black'

type SavedActivity = {
  selectedBot: string
  timeControl: string
  selectedVariant: string
  selectedSide: Side
  toggles: Record<string, boolean>
}

const defaultActivity: SavedActivity = {
  selectedBot: '',
  timeControl: 'No Timer',
  selectedVariant: 'Standard',
  selectedSide: 'random',
  toggles: {
    'Bot Chat': false,
    'Evaluation Bar': false,
    'Threat Arrows': false,
    'Suggestion Arrows': false,
    'Move Feedback': false,
    Engine: false,
  },
}

function loadSavedActivity(): SavedActivity | null {
  try {
    if (typeof window === 'undefined') return null
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return null
    const parsed = JSON.parse(saved)
    return {
      ...defaultActivity,
      ...parsed,
      toggles: { ...defaultActivity.toggles, ...(parsed.toggles || {}) },
    }
  } catch {
    return null
  }
}

function PlayComputerPage() {
  const navigate = useNavigate()
  const [initialActivity] = useState(loadSavedActivity)

  const [selectedBot, setSelectedBot] = useState(initialActivity?.selectedBot || '')
  const [timeControl, setTimeControl] = useState(initialActivity?.timeControl || 'No Timer')
  const [selectedVariant] = useState(initialActivity?.selectedVariant || 'Standard')
  const [selectedSide] = useState<Side>(initialActivity?.selectedSide || 'random')
  const [toggles] = useState<Record<string, boolean>>(initialActivity?.toggles || defaultActivity.toggles)
  const [customizeOpen, setCustomizeOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTier, setActiveTier] = useState('all')
  const [eloFilter, setEloFilter] = useState<[number, number]>([0, 3500])
  const [showFilter, setShowFilter] = useState(false)

  const tierRefs = useRef<Record<string, HTMLDivElement | null>>({})
  const chipBarRef = useRef<HTMLDivElement>(null)

  // Save activity
  useEffect(() => {
    const activity: SavedActivity = {
      selectedBot, timeControl, selectedVariant, selectedSide, toggles,
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(activity))
  }, [selectedBot, timeControl, selectedVariant, selectedSide, toggles])

  // IntersectionObserver for active tier sync
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const tier = entry.target.getAttribute('data-tier')
            if (tier) setActiveTier(tier)
          }
        })
      },
      { rootMargin: '-20% 0px -60% 0px', threshold: 0 }
    )
    Object.values(tierRefs.current).forEach((el) => {
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [])

  const scrollToTier = (tierId: string) => {
    const el = tierRefs.current[tierId]
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
    setActiveTier(tierId)
  }

  const saveActivity = () => {}

  const filteredBots = (tierId: string) => {
    const bots = tierId === 'all'
      ? Object.values(botsByTier).flat()
      : botsByTier[tierId] || []
    return bots.filter((bot) => {
      const matchesSearch = searchQuery === '' ||
        bot.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        bot.style.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesElo = bot.elo >= eloFilter[0] && bot.elo <= eloFilter[1]
      return matchesSearch && matchesElo
    })
  }

  const handleStartGame = () => {
    if (!selectedBot) return
    navigate('/play')
  }

  return (
    <div className="cx-computer-page">
      {/* Top Bar */}
      <header className="cx-computer-header">
        <button className="cx-computer-back" onClick={() => navigate('/play')} aria-label="Back">
          <ArrowLeft size={20} />
        </button>
        <div className="cx-computer-title">
          <Bot size={20} />
          <h1>Play vs Computer</h1>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button className="cx-computer-back" onClick={() => setShowFilter(!showFilter)} aria-label="Filter">
            <SlidersHorizontal size={18} />
          </button>
        </div>
      </header>

      {/* Search & Filter */}
      <div style={{ padding: '10px 14px', display: 'flex', gap: 8, alignItems: 'center' }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--cx-muted)' }} />
          <input
            type="text"
            placeholder="Search bots..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 12px 10px 36px',
              borderRadius: 10,
              border: '1px solid var(--cx-border)',
              background: 'var(--cx-surface)',
              color: 'var(--cx-text)',
              fontSize: 14,
            }}
          />
        </div>
      </div>

      {/* ELO Filter */}
      {showFilter && (
        <div style={{ padding: '0 14px 10px', display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{ fontSize: 12, color: 'var(--cx-muted)' }}>Elo range:</span>
          <input
            type="range"
            min={0}
            max={3500}
            step={100}
            value={eloFilter[1]}
            onChange={(e) => setEloFilter([eloFilter[0], Number(e.target.value)])}
            style={{ flex: 1 }}
          />
          <span style={{ fontSize: 12, color: 'var(--cx-gold-light)', fontWeight: 700 }}>{eloFilter[1]}</span>
        </div>
      )}

      {/* Sticky Tier Chips */}
      <div ref={chipBarRef} style={{
        position: 'sticky',
        top: 0,
        zIndex: 20,
        display: 'flex',
        gap: 8,
        overflowX: 'auto',
        padding: '8px 14px',
        background: 'rgba(11,11,13,0.95)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid var(--cx-border)',
        scrollbarWidth: 'none',
      }}>
        {tiers.map((tier) => (
          <button
            key={tier.id}
            type="button"
            onClick={() => scrollToTier(tier.id)}
            style={{
              flex: '0 0 auto',
              padding: '6px 14px',
              borderRadius: 999,
              border: 'none',
              background: activeTier === tier.id ? 'var(--cx-gold)' : 'var(--cx-surface-2)',
              color: activeTier === tier.id ? '#0b0b0d' : 'var(--cx-text)',
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            {tier.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="cx-computer-content">
        {tiers.map((tier) => {
          if (tier.id === 'all') return null
          const bots = filteredBots(tier.id)
          if (bots.length === 0) return null
          return (
            <section
              key={tier.id}
              className="cx-computer-category-section"
              data-tier={tier.id}
              ref={(el) => { tierRefs.current[tier.id] = el as HTMLDivElement | null }}
            >
              <div className="cx-computer-category-heading">
                <h2>{tier.label} <span style={{ color: 'var(--cx-muted)', fontWeight: 400 }}>• {bots.length} Bots</span></h2>
              </div>
              <div className="cx-computer-bot-row">
                {bots.map((bot) => (
                  <button
                    key={bot.name}
                    type="button"
                    className={`cx-computer-bot-card ${selectedBot === bot.name ? 'selected' : ''}`}
                    onClick={() => setSelectedBot(bot.name)}
                    aria-pressed={selectedBot === bot.name}
                  >
                    <div className="cx-computer-bot-avatar">
                      <Bot size={24} />
                    </div>
                    <span className="cx-computer-bot-name">{bot.name}</span>
                    <span className="cx-computer-bot-elo">{bot.elo} ELO</span>
                    <span className="cx-computer-bot-style">{bot.style}</span>
                    {selectedBot === bot.name && (
                      <button
                        className="cx-computer-play-btn"
                        onClick={(e) => { e.stopPropagation(); handleStartGame() }}
                      >
                        Play
                      </button>
                    )}
                  </button>
                ))}
              </div>
            </section>
          )
        })}

        {/* All tier */}
        {activeTier === 'all' && (
          <section
            className="cx-computer-category-section"
            data-tier="all"
            ref={(el) => { tierRefs.current['all'] = el as HTMLDivElement | null }}
          >
            <div className="cx-computer-category-heading">
              <h2>All Bots <span style={{ color: 'var(--cx-muted)', fontWeight: 400 }}>• {filteredBots('all').length} Bots</span></h2>
            </div>
            <div className="cx-computer-bot-row">
              {filteredBots('all').map((bot) => (
                <button
                  key={bot.name}
                  type="button"
                  className={`cx-computer-bot-card ${selectedBot === bot.name ? 'selected' : ''}`}
                  onClick={() => setSelectedBot(bot.name)}
                  aria-pressed={selectedBot === bot.name}
                >
                  <div className="cx-computer-bot-avatar">
                    <Bot size={24} />
                  </div>
                  <span className="cx-computer-bot-name">{bot.name}</span>
                  <span className="cx-computer-bot-elo">{bot.elo} ELO</span>
                  <span className="cx-computer-bot-style">{bot.style}</span>
                  {selectedBot === bot.name && (
                    <button
                      className="cx-computer-play-btn"
                      onClick={(e) => { e.stopPropagation(); handleStartGame() }}
                    >
                      Play
                    </button>
                  )}
                </button>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Bottom Nav (mobile) */}
      <nav className="cx-mobile-bottom-nav" style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'space-around',
        alignItems: 'center',
        height: 66,
        background: 'rgba(16,16,19,0.98)',
        borderTop: '1px solid var(--cx-border)',
        backdropFilter: 'blur(16px)',
        zIndex: 100,
      }}>
        {[
          { icon: Home, label: 'Home', path: '/home' },
          { icon: Play, label: 'Play', path: '/play', active: true },
          { icon: Puzzle, label: 'Puzzles', path: '/puzzles' },
          { icon: Eye, label: 'Watch', path: '/watch' },
          { icon: User, label: 'Profile', path: '/profile' },
        ].map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => navigate(item.path)}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 3,
              padding: '4px 8px',
              background: 'transparent',
              border: 'none',
              color: item.active ? 'var(--cx-gold-light)' : 'var(--cx-muted)',
              fontSize: 9,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <item.icon size={20} />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      {/* Customize Panel */}
      {customizeOpen && (
        <div className="cx-computer-customize-panel">
          <div className="cx-computer-panel-heading">
            <h2>Time Control</h2>
          </div>
          <div className="cx-computer-time-groups">
            {timeGroups.map((group) => (
              <div className="cx-computer-time-group" key={group.title}>
                <h3>{group.title}</h3>
                <div className="cx-computer-time-options">
                  {group.options.map((option) => (
                    <button
                      key={option}
                      type="button"
                      className={timeControl === option ? 'selected' : ''}
                      onClick={() => { setTimeControl(option); saveActivity() }}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="cx-computer-customize-trigger"
            onClick={() => setCustomizeOpen(false)}
            style={{ marginTop: 12 }}
          >
            <ChevronDown size={17} />
            <span>Close</span>
          </button>
        </div>
      )}

      {/* Customize Trigger */}
      <div className="cx-computer-customize-row" style={{ position: 'fixed', bottom: 76, right: 14, zIndex: 50 }}>
        <button
          type="button"
          className="cx-computer-customize-trigger"
          onClick={() => setCustomizeOpen(!customizeOpen)}
          aria-expanded={customizeOpen}
        >
          <SlidersHorizontal size={17} />
          <span>Customize</span>
          <ChevronDown size={17} />
        </button>
      </div>
    </div>
  )
}

export default PlayComputerPage
