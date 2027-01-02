import { useCallback, useEffect, useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import checkmaitrexLogo from '../../shared/assets/logos/CheckmaitreX-App-Logo.png'
import MotionScope from '../motion/MotionScope.tsx'
import HeroSection from './sections/HeroSection.tsx'
import PlatformSection from './sections/PlatformSection.tsx'
import PlaySection from './sections/PlaySection.tsx'
import LearnSection from './sections/LearnSection.tsx'
import WatchSection from './sections/WatchSection.tsx'
import IdentitySection from './sections/IdentitySection.tsx'
import CommunitySection from './sections/CommunitySection.tsx'
import MaitronXSection from './sections/MaitronXSection.tsx'
import FinalCtaSection from './sections/FinalCtaSection.tsx'
import LandingFooter from './sections/LandingFooter.tsx'
import { NAV_LINKS } from './landingData.ts'
import { useAuth } from '../../shared/features/auth/frontend/AuthProvider.tsx'
import './landing.css'

/**
 * Complete public landing page, shown only after the cinematic intro is
 * completed in this app session (or when returning to `/` from `/sign-in`
 * or `/register` without reloading).
 */
export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { status, requireAuth } = useAuth()
  const closeMenu = useCallback(() => setMenuOpen(false), [])

  useEffect(() => {
    if (!menuOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeMenu()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [menuOpen, closeMenu])

  return (
    <div className="cxp-landing" id="top">
      <a className="cxp-skip-link" href="#cxp-main">
        Skip to main content
      </a>

      <MotionScope experience="landing" scope="landing-nav" className="cxp-nav-wrap">
        <header className="cxp-nav" data-motion="nav-shell">
          <Link
            to="/home"
            className="cxp-nav-brand"
            aria-label="CheckmaîtréX App — home"
            data-motion="nav-brand"
            onClick={(event) => {
              if (status === 'checking') return
              if (status === 'guest') {
                event.preventDefault()
                void requireAuth('/home')
              }
            }}
          >
            <span className="cxp-nav-mark" data-motion="nav-mark">
              <img src={checkmaitrexLogo} alt="" />
            </span>
            <span className="cxp-nav-word">
              CheckmaîtréX App
              <small>THE CHESS ECOSYSTEM</small>
            </span>
          </Link>

          <nav className="cxp-nav-links" aria-label="Landing page sections">
            {NAV_LINKS.map((link) => (
              <a key={link.href} href={link.href} data-motion="nav-link">
                {link.label}
              </a>
            ))}
          </nav>

          <div className="cxp-nav-actions">
            <Link to="/sign-in" className="cxp-nav-signin" data-motion="nav-signin">
              Sign In
            </Link>
            <Link to="/register" className="cxp-btn cxp-btn--gold cxp-btn--sm cxp-nav-cta" data-motion="nav-cta">
              Register <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
            <button
              type="button"
              className="cxp-nav-toggle"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              aria-controls="cxp-mobile-menu"
              onClick={() => setMenuOpen((open) => !open)}
              data-motion="nav-toggle"
            >
              {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </button>
          </div>
        </header>

        {menuOpen && (
          <MotionScope
            experience="landing"
            scope="landing-nav-sheet"
            className="cxp-mobile-menu"
            id="cxp-mobile-menu"
          >
            <nav aria-label="Mobile landing navigation">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  data-motion="sheet-link"
                  onClick={closeMenu}
                >
                  {link.label}
                </a>
              ))}
            </nav>
            <div className="cxp-mobile-menu-actions">
              <Link to="/sign-in" className="cxp-btn cxp-btn--ghost" data-motion="sheet-action" onClick={closeMenu}>
                Sign In
              </Link>
              <Link to="/register" className="cxp-btn cxp-btn--gold" data-motion="sheet-action" onClick={closeMenu}>
                Register
              </Link>
            </div>
            <p className="cxp-mobile-menu-note" data-motion="sheet-note">
              Frontend preview · account services are not connected yet.
            </p>
          </MotionScope>
        )}
      </MotionScope>

      <main id="cxp-main">
        <HeroSection />
        <PlatformSection />
        <PlaySection />
        <LearnSection />
        <WatchSection />
        <IdentitySection />
        <CommunitySection />
        <MaitronXSection />
        <FinalCtaSection />
      </main>

      <LandingFooter />
    </div>
  )
}
