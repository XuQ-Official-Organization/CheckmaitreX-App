import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  Camera,
  Check,
  ChevronRight,
  CircleUserRound,
  Crown,
  Gamepad2,
  Gem, 
  MapPin,
  Pencil,
  QrCode,
  Share2,
  Sparkles,
  Trophy,
  UserPlus,
  X,
  ChartNoAxesCombined,
  Eye,
  Lock,
  WifiOff,
} from 'lucide-react'
import { playerProfile } from '../../../../data/playerProfile'
import { alpha3 } from './ProfileSelectionPages'
import StreakBadge from '../../../streak/frontend/components/StreakBadge'
import '../styles/ProfilePage.css'

type ProfileData = {
  accountName: string
  username: string
  firstName: string
  lastName: string
  country: string
  location: string
  bio: string
  profilePhoto: string
  flair: string
  borders: string
  coverPhoto: string
  chessIdentity: string
  personalMotto: string
}

const defaultProfile: ProfileData = {
  accountName: playerProfile.accountName,
  username: '@playername',
  firstName: 'Player',
  lastName: 'Name',
  country: 'Philippines',
  location: 'Philippines',
  bio: 'Add your bio here.',
  profilePhoto: '',
  flair: playerProfile.flair || '',
  borders: 'Default Gold',
  coverPhoto: '',
  chessIdentity: '',
  personalMotto: '',
}

function readProfile(): ProfileData {
  try {
    const saved = localStorage.getItem('cx-profile-preview')
    return saved
      ? { ...defaultProfile, ...JSON.parse(saved) }
      : defaultProfile
  } catch {
    return defaultProfile
  }
}


function calculateProfileCompletion(profile: ProfileData): number {
  const country = profile.country.trim()
  const countryName = /^[A-Z]{2}$/i.test(country)
    ? new Intl.DisplayNames(['en'], { type: 'region' }).of(country.toUpperCase()) || country
    : country

  const location = profile.location.trim()

  const completedItems = [
    // 1. Profile Picture
    Boolean(profile.profilePhoto.trim()),

    // 2. Cover Photo
    Boolean(profile.coverPhoto.trim()),

    // 3. Bio
    Boolean(
      profile.bio.trim() &&
      profile.bio.trim().toLowerCase() !== 'add your bio here.'
    ),

    // 4. Username
    Boolean(
      profile.username.trim() &&
      profile.username.trim().replace(/^@/, '').toLowerCase() !== 'playername'
    ),

    // 5. First Name
    Boolean(
      profile.firstName.trim() &&
      profile.firstName.trim().toLowerCase() !== 'player'
    ),

    // 6. Last Name
    Boolean(
      profile.lastName.trim() &&
      profile.lastName.trim().toLowerCase() !== 'name'
    ),

    // 7. Country
    Boolean(country),

    // 8. Location
    Boolean(
      location &&
      location.toLowerCase() !== 'philippines' &&
      location.toLowerCase() !== countryName.toLowerCase()
    ),
  ]

  const completedCount = completedItems.filter(Boolean).length

  return Math.round((completedCount / completedItems.length) * 100)
}


function countryFlag(country: string) {
  const normalized = country.trim().toUpperCase()
  const displayNames = new Intl.DisplayNames(
    ['en'],
    { type: 'region' }
  )

  const code = /^[A-Z]{2}$/.test(normalized)
    ? normalized
    : Object.keys(alpha3).find(
        (key) =>
          alpha3[key] === normalized ||
          displayNames.of(key)?.toUpperCase() === normalized
      ) || ''

  if (!/^[A-Z]{2}$/.test(code)) return ''

  return String.fromCodePoint(
    ...code.split('').map(
      (letter) => 127397 + letter.charCodeAt(0)
    )
  )
}

const ratings = [
  { name: 'Bullet', rating: '—', change: 'No rating yet' },
  { name: 'Blitz', rating: '—', change: 'No rating yet' },
  { name: 'Rapid', rating: '—', change: 'No rating yet' },
  { name: 'Classical', rating: '—', change: 'No rating yet' },
  { name: 'Daily', rating: '—', change: 'No rating yet' },
]

const games = [
  { opponent: 'Opponent One', mode: 'Blitz', result: 'Victory', rating: '+12', date: 'Sample game' },
  { opponent: 'Opponent Two', mode: 'Rapid', result: 'Defeat', rating: '−8', date: 'Sample game' },
  { opponent: 'Opponent Three', mode: 'Bullet', result: 'Draw', rating: '0', date: 'Sample game' },
  { opponent: 'Opponent Four', mode: 'Classical', result: 'Victory', rating: '+10', date: 'Sample game' },
  { opponent: 'Opponent Five', mode: 'Blitz', result: 'Victory', rating: '+8', date: 'Sample game' },
]


const friends = [
  { name: 'PlayerOne', username: 'playerone', status: 'online', lastActive: '' },
  { name: 'KnightMaster', username: 'knightmaster', status: 'playing', lastActive: '' },
  { name: 'ChessFan', username: 'chessfan', status: 'offline', lastActive: '2h' },
  { name: 'QueenSide', username: 'queenside', status: 'queue', lastActive: '' },
  { name: 'EndgamePro', username: 'endgamepro', status: 'online', lastActive: '' },
]


const achievements = [
  { name: 'First Victory', description: 'Win your first chess game', rarity: 'Common', category: 'Games', achieved: true, date: 'Sample date', unlock: 'Win your first chess game' },
  { name: 'Tactical Mind', description: 'Complete a chess puzzle', rarity: 'Rare', category: 'Puzzles', achieved: true, date: 'Sample date', unlock: 'Complete a chess puzzle' },
  { name: 'Consistent Player', description: 'Build your playing streak', rarity: 'Epic', category: 'Streaks', achieved: true, date: 'Sample date', unlock: 'Build a playing streak' },
  { name: 'Chess Explorer', description: 'Explore different chess modes', rarity: 'Rare', category: 'Games', achieved: true, date: 'Sample date', unlock: 'Play different chess modes' },
  { name: 'Lesson Graduate', description: 'Complete a chess lesson', rarity: 'Common', category: 'Lessons', achieved: false, date: '', unlock: 'Complete your first chess lesson' },
  { name: 'Puzzle Master', description: 'Solve multiple chess puzzles', rarity: 'Epic', category: 'Puzzles', achieved: false, date: '', unlock: 'Solve 100 chess puzzles' },
  { name: 'Tournament Debut', description: 'Join your first tournament', rarity: 'Rare', category: 'Tournaments', achieved: false, date: '', unlock: 'Join a chess tournament' },
  { name: 'Social Player', description: 'Connect with other players', rarity: 'Common', category: 'Social', achieved: false, date: '', unlock: 'Add your first friend' },
  { name: 'Winning Streak', description: 'Win consecutive games', rarity: 'Epic', category: 'Games', achieved: false, date: '', unlock: 'Win 5 games in a row' },
  { name: 'Dedicated Learner', description: 'Complete multiple lessons', rarity: 'Rare', category: 'Lessons', achieved: false, date: '', unlock: 'Complete 10 chess lessons' },
  { name: 'Daily Champion', description: 'Maintain a long playing streak', rarity: 'Epic', category: 'Streaks', achieved: false, date: '', unlock: 'Reach a 30-day streak' },
  { name: 'Tournament Champion', description: 'Win a tournament', rarity: 'Legendary', category: 'Tournaments', achieved: false, date: '', unlock: 'Win a chess tournament' },
  { name: 'Chess960 Explorer', description: 'Explore randomized starting positions', rarity: 'Rare', category: 'Games', achieved: false, date: '', unlock: 'Win 10 Chess960 games' },
  { name: 'King of the Hill Victor', description: 'Claim the center with your king', rarity: 'Epic', category: 'Games', achieved: false, date: '', unlock: 'Win 10 King of the Hill games' },
  { name: 'Three-Check Finisher', description: 'Deliver the decisive third check', rarity: 'Epic', category: 'Games', achieved: false, date: '', unlock: 'Win 10 Three-Check games' },
  { name: 'Crazyhouse Tactician', description: 'Master drops and piece coordination', rarity: 'Epic', category: 'Games', achieved: false, date: '', unlock: 'Win 10 Crazyhouse games' },
  { name: 'Anti-Chess Strategist', description: 'Master the art of giving up your pieces', rarity: 'Rare', category: 'Games', achieved: false, date: '', unlock: 'Win 10 Anti-Chess games' },
  { name: 'Atomic Specialist', description: 'Master explosive captures', rarity: 'Epic', category: 'Games', achieved: false, date: '', unlock: 'Win 10 Atomic games' },
  { name: 'Horde Commander', description: 'Lead the pawn army to victory', rarity: 'Epic', category: 'Games', achieved: false, date: '', unlock: 'Win 10 Horde games' },
  { name: 'Racing Kings Racer', description: 'Race your king to the finish', rarity: 'Rare', category: 'Games', achieved: false, date: '', unlock: 'Win 10 Racing Kings games' },
]

const achievementCategories = ['All', 'Games', 'Puzzles', 'Lessons', 'Streaks', 'Tournaments', 'Social']

const tabs = ['Overview', 'Games', 'Achievements', 'Activity']
// Frontend preview only. Backend presence integration will come later.
type ProfilePresence = 'online' | 'queue' | 'playing' | 'offline'

const profilePresence: ProfilePresence = 'online'
const profileLastActive = '15m ago'

function PageHeader({ title }: { title: string }) {
  const navigate = useNavigate()

  return (
    <header className="cx-profile-page-header">
      <button
        type="button"
        className="cx-profile-back"
        aria-label="Go back"
        onClick={() => navigate(-1)}
      >
        <ArrowLeft size={21} />
      </button>
      <h1>{title}</h1>
      <span className="cx-profile-header-spacer" />
    </header>
  )
}

function QRPreview({ onClose }: { onClose: () => void }) {
  const cells = Array.from({ length: 225 }, (_, i) => {
    const row = Math.floor(i / 15)
    const col = i % 15
    const finder =
      (row < 5 && col < 5) ||
      (row < 5 && col > 9) ||
      (row > 9 && col < 5)

    if (finder) {
      const r = row < 5 ? row : row - 10
      const c = col < 5 ? col : col - 10
      return r === 0 || r === 4 || c === 0 || c === 4 ||
        (r >= 2 && r <= 2 && c >= 2 && c <= 2)
    }

    return ((row * 7 + col * 11 + row * col) % 5) < 2
  })

  return (
    <div className="cx-profile-modal-backdrop" onClick={onClose}>
      <section
        className="cx-profile-qr-modal"
        onClick={(event) => event.stopPropagation()}
      >
        <button className="cx-profile-modal-close" onClick={onClose} type="button" aria-label="Close">
          <X size={19} />
        </button>
        <div className="cx-profile-qr-heading">
          <QrCode size={23} />
          <h2>Player QR Code</h2>
        </div>
        <div className="cx-profile-qr-sample" aria-label="Decorative sample QR code">
          {cells.map((active, index) => (
            <span className={active ? 'active' : ''} key={index} />
          ))}
        </div>
        <strong>{readProfile().username}</strong>
        <p>Sample profile QR preview</p>
        <span className="cx-profile-preview-note">Not scannable yet</span>
        <button className="cx-profile-primary-button" type="button" onClick={() => onClose()}>
          Close
        </button>
      </section>
    </div>
  )
}

function ProfilePage() {
  const navigate = useNavigate()
  const [profile] = useState<ProfileData>(readProfile)
  const [activeTab, setActiveTab] = useState('Overview')
  const [showQR, setShowQR] = useState(false)

  const profileCompletion = calculateProfileCompletion(profile)
  const subscriptionTier = 'Standard'
  const subscriptionSince = 'November 2026'
  const verifiedTitle =
    playerProfile.chessTitle?.verificationStatus === 'verified'
      ? playerProfile.chessTitle.value
      : null

  const totalGames = games.length
  const wins = games.filter((game) => game.result === 'Victory').length
  const losses = games.filter((game) => game.result === 'Defeat').length
  const draws = games.filter((game) => game.result === 'Draw').length

  const shareProfile = async () => {
    const url = window.location.href
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${profile.accountName} - CheckmaîtréX`,
          text: 'View my CheckmaîtréX player profile.',
          url,
        })
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(url)
        alert('Profile link copied.')
      }
    } catch {
      // Share cancelled or unavailable.
    }
  }

  return (
    <div className="cx-profile-page">
      <div className="cx-profile-cover">
        {profile.coverPhoto ? (
          <img src={profile.coverPhoto} alt="Profile cover" />
        ) : (
          <div className="cx-profile-cover-placeholder" />
        )}
        <button
          className="cx-profile-edit-button"
          type="button"
          aria-label="Edit profile"
          onClick={() => navigate('/profile/edit')}
        >
          <Pencil size={18} />
        </button>
      </div>

      <main className="cx-profile-content">
        <section className="cx-profile-identity">
          <div className="cx-profile-identity-top">
            <div className="cx-profile-avatar-column">
              <div
                className="cx-profile-photo"
                data-border={profile.borders || 'Default Gold'}
              >
                {profile.profilePhoto ? (
                  <img src={profile.profilePhoto} alt="Profile" />
                ) : (
                  <CircleUserRound size={54} />
                )}
              </div>
            </div>

            <div className="cx-profile-name-area">
              <h1>
                {verifiedTitle && <span className="cx-profile-title">{verifiedTitle}</span>}
                <span className="cx-profile-account-name">{profile.accountName}</span>
                {countryFlag(profile.country) && (
  <span className="cx-profile-country-flag">
    {countryFlag(profile.country)}
  </span>
)}
              </h1>
              <span>{profile.username}</span>
<div className="cx-profile-location-status">
  {profile.location && (
    <span className="cx-profile-location">
      <MapPin size={12} /> {profile.location}
    </span>
  )}

  <div
    className={`cx-profile-presence cx-profile-presence-${profilePresence}`}
    aria-label={
      profilePresence === 'offline'
        ? `Offline · Active ${profileLastActive}`
        : profilePresence === 'queue'
          ? 'Queue'
          : profilePresence === 'playing'
            ? 'Playing'
            : 'Online'
    }
  >
    {profilePresence === 'offline' ? (
      <>
        <WifiOff size={12} />
        <span>Offline</span>
        <span className="cx-profile-presence-separator">•</span>
        <span>Active {profileLastActive}</span>
      </>
    ) : (
      <>
        <span className="cx-profile-presence-dot" />
        <span>
          {profilePresence === 'queue'
            ? 'Queue'
            : profilePresence === 'playing'
              ? 'Playing'
              : 'Online'}
        </span>
      </>
    )}
  </div>
