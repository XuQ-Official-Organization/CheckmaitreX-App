import { ArrowUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'
import checkmaitrexLogo from '../../../shared/assets/logos/CheckmaitreX-App-Logo.png'
import MotionScope from '../../motion/MotionScope.tsx'
import { useAuth } from '../../../shared/features/auth/frontend/AuthProvider.tsx'

const footerColumns = [
  {
    title: 'PLATFORM',
    links: [
      { label: 'Play', to: '/play' },
      { label: 'Puzzles', to: '/puzzles' },
      { label: 'Learn', to: '/learn' },
      { label: 'Watch', to: '/watch' },
      { label: 'More', to: '/more' },
    ],
  },
  {
    title: 'PLAYER',
    links: [
      { label: 'Home', to: '/home' },
      { label: 'MaîtronX', to: '/maitronx' },
      { label: 'My Profile', to: '/profile' },
      { label: 'Ratings', to: '/profile/ratings' },
      { label: 'Game History', to: '/profile/games' },
      { label: 'Achievements', to: '/profile/achievements' },
    ],
  },
  {
    title: 'LEGAL',
    links: [
      { label: 'Legal Center', to: '/legal' },
      { label: 'Terms', to: '/terms' },
      { label: 'Privacy', to: '/privacy' },
      { label: 'Cookies', to: '/cookies' },
      { label: 'Fair Play', to: '/fair-play' },
      { label: 'AI Policy', to: '/ai-policy' },
      { label: 'Community Guidelines', to: '/community-guidelines' },
    ],
  },
]

const footerLinkCount = footerColumns.reduce(
  (total, column) => total + column.links.length,
  0,
)

// Public/legal footer targets stay reachable without an account; everything
// else in the footer leads to authenticated app content.
const PUBLIC_PATHS = [
  'legal',
  'terms',
  'privacy',
  'cookies',
  'copyright',
  'licenses',
  'community-guidelines',
  'fair-play',
  'child-safety',
  'membership-terms',
  'refund-policy',
  'ai-policy',
]

function isPublicPath(pathname: string): boolean {
  const clean = pathname.replace(/^\/+|\/+$/g, '')
  return PUBLIC_PATHS.some((p) => clean === p || clean.startsWith(`${p}/`))
}

function FooterLink({ to, children }: { to: string; children: ReactNode }) {
  const { status, requireAuth } = useAuth()
  return (
    <Link
      to={to}
      data-motion="footer-link"
      onClick={(event) => {
        if (isPublicPath(to)) return
        // While the session is still resolving, let the route render its gate;
        // RequireAuth decides once the session check completes.
        if (status === 'checking') return
        // Never let an unauthenticated visitor navigate into the app; show
        // the sign-in/sign-up modal instead.
        if (status === 'guest') {
          event.preventDefault()
          void requireAuth(to)
        }
      }}
    >
      {children}
    </Link>
  )
}

export default function LandingFooter() {
  return (
    <MotionScope experience="landing" scope="landing-footer" className="cxp-footer" aria-label="CheckmaîtréX App footer">
      <footer>
        <div className="cxp-container">
          <div className="cxp-footer-top">
            <div className="cxp-footer-brand" data-motion="footer-brand">
              <span className="cxp-footer-mark" data-motion="footer-mark">
                <img src={checkmaitrexLogo} alt="" />
              </span>
              <div>
                <strong>CheckmaîtréX App</strong>
                <small data-motion="footer-tagline">Calculate. Conquer. Checkmate.</small>
              </div>
            </div>

            <p className="cxp-footer-line" data-motion="footer-line">
              The official CheckmaîtréX App web platform — a single dark-gold home
              for the board, the lessons, the broadcast, and the people who play.
            </p>
          </div>

          <div className="cxp-footer-columns">
            {footerColumns.map((column) => (
              <nav key={column.title} className="cxp-footer-col" aria-label={`${column.title} links`} data-motion="footer-col">
                <span className="cxp-mini-title">{column.title}</span>
                {column.links.map((link) => (
                  <FooterLink key={link.to} to={link.to}>
                    {link.label}
                  </FooterLink>
                ))}
              </nav>
            ))}
          </div>

          <div className="cxp-footer-rule" data-motion="footer-rule" aria-hidden="true" />

          <div className="cxp-footer-bottom" data-motion="footer-bottom">
            <span>© {new Date().getFullYear()} CheckmaîtréX App. All rights reserved.</span>
            <span className="cxp-footer-bottom-note">
              Public entry is a frontend preview. Account and platform services
              require the backend integration.
            </span>
            <a href="#top" className="cxp-footer-top-link" data-motion="footer-link">
              Back to top <ArrowUp size={13} aria-hidden="true" />
            </a>
          </div>

          <span className="cxp-visually-hidden">Footer navigation contains {footerLinkCount} links.</span>
        </div>
      </footer>
    </MotionScope>
  )
}
