import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  Bot,
  Users,
  GraduationCap,
  Trophy,
  Swords,
  Crown,
  Mountain,
  ShieldCheck,
  Package,
  Flame,
  SlidersHorizontal,
  FlaskConical,
} from 'lucide-react'

import '../styles/PlayPage.css'

const DEFAULT_TIME_CONTROL = '10 min'
const DEFAULT_VARIANT = 'Standard'
const DEFAULT_MODE = 'Rated'

function PlayPage() {
  const navigate = useNavigate()

  const goBack = () => {
    navigate('/')
  }

  // Panel system removed: settings are now inline on the game board (ChessGame.tsx)
  const [showExploreMore, setShowExploreMore] = useState(false)
  const [openSetting, setOpenSetting] = useState<string | null>(null)
  const [settings, setSettings] = useState({
    timeControl: DEFAULT_TIME_CONTROL,
    variant: DEFAULT_VARIANT,
    gameMode: DEFAULT_MODE,
    ratingFilter: '-0 / +500',
  })

  const TIME_OPTIONS = ['5 min', '10 min', '15 min', '30 min', '1 + 0', '3 + 2']
  const VARIANT_OPTIONS = ['Standard', 'Chess960', 'Atomic', 'Horde']
  const MODE_OPTIONS = ['Rated', 'Casual']
  const RATING_OPTIONS = ['-0 / +500', '-0 / +250', '-100 / +500', '+500 / +1000']

  useEffect(() => {
    if (!openSetting) return
    const close = (e: MouseEvent) => {
      if (!(e.target as HTMLElement)?.closest?.('.cx-play-setting-card')) setOpenSetting(null)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [openSetting])

  const destinations = [
    {
      title: 'Play vs Computer',
      description: 'Challenge a chess computer',
      icon: Bot,
      path: '/play/computer',
    },
    {
      title: 'Play with Friend',
      description: 'Play a game with your friend',
      icon: Users,
      path: '/play/friend',
    },
    {
      title: 'Play with Coach',
      description: 'Improve your chess with a coach',
      icon: GraduationCap,
      path: '/play/coach',
    },
    {
      title: 'Tournaments',
      description: 'Join chess competitions',
      icon: Trophy,
      path: '/play/tournaments',
    },
    {
      title: 'Chess Lab',
      description: 'Experimental chess modes',
      icon: FlaskConical,
      path: '/chess-lab',
    },
  ]

  return (
    <main className="cx-play-page">
      <header className="cx-play-header">
        <button
          type="button"
          className="cx-play-back"
          onClick={goBack}
          aria-label="Go back"
        >
          <ArrowLeft size={21} strokeWidth={2} />
        </button>

        <div className="cx-play-title">
          <Swords size={23} strokeWidth={1.8} />
          <h1>Play Chess</h1>
        </div>

        <div className="cx-play-header-space" />
      </header>

      <div className="cx-play-content">
        <section className="cx-play-control-section">
          <div className="cx-play-settings-grid">
            <button
              type="button"
              className={`cx-play-setting-card ${openSetting === 'timeControl' ? 'is-open' : ''}`}
              onClick={() => setOpenSetting((v) => (v === 'timeControl' ? null : 'timeControl'))}
              aria-expanded={openSetting === 'timeControl'}
            >
              <span className="cx-play-setting-icon">
                <svg
                  className="cx-play-clock-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" />
                </svg>
              </span>

              <span className="cx-play-setting-copy">
                <small>TIME CONTROL</small>
                <strong>{settings.timeControl}</strong>
              </span>

              <ChevronDown size={17} />
            </button>

            {openSetting === 'timeControl' && (
              <div className="cx-play-setting-popup" role="menu">
                {TIME_OPTIONS.map((v) => (
                  <button key={v} type="button" role="menuitem" className={settings.timeControl === v ? 'is-active' : ''} onClick={() => { setSettings((s) => ({ ...s, timeControl: v })); setOpenSetting(null) }}>{v}</button>
                ))}
              </div>
            )}

            <button
              type="button"
              className={`cx-play-setting-card ${openSetting === 'variant' ? 'is-open' : ''}`}
              onClick={() => setOpenSetting((v) => (v === 'variant' ? null : 'variant'))}
              aria-expanded={openSetting === 'variant'}
            >
              <span className="cx-play-setting-icon">
                <Crown size={21} />
              </span>

              <span className="cx-play-setting-copy">
                <small>VARIANT</small>
                <strong>{settings.variant}</strong>
              </span>

              <ChevronDown size={17} />
            </button>

            {openSetting === 'variant' && (
              <div className="cx-play-setting-popup" role="menu">
                {VARIANT_OPTIONS.map((v) => (
                  <button key={v} type="button" role="menuitem" className={settings.variant === v ? 'is-active' : ''} onClick={() => { setSettings((s) => ({ ...s, variant: v })); setOpenSetting(null) }}>{v}</button>
                ))}
              </div>
            )}

            <button
              type="button"
              className={`cx-play-setting-card ${openSetting === 'gameMode' ? 'is-open' : ''}`}
              onClick={() => setOpenSetting((v) => (v === 'gameMode' ? null : 'gameMode'))}
              aria-expanded={openSetting === 'gameMode'}
            >
              <span className="cx-play-setting-icon">
                <Swords size={21} />
              </span>

              <span className="cx-play-setting-copy">
                <small>GAME MODE</small>
                <strong>{settings.gameMode}</strong>
              </span>

              <ChevronDown size={17} />
            </button>

            {openSetting === 'gameMode' && (
              <div className="cx-play-setting-popup" role="menu">
                {MODE_OPTIONS.map((v) => (
                  <button key={v} type="button" role="menuitem" className={settings.gameMode === v ? 'is-active' : ''} onClick={() => { setSettings((s) => ({ ...s, gameMode: v })); setOpenSetting(null) }}>{v}</button>
                ))}
              </div>
            )}

            <button
              type="button"
              className={`cx-play-setting-card ${openSetting === 'rating' ? 'is-open' : ''}`}
              onClick={() => setOpenSetting((v) => (v === 'rating' ? null : 'rating'))}
              aria-expanded={openSetting === 'rating'}
            >
              <span className="cx-play-setting-icon">
                <SlidersHorizontal size={21} />
              </span>

              <span className="cx-play-setting-copy">
                <small>RATING FILTER</small>
                <strong>{settings.ratingFilter}</strong>
              </span>

              <ChevronDown size={17} />
            </button>

            {openSetting === 'rating' && (
              <div className="cx-play-setting-popup" role="menu">
                {RATING_OPTIONS.map((v) => (
                  <button key={v} type="button" role="menuitem" className={settings.ratingFilter === v ? 'is-active' : ''} onClick={() => { setSettings((s) => ({ ...s, ratingFilter: v })); setOpenSetting(null) }}>{v}</button>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="cx-play-primary-section">
          <button
            type="button"
            className="cx-play-now-button"
            onClick={() => navigate('/play/now')}
          >
            <span className="cx-play-now-content">
              <span>Play Now</span>
              <ChevronRight size={20} />
            </span>
          </button>
        </section>

        <section className="cx-play-options">
          {destinations.map((item) => {
            const Icon = item.icon

            return (
              <>
                <button
                  type="button"
                  key={`dest-${item.path}`}
                  className="cx-play-option"
                  onClick={() => navigate(item.path)}
                >
                  <span className="cx-play-option-icon">
                    <Icon size={23} strokeWidth={1.8} />
                  </span>

                  <span className="cx-play-option-text">
                    <strong>{item.title}</strong>
                    <span>{item.description}</span>
                  </span>

                  <ChevronRight
                    className="cx-play-option-arrow"
                    size={19}
                  />
                </button>

                {item.title === 'Chess Lab' && (
                  <>
                    <button
                      type="button"
                      key="explore-more"
                      className="cx-play-option cx-play-explore-more"
                      onClick={() => setShowExploreMore((value) => !value)}
                    >
                      <span className="cx-play-option-icon">
                        <ChevronDown size={21} />
                      </span>

                      <span className="cx-play-option-text">
                        <strong>Explore More</strong>
                      </span>

                      <ChevronDown
                        className={`cx-play-explore-arrow ${showExploreMore ? 'rotated' : ''}`}
                        size={19}
                      />
                    </button>

                    {showExploreMore && [
                      { title: 'Game Lobby', path: '/play-features?feature=lobby', icon: Bot },
                      { title: 'Spectator Mode', path: '/play-features?feature=spectator', icon: Users },
                      { title: 'Challenge Center', path: '/play-features?feature=challenge', icon: GraduationCap },
                      { title: 'Playing Goals', path: '/play-features?feature=goals', icon: Trophy },
                      { title: 'Fair Play', path: '/play-features?feature=fairplay', icon: ShieldCheck },
                      { title: 'Practice Arena', path: '/play-features?feature=practice-arena', icon: FlaskConical },
                      { title: 'Private Game Rooms', path: '/play-features?feature=private-rooms', icon: Package },
                      { title: 'Team Matches', path: '/play-features?feature=team-matches', icon: Mountain },
                      { title: 'Play Challenges', path: '/play-features?feature=play-challenges', icon: Flame },
                    ].map((item) => {
                      const Icon = item.icon

                      return (
                        <button
                          type="button"
                          key={`explore-${item.path}`}
                          className="cx-play-option cx-play-explore-sub"
                          onClick={() => navigate(item.path)}
                        >
                          <span className="cx-play-option-icon">
                            <Icon size={23} strokeWidth={1.8} />
                          </span>

                          <span className="cx-play-option-text">
                            <strong>{item.title}</strong>
                          </span>

                          <ChevronRight
                            className="cx-play-option-arrow"
                            size={19}
                          />
                        </button>
                      )
                    })}
                  </>
                )}
              </>
            )
          })}
        </section>

        <footer className="cx-play-footer">
          © {new Date().getFullYear()} CheckmaîtréX • All rights reserved.
          <span>Calculate. Conquer. Checkmate.</span>
        </footer>
      </div>
    </main>
  )
}

export default PlayPage
