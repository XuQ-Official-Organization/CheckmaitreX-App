
import { useNavigate } from 'react-router-dom'
import {
  Accessibility,
  Bell,
  ChevronLeft,
  ChevronRight,
  Gamepad2,
  Info,
  LockKeyhole,
  Palette,
  UserRound,
} from 'lucide-react'
import '../styles/SettingsPage.css'

const settingsSections = [
  {
    title: 'Account',
    description: 'Manage your profile and account information.',
    icon: UserRound,
    path: '/settings/account',
  },
  {
    title: 'Appearance',
    description: 'Customize the look and display of CheckmaîtréX.',
    icon: Palette,
    path: '/settings/appearance',
  },
  {
    title: 'Gameplay',
    description: 'Configure your chess and playing preferences.',
    icon: Gamepad2,
    path: '/settings/gameplay',
  },
  {
    title: 'Notifications',
    description: 'Choose which updates and alerts you receive.',
    icon: Bell,
    path: '/settings/notifications',
  },
  {
    title: 'Privacy & Safety',
    description: 'Manage visibility, privacy, and safety preferences.',
    icon: LockKeyhole,
    path: '/settings/privacy',
  },
  {
    title: 'Accessibility',
    description: 'Adjust options that make the app easier to use.',
    icon: Accessibility,
    path: '/settings/accessibility',
  },
  {
    title: 'About',
    description: 'View information about CheckmaîtréX App.',
    icon: Info,
    path: '/settings/about',
  },
]

function SettingsPage() {
  const navigate = useNavigate()

  return (
    <main className="settings-page">
      <header className="settings-page-header">
        <button
          type="button"
          className="settings-back-button"
          onClick={() => navigate('/more')}
          aria-label="Back to More"
        >
          <ChevronLeft size={19} />
          <span>More</span>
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
          {settingsSections.map((section) => {
            const Icon = section.icon

            return (
              <button
                type="button"
                className="settings-category-card"
                key={section.title}
                onClick={() => navigate(section.path)}
              >
                <span className="settings-category-icon">
                  <Icon size={20} />
                </span>

                <span className="settings-category-copy">
                  <strong>{section.title}</strong>
                  <span>{section.description}</span>
                </span>

                <ChevronRight
                  className="settings-category-arrow"
                  size={18}
                />
              </button>
            )
          })}
        </div>
      </section>
    </main>
  )
}

export default SettingsPage
