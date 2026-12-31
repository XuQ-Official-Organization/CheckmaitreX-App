import checkmaitrexLogo from '../../../shared/assets/logos/CheckmaitreX-App-Logo.png'
import MotionScope from '../../motion/MotionScope.tsx'

const platformNodes = [
  { label: 'Play', className: 'is-1' },
  { label: 'Learn', className: 'is-2' },
  { label: 'Watch', className: 'is-3' },
  { label: 'Identity', className: 'is-4' },
  { label: 'Community', className: 'is-5' },
  { label: 'MaîtronX', className: 'is-6' },
] as const

const platformLinks = [
  { x2: 50, y2: 6 },
  { x2: 91, y2: 26 },
  { x2: 91, y2: 74 },
  { x2: 50, y2: 94 },
  { x2: 9, y2: 74 },
  { x2: 9, y2: 26 },
]

const pillars = [
  {
    index: '01',
    title: 'The board comes first',
    body: 'Every module is built around real chess thinking — not a generic dashboard with chess icons attached.',
  },
  {
    index: '02',
    title: 'One player identity',
    body: 'Your profile, ratings, history, and achievements belong to one connected story across the platform.',
  },
  {
    index: '03',
    title: 'Cinematic by design',
    body: 'Dark glass, gold light, and deliberate motion give the game the atmosphere it deserves.',
  },
]

const stats = [
  { value: '06', label: 'core modules' },
  { value: '10', label: 'cinematic stages' },
  { value: '05', label: 'rating formats' },
]

export default function PlatformSection() {
  return (
    <section className="cxp-section cxp-platform" id="platform" aria-labelledby="cxp-platform-title">
      <MotionScope experience="landing" scope="landing-platform" className="cxp-container">
        <header className="cxp-section-head cxp-section-head--center">
          <p className="cxp-overline" data-motion="platform-overline">
            THE PLATFORM
          </p>
          <h2 id="cxp-platform-title" className="cxp-section-title" data-motion="platform-title">
            One board. <em>Every dimension.</em>
          </h2>
          <p className="cxp-section-lead" data-motion="platform-lead">
            CheckmaîtréX App is a complete chess ecosystem: an arena to play, an
            academy to train, a broadcast to watch, and a community to belong to —
            composed as one coherent experience.
          </p>
        </header>

        <div className="cxp-platform-grid">
          <div className="cxp-platform-orbit" role="img" aria-label="CheckmaîtréX App modules orbiting a central board">
            <span className="cxp-platform-ring cxp-platform-ring--outer" data-motion="platform-ring-outer" aria-hidden="true" />
            <span className="cxp-platform-ring cxp-platform-ring--inner" data-motion="platform-ring-inner" aria-hidden="true" />

            <svg className="cxp-platform-links" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              {platformLinks.map((link, index) => (
                <line
                  key={index}
                  x1="50"
                  y1="50"
                  x2={link.x2}
                  y2={link.y2}
                  data-motion="platform-link"
                  pathLength="1"
                />
              ))}
            </svg>

            <span className="cxp-platform-core" data-motion="platform-core" aria-hidden="true">
              <img src={checkmaitrexLogo} alt="" />
            </span>

            {platformNodes.map((node) => (
              <span
                key={node.label}
                className={`cxp-platform-node-slot ${node.className}`}
              >
                <span className="cxp-platform-node" data-motion="platform-node">
                  <i aria-hidden="true" />
                  <small>{node.label}</small>
                </span>
              </span>
            ))}
          </div>

          <div className="cxp-platform-pillars">
            {pillars.map((pillar) => (
              <article className="cxp-platform-pillar" key={pillar.index} data-motion="platform-pillar">
                <span className="cxp-platform-pillar-index">{pillar.index}</span>
                <div>
                  <h3>{pillar.title}</h3>
                  <p>{pillar.body}</p>
                </div>
              </article>
            ))}

            <div className="cxp-platform-stats">
              {stats.map((stat) => (
                <span key={stat.label} data-motion="platform-stat">
                  <strong>{stat.value}</strong>
                  <small>{stat.label}</small>
                </span>
              ))}
            </div>
          </div>
        </div>
      </MotionScope>
    </section>
  )
}
