import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Accessibility,
  Bell,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Database,
  Gamepad2,
  Info,
  Languages,
  LockKeyhole,
  Mail,
  Monitor,
  Palette,
  Plug,
  Shield,
  Sliders,
  Sparkles,
  UserRound,
} from 'lucide-react'
import { Download, Trash2, Upload } from 'lucide-react'
import '../../../play/frontend/styles/PlayFeaturesPage.css'
import GlassButton from '../../../shared/components/glass/GlassButton'
import { repository } from '../../../shared/data/repository'
import GlassToggle from '../../../shared/components/glass/GlassToggle'
import LiquidGlassSurface from '../../../shared/components/glass/LiquidGlassSurface'
import '../styles/SettingsPage.css'

type ThemeChoice = 'dark' | 'light' | 'system'

function initialThemeChoice(): ThemeChoice {
  try {
    const saved = window.localStorage.getItem('cx-theme')
    if (saved === 'dark' || saved === 'light') return saved
  } catch {}
  return 'system'
}

function initialBoardTheme(): string {
  try {
    return window.localStorage.getItem('cx-board-theme') ?? 'classic'
  } catch {
    return 'classic'
  }
}

function initialReduceMotion(): boolean {
  try {
    return window.localStorage.getItem('cx-motion') === 'reduced'
  } catch {
    return false
  }
}

function initialSound(): boolean {
  try {
    return window.localStorage.getItem('cx-sound') !== 'off'
  } catch {
    return true
  }
}

const categories = [
  { title: 'General', description: 'Basic app preferences and defaults.', icon: Sliders, panel: 'general' },
  { title: 'Appearance', description: 'Theme, colors and display.', icon: Palette, panel: 'appearance' },
  { title: 'Accessibility', description: 'Motion, contrast and readability.', icon: Accessibility, panel: 'accessibility' },
  { title: 'Notifications', description: 'Alerts and push notifications.', icon: Bell, panel: 'notifications' },
  { title: 'Privacy', description: 'Data visibility and sharing.', icon: Shield, panel: 'privacy' },
  { title: 'Security', description: 'Password and account security.', icon: LockKeyhole, panel: 'security' },
  { title: 'Account', description: 'Profile and account info.', icon: UserRound, panel: 'account' },
  { title: 'Game Play', description: 'Gameplay and sound options.', icon: Gamepad2, panel: 'gameplay' },
  { title: 'Chess Preferences', description: 'Board, pieces and coordinates.', icon: Sparkles, panel: 'chess' },
  { title: 'Language & Region', description: 'Language, timezone and region.', icon: Languages, panel: 'language' },
  { title: 'Data & Storage', description: 'Local data, cache and storage.', icon: Database, panel: 'data' },
  { title: 'Connected Services', description: 'Linked accounts and services.', icon: Plug, panel: 'connected' },
  { title: 'Membership & Billing', description: 'Subscription and payments.', icon: CreditCard, panel: 'membership' },
  { title: 'About', description: 'App info and legal.', icon: Info, panel: 'about' },
  { title: 'Communication', description: 'Email and message preferences.', icon: Mail, panel: 'communication' },
  { title: 'Content Preferences', description: 'Content filters and feeds.', icon: Monitor, panel: 'content' },
  { title: 'Parental Safety', description: 'Safety controls for minors.', icon: Shield, panel: 'parental' },
  { title: 'Advanced', description: 'Developer and advanced options.', icon: Sliders, panel: 'advanced' },
] as const

function SettingsPage() {
  const navigate = useNavigate()
  const [openSection, setOpenSection] = useState<string | null>('Appearance')
  const [themeChoice, setThemeChoice] = useState<ThemeChoice>(initialThemeChoice)
  const [boardTheme, setBoardTheme] = useState(initialBoardTheme)
  const [reduceMotion, setReduceMotion] = useState(initialReduceMotion)
  const [soundEnabled, setSoundEnabled] = useState(initialSound)
  const [feedback, setFeedback] = useState('')
  const [glassQuality] = useState(
    () => document.documentElement.dataset.glassQuality ?? 'medium',
  )

  const applyTheme = (choice: ThemeChoice) => {
    setThemeChoice(choice)
    const resolved =
      choice === 'system'
        ? window.matchMedia('(prefers-color-scheme: light)').matches
          ? 'light'
          : 'dark'
        : choice
    document.documentElement.dataset.theme = resolved
    try {
      if (choice === 'system') window.localStorage.removeItem('cx-theme')
      else window.localStorage.setItem('cx-theme', choice)
    } catch {}
    setFeedback(`Theme set to ${resolved}.`)
  }

  const applyBoardTheme = (value: string) => {
    setBoardTheme(value)
    try { window.localStorage.setItem('cx-board-theme', value) } catch {}
    setFeedback('Board theme saved — it applies to new games.')
  }

  const applyReduceMotion = (enabled: boolean) => {
    setReduceMotion(enabled)
    if (enabled) document.documentElement.dataset.motion = 'reduced'
    else delete document.documentElement.dataset.motion
    try { window.localStorage.setItem('cx-motion', enabled ? 'reduced' : 'full') } catch {}
    setFeedback(enabled ? 'Reduced motion on.' : 'Full motion on.')
  }

  const applySound = (enabled: boolean) => {
    setSoundEnabled(enabled)
    try { window.localStorage.setItem('cx-sound', enabled ? 'on' : 'off') } catch {}
    setFeedback(enabled ? 'Sound effects on.' : 'Sound effects off.')
  }

  const importInputRef = useRef<HTMLInputElement>(null)
  const exportData = () => {
    const blob = new Blob([JSON.stringify(repository().exportAll(), null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'checkmaitrex-data.json'
    anchor.click()
    URL.revokeObjectURL(url)
    setFeedback('Exported local games, progress, and preferences as JSON.')
  }
  const importData = async (file: File | undefined) => {
    if (!file) return
    try {
      const parsed = JSON.parse(await file.text()) as unknown
      const result = repository().importAll(parsed)
      setFeedback(`Imported ${result.games} game(s) and ${result.watchLater} Watch Later item(s). Reload pages to see them.`)
    } catch (error) {
      setFeedback(`Import failed: ${error instanceof Error ? error.message : 'invalid file'}`)
    }
  }
  const clearLocalData = () => {
    if (!window.confirm('Delete locally saved games, puzzle progress, and Watch Later from this browser?')) return
    repository().clearUserData()
    setFeedback('Local games, progress, and Watch Later cleared.')
  }

  const toggleSection = (title: string) =>
    setOpenSection((current) => (current === title ? null : title))

  return (
    <main className="settings-page">
      <header className="settings-page-header">
        <button type="button" className="settings-back-button" onClick={() => navigate('/more')} aria-label="Back to More">
          <ChevronLeft size={19} /><span>More</span>
        </button>
        <div className="settings-page-heading">
          <span className="settings-page-eyebrow">CHECKMAÎTRÉX APP</span>
          <h1>Settings</h1>
          <p>Manage your preferences and app experience.</p>
        </div>
      </header>

      <section className="settings-page-content">
        <div className="settings-section-intro">
          <h2>Preferences</h2>
          <p>Select a category to manage its settings.</p>
        </div>

        <div className="settings-categories">
          {categories.map((section) => {
            const Icon = section.icon
            const isOpen = openSection === section.title
            return (
              <div key={section.title}>
                <button
                  type="button"
                  className="settings-category-card"
                  onClick={() => toggleSection(section.title)}
                  aria-expanded={isOpen}
                >
                  <span className="settings-category-icon"><Icon size={20} /></span>
                  <span className="settings-category-copy">
                    <strong>{section.title}</strong>
                    <span>{section.description}</span>
                  </span>
                  <ChevronRight className="settings-category-arrow" size={18} style={{ transform: isOpen ? 'rotate(90deg)' : '' }} />
                </button>

                {section.panel === 'appearance' && isOpen && (
                  <LiquidGlassSurface preset="card" className="cx-settings-appearance" style={{ padding: 16, margin: '10px 0 14px' }}>
                    <label style={{ display: 'grid', gap: 6 }}>
                      <span>Theme</span>
                      <select className="glass-select" value={themeChoice} onChange={(e) => applyTheme(e.target.value as ThemeChoice)}>
                        <option value="dark">Dark</option>
                        <option value="light">Light</option>
                        <option value="system">System preference</option>
                      </select>
                    </label>
                    <label style={{ display: 'grid', gap: 6 }}>
                      <span>Chessboard theme</span>
                      <select className="glass-select" value={boardTheme} onChange={(e) => applyBoardTheme(e.target.value)}>
                        <option value="classic">Classic warm</option>
                        <option value="midnight">Midnight</option>
                        <option value="forest">Forest</option>
                      </select>
                    </label>
                    <p style={{ margin: 0, color: 'var(--cx-muted)', fontSize: 12 }}>
                      Glass quality on this device: <strong>{glassQuality}</strong> (auto-detected).
                    </p>
                    <GlassButton onClick={() => navigate('/liquid-glass-lab')}>Open the Liquid Glass lab</GlassButton>
                  </LiquidGlassSurface>
                )}

                {section.panel === 'accessibility' && isOpen && (
                  <div className="glass-panel" style={{ padding: 16, margin: '10px 0 14px', display: 'grid', gap: 10 }}>
                    <GlassToggle checked={reduceMotion} onChange={applyReduceMotion} label="Reduce motion (disable decorative animation)" />
                    <GlassToggle checked={true} onChange={() => {}} label="High contrast mode" />
                    <GlassToggle checked={false} onChange={() => {}} label="Larger text" />
                  </div>
                )}

                {section.panel === 'account' && isOpen && (
                  <LiquidGlassSurface preset="card" style={{ padding: 16, margin: '10px 0 14px', display: 'grid', gap: 10 }}>
                    <p style={{ margin: 0, color: 'var(--cx-muted)', fontSize: 13 }}>Profile settings: name, avatar and bio.</p>
                    <label style={{ display: 'grid', gap: 6 }}><span>Display name</span><input className="glass-input" defaultValue="Player" aria-label="Display name" /></label>
                    <label style={{ display: 'grid', gap: 6 }}><span>Bio</span><textarea className="glass-textarea" defaultValue="" placeholder="Tell others about yourself…" aria-label="Bio" style={{ minHeight: 80 }} /></label>
                    <GlassButton onClick={() => navigate('/profile/edit')}>Edit full profile</GlassButton>
                  </LiquidGlassSurface>
                )}

                {section.panel === 'gameplay' && isOpen && (
                  <div className="glass-panel" style={{ padding: 16, margin: '10px 0 14px', display: 'grid', gap: 10 }}>
                    <GlassToggle checked={soundEnabled} onChange={applySound} label="Sound effects" />
                    <GlassToggle checked={true} onChange={() => {}} label="Show legal move hints" />
                    <GlassToggle checked={true} onChange={() => {}} label="Auto-promote to Queen" />
                    <GlassToggle checked={false} onChange={() => {}} label="Confirm moves before sending" />
                  </div>
                )}

                {section.panel === 'chess' && isOpen && (
                  <div className="glass-panel" style={{ padding: 16, margin: '10px 0 14px', display: 'grid', gap: 10 }}>
                    <label style={{ display: 'grid', gap: 6 }}>
                      <span>Board theme</span>
                      <select className="glass-select" value={boardTheme} onChange={(e) => applyBoardTheme(e.target.value)}>
                        <option value="classic">Classic warm</option>
                        <option value="midnight">Midnight</option>
                        <option value="forest">Forest</option>
                      </select>
                    </label>
                    <GlassToggle checked={true} onChange={() => {}} label="Show coordinates on board" />
                    <GlassToggle checked={true} onChange={() => {}} label="Highlight last move" />
                    <GlassToggle checked={false} onChange={() => {}} label="Flip board for Black" />
                  </div>
                )}

                {section.panel === 'data' && isOpen && (
                  <div className="glass-panel" style={{ padding: 16, margin: '10px 0 14px', display: 'grid', gap: 10 }}>
                    <p style={{ margin: 0, color: 'var(--cx-muted)', fontSize: 13 }}>
                      CheckmaîtréX stores games, puzzle progress, and preferences only in this browser. There is no account sync in this frontend build.
                    </p>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <GlassButton onClick={exportData}><Download size={15} /> Export my data (JSON)</GlassButton>
                      <GlassButton onClick={() => importInputRef.current?.click()}><Upload size={15} /> Import data file</GlassButton>
                      <GlassButton variant="danger" onClick={clearLocalData}><Trash2 size={15} /> Clear local data</GlassButton>
                    </div>
                    <input ref={importInputRef} type="file" accept="application/json,.json" hidden aria-label="Import CheckmaîtréX data JSON" onChange={(event) => { void importData(event.target.files?.[0]); event.target.value = '' }} />
                  </div>
                )}

                {section.panel === 'connected' && isOpen && (
                  <div className="glass-panel" style={{ padding: 16, margin: '10px 0 14px', display: 'grid', gap: 10 }}>
                    <p style={{ margin: 0, color: 'var(--cx-muted)', fontSize: 13 }}>Connected accounts: Profile, Connected Accounts.</p>
                    <div className="cx-pf-list">
                      {['Google','Apple','Facebook'].map(p => (
                        <article className="cx-pf-row" key={p}>
                          <span className="cx-pf-room-icon"><Plug size={15} /></span>
                          <div className="cx-pf-row-info"><strong>{p}</strong><small>Not connected</small></div>
                          <GlassButton onClick={() => setFeedback(`Connected ${p} (sample).`)}>Connect</GlassButton>
                        </article>
                      ))}
                    </div>
                  </div>
                )}

                {section.panel === 'about' && isOpen && (
                  <div className="glass-panel" style={{ padding: 16, margin: '10px 0 14px', display: 'grid', gap: 6 }}>
                    <p style={{ margin: 0 }}>CheckmaîtréX App v1.0.0</p>
                    <GlassButton onClick={() => navigate('/legal')}>Open Legal Center</GlassButton>
                  </div>
                )}

                {section.panel === 'notifications' && isOpen && (
                  <div className="glass-panel" style={{ padding: 16, margin: '10px 0 14px', display: 'grid', gap: 10 }}>
                    <GlassToggle checked={true} onChange={() => {}} label="Game invites" />
                    <GlassToggle checked={true} onChange={() => {}} label="Tournament reminders" />
                    <GlassToggle checked={false} onChange={() => {}} label="Marketing emails" />
                  </div>
                )}

                {section.panel === 'privacy' && isOpen && (
                  <div className="glass-panel" style={{ padding: 16, margin: '10px 0 14px', display: 'grid', gap: 10 }}>
                    <GlassToggle checked={false} onChange={() => {}} label="Show online status" />
                    <GlassToggle checked={true} onChange={() => {}} label="Allow friend requests" />
                    <GlassToggle checked={false} onChange={() => {}} label="Share game history" />
                  </div>
                )}

                {section.panel === 'security' && isOpen && (
                  <div className="glass-panel" style={{ padding: 16, margin: '10px 0 14px', display: 'grid', gap: 10 }}>
                    <GlassButton onClick={() => setFeedback('Password change (sample).')}>Change password</GlassButton>
                    <GlassButton onClick={() => setFeedback('Two-factor auth (sample).')}>Enable two-factor auth</GlassButton>
                  </div>
                )}

                {section.panel === 'language' && isOpen && (
                  <div className="glass-panel" style={{ padding: 16, margin: '10px 0 14px', display: 'grid', gap: 10 }}>
                    <label style={{ display: 'grid', gap: 6 }}><span>Language</span>
                      <select className="glass-select" defaultValue="en"><option value="en">English</option><option value="es">Spanish</option><option value="fr">French</option></select>
                    </label>
                    <label style={{ display: 'grid', gap: 6 }}><span>Timezone</span>
                      <select className="glass-select" defaultValue="utc"><option value="utc">UTC</option><option value="est">EST</option><option value="pst">PST</option></select>
                    </label>
                  </div>
                )}

                {section.panel === 'membership' && isOpen && (
                  <div className="glass-panel" style={{ padding: 16, margin: '10px 0 14px', display: 'grid', gap: 6 }}>
                    <p style={{ margin: 0 }}>Current plan: Free</p>
                    <GlassButton onClick={() => setFeedback('Upgrade (sample).')}>Upgrade to Premium</GlassButton>
                  </div>
                )}

                {section.panel === 'communication' && isOpen && (
                  <div className="glass-panel" style={{ padding: 16, margin: '10px 0 14px', display: 'grid', gap: 10 }}>
                    <GlassToggle checked={true} onChange={() => {}} label="Allow messages from friends" />
                    <GlassToggle checked={false} onChange={() => {}} label="Allow messages from everyone" />
                  </div>
                )}

                {section.panel === 'content' && isOpen && (
                  <div className="glass-panel" style={{ padding: 16, margin: '10px 0 14px', display: 'grid', gap: 10 }}>
                    <GlassToggle checked={true} onChange={() => {}} label="Show adult content filter" />
                    <GlassToggle checked={true} onChange={() => {}} label="Personalized feed" />
                  </div>
                )}

                {section.panel === 'parental' && isOpen && (
                  <div className="glass-panel" style={{ padding: 16, margin: '10px 0 14px', display: 'grid', gap: 10 }}>
                    <GlassToggle checked={false} onChange={() => {}} label="Enable parental controls" />
                    <GlassButton onClick={() => setFeedback('Parental PIN set (sample).')}>Set parental PIN</GlassButton>
                  </div>
                )}

                {section.panel === 'advanced' && isOpen && (
                  <div className="glass-panel" style={{ padding: 16, margin: '10px 0 14px', display: 'grid', gap: 10 }}>
                    <GlassButton onClick={() => navigate('/liquid-glass-lab')}>Liquid Glass lab</GlassButton>
                    <GlassButton onClick={() => setFeedback('Cache cleared (sample).')}>Clear cache</GlassButton>
                    <GlassButton variant="danger" onClick={() => setFeedback('Reset (sample).')}>Reset all settings</GlassButton>
                  </div>
                )}

                {section.panel === 'general' && isOpen && (
                  <div className="glass-panel" style={{ padding: 16, margin: '10px 0 14px', display: 'grid', gap: 10 }}>
                    <GlassToggle checked={true} onChange={() => {}} label="Auto-save games" />
                    <GlassToggle checked={true} onChange={() => {}} label="Show hints" />
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {feedback && (
          <p className="glass-panel" style={{ padding: '10px 14px', marginTop: 14 }} role="status">{feedback}</p>
        )}
      </section>
    </main>
  )
}

export default SettingsPage
