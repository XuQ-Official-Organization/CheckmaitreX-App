import {
  Award,
  Crown,
  Flame,
  History,
  Star,
  Swords,
  Trophy,
} from 'lucide-react'
import checkmaitrexLogo from '../../../shared/assets/logos/CheckmaitreX-App-Logo.png'
import MotionScope from '../../motion/MotionScope.tsx'

const ratingRows = [
  { label: 'Bullet', value: '1842', fill: '74%' },
  { label: 'Blitz', value: '1720', fill: '68%' },
  { label: 'Rapid', value: '1650', fill: '62%' },
  { label: 'Classical', value: '1904', fill: '80%' },
  { label: 'Daily', value: '2012', fill: '86%' },
]

const medals = [
  { icon: Trophy, label: 'Tactician', tone: 'gold' },
  { icon: Flame, label: '30-day streak', tone: 'ember' },
  { icon: Star, label: 'Brilliant move', tone: 'gold' },
  { icon: Award, label: 'Path finisher', tone: 'ivory' },
]

const historyRows = [
  { result: 'win', label: 'vs. Bot · Blitz 5+0', delta: '+12' },
  { result: 'win', label: 'vs. Club rival · Rapid 10+0', delta: '+9' },
  { result: 'draw', label: 'vs. Study partner · Daily', delta: '0' },
  { result: 'win', label: 'vs. Arena guest · Bullet 1+0', delta: '+7' },
]

export default function IdentitySection() {
  return (
    <section className="cxp-section cxp-identity-section" id="identity" aria-labelledby="cxp-identity-title">
      <MotionScope experience="landing" scope="landing-identity" className="cxp-container">
        <header className="cxp-section-head cxp-section-head--center">
          <p className="cxp-overline" data-motion="identity-overline">
            PLAYER IDENTITY
          </p>
          <h2 id="cxp-identity-title" className="cxp-section-title" data-motion="identity-title">
            Your chess story, <em>in one place.</em>
          </h2>
          <p className="cxp-section-lead" data-motion="identity-lead">
            A profile that grows with every game: ratings, progress, achievements,
            and the record of how you play. Built as one connected chess identity.
          </p>
        </header>

        <div className="cxp-identity-preview">
          <span className="cxp-identity-glow" data-motion="identity-glow" aria-hidden="true" />

            <article className="cxp-identity-card cxp-glass" data-motion="identity-card">
              <span className="cxp-identity-scan" data-motion="identity-scan" aria-hidden="true" />
              <div className="cxp-identity-cover" aria-hidden="true">
                <span />
              </div>

              <div className="cxp-identity-head">
                <div className="cxp-identity-crest" data-motion="identity-crest">
                  <span className="cxp-identity-halo" data-motion="identity-halo" aria-hidden="true" />
                  <img src={checkmaitrexLogo} alt="" />
                </div>
                <div className="cxp-identity-who" data-motion="identity-name">
                  <strong>Checkmate!</strong>
                  <small>@knighterrant · player profile preview</small>
                  <span className="cxp-identity-tier" data-motion="identity-tier">
                    <Crown size={13} aria-hidden="true" /> GOLD TIER
                  </span>
                </div>
              </div>

              <div className="cxp-identity-ratings" aria-label="Sample ratings">
                {ratingRows.map((row) => (
                  <span key={row.label} className="cxp-identity-rating">
                    <small>{row.label}</small>
                    <i>
                      <b data-motion="identity-rating-bar" style={{ width: row.fill }} />
                    </i>
                    <strong>{row.value}</strong>
                  </span>
                ))}
              </div>

              <div className="cxp-identity-medals" aria-label="Sample achievements">
                {medals.map((medal) => {
                  const Icon = medal.icon
                  return (
                    <span
                      key={medal.label}
                      className={`cxp-identity-medal is-${medal.tone}`}
                      data-motion="identity-medal"
                    >
                      <i>
                        <Icon size={16} aria-hidden="true" />
                      </i>
                      <small>{medal.label}</small>
                    </span>
                  )
                })}
              </div>

              <div className="cxp-identity-history" aria-label="Sample game history">
                <span className="cxp-mini-title">RECENT GAMES · SAMPLE DATA</span>
                {historyRows.map((row) => (
                  <span
                    key={row.label}
                    className={`cxp-identity-history-row is-${row.result}`}
                    data-motion="identity-history"
                  >
                    <i aria-hidden="true">
                      {row.result === 'win' ? <Trophy size={13} /> : <Swords size={13} />}
                    </i>
                    <small>{row.label}</small>
                    <b>{row.delta}</b>
                  </span>
                ))}
              </div>
            </article>

            <aside className="cxp-identity-side">
              <div className="cxp-identity-progress cxp-glass" data-motion="identity-ring">
                <div className="cxp-identity-ring">
                  <svg viewBox="0 0 64 64" aria-hidden="true">
                    <circle cx="32" cy="32" r="26" className="cxp-learn-ring-track" />
                    <circle cx="32" cy="32" r="26" className="cxp-learn-ring-arc" pathLength="1" />
                  </svg>
                  <span className="cxp-identity-progress-glow" data-motion="identity-progress-glow" aria-hidden="true" />
                </div>
                <div>
                  <strong>Level 27</strong>
                  <small>72% along the path to Master · preview</small>
                </div>
              </div>

              <div className="cxp-identity-stat cxp-glass" data-motion="identity-badge">
                <History size={16} aria-hidden="true" />
                <div>
                  <strong>128 games recorded</strong>
                  <small>Win rate 58% · sample profile data</small>
                </div>
              </div>

              <div className="cxp-identity-stat cxp-glass" data-motion="identity-badge">
                <Award size={16} aria-hidden="true" />
                <div>
                  <strong>24 achievements</strong>
                  <small>Milestones for play, study, and consistency</small>
                </div>
              </div>
            </aside>
        </div>

        <p className="cxp-section-note" data-motion="identity-note">
          Preview profile only. The player name, ratings, history, and
          achievements shown are sample data; accounts and persistence are not
          connected.
        </p>
      </MotionScope>
    </section>
  )
}
