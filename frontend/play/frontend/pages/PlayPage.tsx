import { useState } from 'react'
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
              className={`cx-play-setting-card`}
              onClick={() => {}}
              aria-expanded={false}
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
                <strong>{DEFAULT_TIME_CONTROL}</strong>
              </span>

              <ChevronDown size={17} />
            </button>

            <button
              type="button"
              className={`cx-play-setting-card`}
              onClick={() => {}}
              aria-expanded={false}
            >
              <span className="cx-play-setting-icon">
                <Crown size={21} />
              </span>

              <span className="cx-play-setting-copy">
                <small>VARIANT</small>
                <strong>{DEFAULT_VARIANT}</strong>
              </span>

              <ChevronDown size={17} />
            </button>

            <button
              type="button"
              className={`cx-play-setting-card`}
              onClick={() => {}}
              aria-expanded={false}
            >
              <span className="cx-play-setting-icon">
                <Swords size={21} />
              </span>

              <span className="cx-play-setting-copy">
                <small>GAME MODE</small>
                <strong>{DEFAULT_MODE}</strong>
              </span>

              <ChevronDown size={17} />
            </button>

            <button
              type="button"
              className={`cx-play-setting-card`}
              onClick={() => {}}
              aria-expanded={false}
            >
              <span className="cx-play-setting-icon">
                <SlidersHorizontal size={21} />
              </span>

              <span className="cx-play-setting-copy">
                <small>RATING FILTER</small>
                <strong>-0 / +500</strong>
              </span>

              <ChevronDown size={17} />
            </button>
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
