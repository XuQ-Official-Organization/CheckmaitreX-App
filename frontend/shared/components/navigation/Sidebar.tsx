
import { NavLink } from 'react-router-dom'
import {
  House,
  Swords,
  Puzzle,
  GraduationCap,
  Video,
  BookOpen,
  Compass,
  Dumbbell,
  Lightbulb,
  Eye,
  AlignJustify,
  Users,
  Trophy,
  BarChart3,
  MessageCircle,
  Network,
  UserRound,
  Award,
  History,
  Flame,
  Building2,
  ShoppingBag,
  Settings,
  LifeBuoy,
} from 'lucide-react'

import { useState } from 'react'
import checkmaitrexLogo from '../../assets/logos/CheckmaitreX-App-Logo.png'

const navigation = [
  {
    title: 'MAIN',
    items: [
      { label: 'Home', path: '/', icon: House, disabled: false, external: false },
      { label: 'Play', path: '/play', icon: Swords, disabled: false, external: false },
      { label: 'Puzzles', path: '/puzzles', icon: Puzzle, disabled: false, external: false },
      { label: 'Learn', path: '/learn', icon: GraduationCap, disabled: false, external: false },
      { label: 'Watch', path: '/watch', icon: Video, disabled: false, external: false },
    ],
  },
  {
    title: 'CHESS & TRAINING',
    items: [
      { label: 'Analysis', path: '/analysis', icon: BookOpen, disabled: false, external: false },
      { label: 'Opening Explorer', path: '/openings', icon: Compass, disabled: false, external: false },
      { label: 'Practice', path: '', icon: Dumbbell, disabled: true, external: false },
      { label: 'Insights', path: '', icon: Lightbulb, disabled: true, external: false },
      { label: 'Vision', path: '', icon: Eye, disabled: true, external: false },
    ],
  },
  {
    title: 'COMMUNITY & COMPETITION',
    items: [
      { label: 'More', path: '/more', icon: AlignJustify, disabled: false, external: false },
      { label: 'Community', path: '', icon: Users, disabled: true, external: false },
      { label: 'Tournaments', path: '/play/tournaments', icon: Trophy, disabled: false, external: false },
      { label: 'Leaderboard', path: '/leaderboard', icon: BarChart3, disabled: false, external: false },
      { label: 'Friends', path: '/profile/friends', icon: UserRound, disabled: false, external: false },
      { label: 'Messages', path: '', icon: MessageCircle, disabled: true, external: false },
      { label: 'Clubs & Teams', path: '', icon: Network, disabled: true, external: false },
    ],
  },
  {
    title: 'PLAYER CENTER',
    items: [
      { label: 'My Profile', path: '/profile', icon: UserRound, disabled: false, external: false },
      { label: 'Ratings', path: '/profile/ratings', icon: BarChart3, disabled: false, external: false },
      { label: 'Achievements', path: '/profile/achievements', icon: Award, disabled: false, external: false },
      { label: 'Game History', path: '/history', icon: History, disabled: false, external: false },
      { label: 'Streak', path: '/streak', icon: Flame, disabled: false, external: false },
    ],
  },
  {
    title: 'PLATFORM & SERVICES',
    items: [
      { label: 'Corporate Management', path: '', icon: Building2, disabled: true, external: false },
      {
        label: 'Official Store',
        path: 'https://checkmaitrex-official-store.pages.dev',
        icon: ShoppingBag,
        disabled: false,
        external: true,
      },
      { label: 'Settings', path: '/settings', icon: Settings, disabled: false, external: false },
      { label: 'Help & Support', path: '', icon: LifeBuoy, disabled: true, external: false },
    ],
  },
]

const mobileNavigation = [
  { label: 'Home', path: '/', icon: House },
  { label: 'Play', path: '/play', icon: Swords },
  { label: 'Puzzles', path: '/puzzles', icon: Puzzle },
  { label: 'Learn', path: '/learn', icon: GraduationCap },
  { label: 'Watch', path: '/watch', icon: Video },
  { label: 'More', path: '/more', icon: AlignJustify },
]

function Sidebar() {
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem('cx-sidebar-collapsed') === 'true'
    } catch {
      return false
    }
  })

  const [mobileNavExpanded, setMobileNavExpanded] = useState(false)

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev
      try {
        localStorage.setItem('cx-sidebar-collapsed', String(next))
      } catch {
        // localStorage optional
      }
      return next
    })
  }

  return (
    <>
      <aside
        className={`sidebar desktop-sidebar glass-nav glass-refract ${collapsed ? 'collapsed' : ''}`}
        aria-label="Main sidebar"
      >
        <div className="sidebar-brand">
          <img
            src={checkmaitrexLogo}
            alt="CheckmaîtréX Logo"
            className="sidebar-brand-logo"
          />

          {!collapsed && (
            <div className="sidebar-brand-text">
              <div className="sidebar-brand-name">
                CheckmaîtréX App
              </div>

              <div className="sidebar-brand-caption">
                OFFICIAL WEB PLATFORM
              </div>
            </div>
          )}
        </div>

        <nav className="sidebar-navigation" aria-label="Primary">
          {navigation.map((section) => (
            <div className="sidebar-section" key={section.title}>
              {!collapsed && (
                <div className="sidebar-section-title">
                  {section.title}
                </div>
              )}

              {section.items.map((item) => {
                const Icon = item.icon

                if (item.disabled) {
                  return (
                    <div
                      key={item.label}
                      className="sidebar-link disabled"
                      aria-disabled="true"
                      title={collapsed ? item.label : 'Not available yet'}
                    >
                      <Icon size={18} strokeWidth={1.8} />
                      {!collapsed && <span>{item.label}</span>}
                    </div>
                  )
                }

                if (item.external) {
                  return (
                    <a
                      key={item.label}
                      href={item.path}
                      target="_blank"
                      rel="noreferrer"
                      className="sidebar-link"
                      title={collapsed ? item.label : undefined}
                    >
                      <Icon size={18} strokeWidth={1.8} />
                      {!collapsed && <span>{item.label}</span>}
                    </a>
                  )
                }

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === '/'}
                    className={({ isActive }) =>
                      `sidebar-link${isActive ? ' active' : ''}`
                    }
                    title={collapsed ? item.label : undefined}
                  >
                    <Icon size={18} strokeWidth={1.8} />
                    {!collapsed && <span>{item.label}</span>}
                  </NavLink>
                )
              })}
            </div>
          ))}
        </nav>

        <button
          type="button"
          className="sidebar-collapse-toggle"
          onClick={toggleCollapsed}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!collapsed}
        >
          {collapsed ? '▶' : '◀'}
        </button>

        {!collapsed && (
          <div className="sidebar-footer">
            <div className="sidebar-footer-copyright">
              © {new Date().getFullYear()} CheckmaîtréX App
              <span>•</span>
              All rights reserved.
            </div>


            <div className="sidebar-footer-tagline">
              Calculate. Conquer. Checkmate.
            </div>

            <a href="/legal" className="sidebar-footer-legal">
              Legal Center
            </a>
          </div>
        )}
      </aside>

      <nav className="mobile-bottom-nav glass-nav glass-refract" aria-label="Primary mobile">
        <div className="mobile-nav-scroll">
          {mobileNavigation.slice(0, 3).map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `mobile-nav-link${isActive ? ' active' : ''}`
                }
              >
                <Icon size={20} strokeWidth={1.8} />
                <span>{item.label}</span>
              </NavLink>
            )
          })}

          <button
            type="button"
            className="mobile-nav-arrow"
            onClick={() => setMobileNavExpanded((v) => !v)}
            aria-label={mobileNavExpanded ? 'Collapse navigation' : 'Expand navigation'}
            aria-expanded={mobileNavExpanded}
          >
            {mobileNavExpanded ? '▼' : '▲'}
          </button>

          {mobileNavigation.slice(3).map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `mobile-nav-link${isActive ? ' active' : ''}`
                }
              >
                <Icon size={20} strokeWidth={1.8} />
                <span>{item.label}</span>
              </NavLink>
            )
          })}
        </div>

        {mobileNavExpanded && (
          <div className="mobile-nav-expanded">
            {mobileNavigation.map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={`exp-${item.path}`}
                  to={item.path}
                  end={item.path === '/'}
                  className={({ isActive }) =>
                    `mobile-nav-expanded-link${isActive ? ' active' : ''}`
                  }
                  onClick={() => setMobileNavExpanded(false)}
                >
                  <Icon size={22} strokeWidth={1.8} />
                  <span>{item.label}</span>
                </NavLink>
              )
            })}
          </div>
        )}
      </nav>
    </>
  )
}

export default Sidebar
