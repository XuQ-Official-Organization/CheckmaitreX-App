import {
  MessageCircle,
  Shield,
  UserRound,
  Users,
} from 'lucide-react'
import checkmaitrexLogo from '../../../shared/assets/logos/CheckmaitreX-App-Logo.png'
import MotionScope from '../../motion/MotionScope.tsx'

const communityNodes = [
  { label: 'Anna', className: 'is-1' },
  { label: 'Luca', className: 'is-2' },
  { label: 'Mira', className: 'is-3' },
  { label: 'Tariq', className: 'is-4' },
  { label: 'Noor', className: 'is-5' },
  { label: 'Elio', className: 'is-6' },
  { label: 'Sana', className: 'is-7' },
]

const linkCoords = [
  { x2: 50, y2: 4 },
  { x2: 88, y2: 18 },
  { x2: 94, y2: 54 },
  { x2: 82, y2: 86 },
  { x2: 50, y2: 96 },
  { x2: 18, y2: 86 },
  { x2: 6, y2: 50 },
]

const clubs = [
  { name: 'Knights Club', meta: '142 members · club concept' },
  { name: 'Endgame Society', meta: '86 members · club concept' },
  { name: 'Junior Academy', meta: '64 members · club concept' },
]

const discussions = [
  { title: 'Opening ideas that still surprise us', meta: '#openings · 38 replies' },
  { title: 'The most instructive endgame you have played', meta: '#endgames · 21 replies' },
  { title: 'Club night: share your best move', meta: '#clubs · 17 replies' },
]

const chips = [
  { label: 'Player circles', icon: Users },
  { label: 'Club houses', icon: Shield },
  { label: 'Shared study', icon: MessageCircle },
]

export default function CommunitySection() {
  return (
    <section className="cxp-section cxp-community-section" id="community" aria-labelledby="cxp-community-title">
      <MotionScope experience="landing" scope="landing-community" className="cxp-container">
        <header className="cxp-section-head cxp-section-head--center">
          <p className="cxp-overline" data-motion="community-overline">
            COMMUNITY
          </p>
          <h2 id="cxp-community-title" className="cxp-section-title" data-motion="community-title">
            No good game is <em>played alone.</em>
          </h2>
          <p className="cxp-section-lead" data-motion="community-lead">
            Chess grows in the space between players. CheckmaîtréX App is designed as
            a shared home for clubs, conversations, and the people who keep the
            game alive.
          </p>
        </header>

        <div className="cxp-community-grid">
          <div className="cxp-community-panel cxp-glass" data-motion="community-center">
            <div className="cxp-community-constellation" role="img" aria-label="Community constellation preview around the CheckmaîtréX App sigil">
              <span className="cxp-community-ring cxp-community-ring--a" data-motion="community-ring-a" aria-hidden="true" />
              <span className="cxp-community-ring cxp-community-ring--b" data-motion="community-ring-b" aria-hidden="true" />

              <svg className="cxp-community-links" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                {linkCoords.map((link, index) => (
                  <line
                    key={index}
                    x1="50"
                    y1="50"
                    x2={link.x2}
                    y2={link.y2}
                    data-motion="community-link"
                    pathLength="1"
                  />
                ))}
              </svg>

              {communityNodes.map((node) => (
                <span
                  key={node.label}
                  className={`cxp-community-node-slot ${node.className}`}
                >
                  <span className="cxp-community-node" data-motion="community-node">
                    <i aria-hidden="true">
                      <UserRound size={13} />
                    </i>
                    <small>{node.label}</small>
                  </span>
                </span>
              ))}

              <span className="cxp-community-core" aria-hidden="true">
                <span className="cxp-community-halo" data-motion="community-halo" />
                <img src={checkmaitrexLogo} alt="" />
              </span>
            </div>

            <div className="cxp-community-chips">
              {chips.map((chip) => {
                const Icon = chip.icon
                return (
                  <span key={chip.label} data-motion="community-chip">
                    <Icon size={13} aria-hidden="true" />
                    {chip.label}
                  </span>
                )
              })}
            </div>
          </div>

          <div className="cxp-community-side">
            <div className="cxp-community-clubs">
              {clubs.map((club) => (
                <article key={club.name} className="cxp-community-club cxp-glass" data-motion="community-club">
                  <span className="cxp-community-club-icon" aria-hidden="true">
                    <Shield size={16} />
                  </span>
                  <div>
                    <strong>{club.name}</strong>
                    <small>{club.meta}</small>
                  </div>
                  <span className="cxp-tag">CONCEPT</span>
                </article>
              ))}
            </div>

            <div className="cxp-community-discussions">
              {discussions.map((discussion) => (
                <article key={discussion.title} className="cxp-community-discussion cxp-glass" data-motion="community-discussion">
                  <MessageCircle size={15} aria-hidden="true" />
                  <div>
                    <strong>{discussion.title}</strong>
                    <small>{discussion.meta}</small>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>

        <p className="cxp-section-note" data-motion="community-note">
          Community visualization is a frontend concept. Players, clubs, and
          discussions shown are illustrative; no social service is connected.
        </p>
      </MotionScope>
    </section>
  )
}
