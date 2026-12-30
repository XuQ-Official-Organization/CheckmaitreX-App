import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Crown,
  Flame,
  GraduationCap,
  Menu,
  Puzzle,
  Sparkles,
  Swords,
  Target,
  Video,
  X,
} from 'lucide-react'
import checkmaitrexLogo from '../../../shared/assets/logos/CheckmaitreX-App-Logo.png'
import '../styles/LandingPage.css'

const sectionLinks = [
  { label: 'Platform', href: '#platform' },
  { label: 'Features', href: '#features' },
  { label: 'Why CheckmaîtréX', href: '#benefits' },
]

const features = [
  {
    icon: Swords,
    title: 'Play',
    copy: 'Local games, computer opponents, friend challenges, a chess coach and tournaments — built for the way you like to play.',
    to: '/play',
    cta: 'Explore Play',
  },
  {
    icon: Puzzle,
    title: 'Puzzles',
    copy: 'Sharpen tactical vision with puzzle sets, themed training, streaks, rush and storm modes.',
    to: '/puzzles',
    cta: 'Explore Puzzles',
  },
  {
    icon: GraduationCap,
    title: 'Learn',
    copy: 'Structured courses, openings, dictionary and learning tools for every level of the game.',
    to: '/learn',
    cta: 'Explore Learn',
  },
  {
    icon: Video,
    title: 'Watch',
    copy: 'Learn from the game with curated chess videos, series and featured content.',
    to: '/watch',
    cta: 'Explore Watch',
  },
  {
    icon: Sparkles,
    title: 'MaîtronX Assistant',
    copy: 'An assistant inside the platform to help you find your way around and keep improving.',
    to: '/maitronx',
    cta: 'Meet MaîtronX',
  },
  {
    icon: Flame,
    title: 'Progress that sticks',
    copy: 'Your profile, ratings, games, achievements and daily streak keep your progress visible — and your habit alive.',
    to: '/profile',
    cta: 'View profile',
  },
]

const benefits = [
  {
    icon: Target,
    title: 'Train your tactics',
    copy: 'Puzzles and themed sets turn patterns into instinct, one position at a time.',
  },
  {
    icon: GraduationCap,
    title: 'Learn step by step',
    copy: 'Go from first moves to deeper study with lessons organised by level and topic.',
  },
  {
    icon: Swords,
    title: 'Play your way',
    copy: 'Pass-and-play on one device, a game against the computer, or a challenge for a friend.',
  },
  {
    icon: Crown,
    title: 'Built for the long game',
    copy: 'Ratings, history and streaks help you measure progress across months, not minutes.',
  },
]

const boardGlyphs: Record<string, string> = {
  '0-0': '♜', '0-1': '♞', '0-2': '♝', '0-3': '♛', '0-4': '♚', '0-5': '♝', '0-6': '♞', '0-7': '♜',
  '1-1': '♟', '1-3': '♟', '1-5': '♟',
  '6-2': '♙', '6-4': '♙', '6-6': '♙',
  '7-0': '♖', '7-1': '♘', '7-2': '♗', '7-3': '♕', '7-4': '♔', '7-5': '♗', '7-6': '♘', '7-7': '♖',
}

function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)

  return (
    <div className="landing">
      <a className="landing-skip" href="#main">
        Skip to content
      </a>

      <header className="landing-header">
        <div className="landing-header-inner">
          <Link to="/" className="landing-brand">
            <img src={checkmaitrexLogo} alt="" className="landing-brand-logo" />
            <span className="landing-brand-text">
              <span className="landing-brand-name">CheckmaîtréX</span>
              <span className="landing-brand-caption">Official Web Platform</span>
            </span>
          </Link>

          <nav className="landing-nav" aria-label="Public">
            {sectionLinks.map((link) => (
              <a key={link.href} href={link.href} className="landing-nav-link">
                {link.label}
              </a>
            ))}
          </nav>

          <div className="landing-header-actions">
            <Link to="/sign-in" className="landing-btn landing-btn-ghost">
              Sign In
            </Link>
            <Link to="/register" className="landing-btn landing-btn-primary">
              Get Started
            </Link>
            <button
              type="button"
              className="landing-menu-btn"
              aria-expanded={menuOpen}
              aria-controls="landing-mobile-nav"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav id="landing-mobile-nav" className="landing-mobile-nav" aria-label="Public mobile">
            {sectionLinks.map((link) => (
              <a key={link.href} href={link.href} className="landing-mobile-link" onClick={closeMenu}>
                {link.label}
              </a>
            ))}
            <Link to="/sign-in" className="landing-mobile-link" onClick={closeMenu}>
              Sign In
            </Link>
            <Link to="/register" className="landing-btn landing-btn-primary landing-mobile-cta" onClick={closeMenu}>
              Get Started
            </Link>
          </nav>
        )}
      </header>

      <main id="main" className="landing-main">
        <section className="landing-hero" aria-labelledby="landing-hero-title">
          <div className="landing-hero-copy">
            <p className="landing-eyebrow">The next move starts here</p>
            <h1 id="landing-hero-title" className="landing-hero-title">
              Calculate. Conquer.
              <span className="landing-hero-title-accent"> Checkmate.</span>
            </h1>
            <p className="landing-hero-lede">
              CheckmaîtréX is the official chess platform of XûQ — play, train with
              puzzles, learn the game and watch great chess, all in one place.
            </p>
            <div className="landing-hero-actions">
              <Link to="/register" className="landing-btn landing-btn-primary landing-btn-lg">
                Get Started
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <a href="#features" className="landing-btn landing-btn-ghost landing-btn-lg">
                Explore the platform
              </a>
            </div>
            <p className="landing-hero-note">
              Already have an account?{' '}
              <Link to="/sign-in" className="landing-text-link">
                Sign in
              </Link>
            </p>
          </div>

          <div className="landing-hero-board" aria-hidden="true">
            <div className="landing-board-frame">
              <div className="landing-board">
                {Array.from({ length: 64 }, (_, index) => {
                  const row = Math.floor(index / 8)
                  const col = index % 8
                  const glyph = boardGlyphs[`${row}-${col}`]
                  return (
                    <span
                      key={index}
                      className={`landing-square${(row + col) % 2 === 0 ? ' is-light' : ' is-dark'}`}
                    >
                      {glyph ?? ''}
                    </span>
                  )
                })}
              </div>
            </div>
            <p className="landing-board-caption">Play · Puzzles · Learn · Watch</p>
          </div>
        </section>

        <section id="platform" className="landing-section" aria-labelledby="landing-platform-title">
          <p className="landing-eyebrow">The platform</p>
          <h2 id="landing-platform-title" className="landing-section-title">
            One home for your chess
          </h2>
          <p className="landing-section-lede">
            CheckmaîtréX brings the parts of chess improvement together: games to
            play, puzzles to sharpen you, lessons to study and chess to watch.
            Whether you are learning your first moves or preparing for your next
            tournament, the platform is organised around six places — Home, Play,
            Puzzles, Learn, Watch and More.
          </p>
          <ul className="landing-platform-points">
            <li>
              <strong>For learners</strong> — courses and tools that build understanding step by step.
            </li>
            <li>
              <strong>For competitors</strong> — games, puzzles, analysis and ratings to measure yourself against.
            </li>
            <li>
              <strong>For everyone who loves the game</strong> — watch, follow and explore chess culture.
            </li>
          </ul>
        </section>

        <section id="features" className="landing-section" aria-labelledby="landing-features-title">
          <p className="landing-eyebrow">Features</p>
          <h2 id="landing-features-title" className="landing-section-title">
            Everything on the board
          </h2>
          <div className="landing-card-grid">
            {features.map((feature) => {
              const Icon = feature.icon
              return (
                <article key={feature.title} className="landing-card">
                  <span className="landing-card-icon">
                    <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
                  </span>
                  <h3 className="landing-card-title">{feature.title}</h3>
                  <p className="landing-card-copy">{feature.copy}</p>
                  <Link to={feature.to} className="landing-card-link">
                    {feature.cta}
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </article>
              )
            })}
          </div>
        </section>

        <section id="benefits" className="landing-section" aria-labelledby="landing-benefits-title">
          <p className="landing-eyebrow">Why CheckmaîtréX</p>
          <h2 id="landing-benefits-title" className="landing-section-title">
            Made to keep you improving
          </h2>
          <div className="landing-benefit-grid">
            {benefits.map((benefit) => {
              const Icon = benefit.icon
              return (
                <article key={benefit.title} className="landing-benefit">
                  <span className="landing-card-icon">
                    <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
                  </span>
                  <h3 className="landing-card-title">{benefit.title}</h3>
                  <p className="landing-card-copy">{benefit.copy}</p>
                </article>
              )
            })}
          </div>
        </section>

        <section id="join" className="landing-join" aria-labelledby="landing-join-title">
          <h2 id="landing-join-title" className="landing-join-title">
            Your seat at the board is waiting
          </h2>
          <p className="landing-join-copy">
            Create your account to begin playing and training, or sign in if you
            already belong here.
          </p>
          <div className="landing-join-actions">
            <Link to="/register" className="landing-btn landing-btn-primary landing-btn-lg">
              Get Started
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link to="/sign-in" className="landing-btn landing-btn-ghost landing-btn-lg">
              Sign In
            </Link>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-footer-inner">
          <div className="landing-footer-brand">
            <img src={checkmaitrexLogo} alt="" className="landing-footer-logo" />
            <div>
              <p className="landing-footer-name">CheckmaîtréX</p>
              <p className="landing-footer-tagline">Calculate. Conquer. Checkmate.</p>
            </div>
          </div>

          <nav className="landing-footer-nav" aria-label="Footer">
            <a href="#platform" className="landing-footer-link">Platform</a>
            <a href="#features" className="landing-footer-link">Features</a>
            <Link to="/privacy" className="landing-footer-link">Privacy</Link>
            <Link to="/terms" className="landing-footer-link">Terms</Link>
            <Link to="/legal" className="landing-footer-link">Legal Center</Link>
          </nav>

          <p className="landing-footer-copy">
            © {new Date().getFullYear()} CheckmaîtréX · XûQ. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  )
}

export default LandingPage
