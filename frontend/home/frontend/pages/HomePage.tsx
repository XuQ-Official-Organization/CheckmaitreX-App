import { playerProfile } from '../../../shared/data/playerProfile'
import { useEffect, useRef, useState } from 'react'
import { fetchSession } from '../../../shared/features/auth/frontend/authApi.ts'

// Representative IANA timezones for account-country fallback (when browser
// geolocation/timezone is unavailable). Defaults to UTC for unmapped codes.
const COUNTRY_TIMEZONES: Record<string, string> = {
  AF: 'Asia/Kabul', AL: 'Europe/Tirane', DZ: 'Africa/Algiers', AR: 'America/Argentina/Buenos_Aires',
  AU: 'Australia/Sydney', AT: 'Europe/Vienna', BD: 'Asia/Dhaka', BE: 'Europe/Brussels',
  BR: 'America/Sao_Paulo', CA: 'America/Toronto', CL: 'America/Santiago', CN: 'Asia/Shanghai',
  CO: 'America/Bogota', CZ: 'Europe/Prague', DK: 'Europe/Copenhagen', EG: 'Africa/Cairo',
  FI: 'Europe/Helsinki', FR: 'Europe/Paris', DE: 'Europe/Berlin', GR: 'Europe/Athens',
  HK: 'Asia/Hong_Kong', HU: 'Europe/Budapest', IN: 'Asia/Kolkata', ID: 'Asia/Jakarta',
  IE: 'Europe/Dublin', IL: 'Asia/Jerusalem', IT: 'Europe/Rome', JP: 'Asia/Tokyo',
  KE: 'Africa/Nairobi', KR: 'Asia/Seoul', MY: 'Asia/Kuala_Lumpur', MX: 'America/Mexico_City',
  NL: 'Europe/Amsterdam', NZ: 'Pacific/Auckland', NG: 'Africa/Lagos', NO: 'Europe/Oslo',
  PK: 'Asia/Karachi', PH: 'Asia/Manila', PL: 'Europe/Warsaw', PT: 'Europe/Lisbon',
  QA: 'Asia/Qatar', RO: 'Europe/Bucharest', RU: 'Europe/Moscow', SA: 'Asia/Riyadh',
  SG: 'Asia/Singapore', ZA: 'Africa/Johannesburg', ES: 'Europe/Madrid', SE: 'Europe/Stockholm',
  CH: 'Europe/Zurich', TH: 'Asia/Bangkok', TR: 'Europe/Istanbul', AE: 'Asia/Dubai',
  GB: 'Europe/London', US: 'America/New_York', VN: 'Asia/Ho_Chi_Minh',
}

function resolveWelcomeTimeZone(countryCode?: string | null): string {
  const browserTz = Intl.DateTimeFormat().resolvedOptions().timeZone
  if (browserTz) return browserTz
  if (countryCode && COUNTRY_TIMEZONES[countryCode]) return COUNTRY_TIMEZONES[countryCode]
  return 'UTC'
}
import { Link, useNavigate } from 'react-router-dom'
import MaitronXAssistant from '../../../shared/features/assistant/frontend/components/MaitronXAssistant'
import DailyQuote from '../components/DailyQuote'
import LiquidGlassSurface from '../../../shared/components/glass/LiquidGlassSurface'
type DailyChessCornerContent = ReturnType<typeof import('../lib/chessCornerContent').getDailyChessCornerContent>
import StreakBadge from '../../../shared/features/streak/frontend/components/StreakBadge'
import checkmaitrexLogo from '../../../shared/assets/logos/CheckmaitreX-App-Logo.png'
import '../styles/HomePage.css'
import {
  ChevronRight,
  Bell,
  Store,
  Search,
  Puzzle,
  Bot,
  GraduationCap,
  BookOpen,
  Trophy,
  Clock3,
  Crown,
  Swords,
  CircleUserRound,
  UsersRound,
  Grid2X2,
  ChevronDown,
  CalendarDays,
  Lightbulb,
  Sparkles,
  Target,
  Newspaper,
  Play,
} from 'lucide-react'

const NEWS_PLATFORM_CONFIG: Record<string, { category: string; label: string; meta: string; accent: string; icon: string }> = {
  youtube: { category: 'VIDEO', label: 'VIDEO', meta: 'CheckmaîtréX Media · YouTube', accent: 'championship', icon: 'play' },
  twic: { category: 'NEWS', label: 'NEWS', meta: 'The Week in Chess', accent: 'players', icon: 'newspaper' },
  chessbase: { category: 'NEWS', label: 'NEWS', meta: 'ChessBase News', accent: 'championship', icon: 'newspaper' },
  chesscom: { category: 'NEWS', label: 'NEWS', meta: 'Chess.com News', accent: 'players', icon: 'newspaper' },
  chessdom: { category: 'NEWS', label: 'NEWS', meta: 'Chessdom', accent: 'community', icon: 'newspaper' },
  chessbaseindia: { category: 'NEWS', label: 'NEWS', meta: 'ChessBase India', accent: 'players', icon: 'newspaper' },
  fide: { category: 'NEWS', label: 'NEWS', meta: 'FIDE', accent: 'championship', icon: 'newspaper' },
  lichess: { category: 'NEWS', label: 'NEWS', meta: 'Lichess Blog', accent: 'community', icon: 'newspaper' },
}

const [featuredChessNews, setFeaturedChessNews] = useState<any[]>([])

useEffect(() => {
  fetch('/api/v1/news/media-posts')
    .then(async (res) => {
      if (!res.ok) throw new Error('Failed to fetch news posts')
      const data = await res.json()
      const posts = data?.data?.posts || []
      setFeaturedChessNews(
        posts.map((post: any) => {
          const config = NEWS_PLATFORM_CONFIG[post.platform] || NEWS_PLATFORM_CONFIG.youtube
          return {
            ...config,
            headline: post.headline || 'Untitled',
            summary: post.summary || post.headline || '',
            source_url: post.source_url || '',
            image_url: post.image_url || null,
            posted_at: post.posted_at || '',
            source_name: post.source_name || config.meta,
          }
        })
      )
    })
    .catch(() => {
      // Keep empty state on error — cards will show empty gracefully
      setFeaturedChessNews([])
    })
}, [])

const features = [
  {
    title: 'Puzzles',
    description: 'Improve your tactical vision',
    icon: Puzzle,
    label: 'TRAINING',
    color: 'gold',
  },
  {
    title: 'Play Bots',
    description: 'Challenge chess personalities',
    icon: Bot,
    label: 'PLAY',
    color: 'blue',
  },
  {
    title: 'Play Coach',
    description: 'Practice with your chess coach',
    icon: GraduationCap,
    label: 'PRACTICE',
    color: 'purple',
  },
  {
    title: 'Learn',
    description: 'Explore chess lessons',
    icon: BookOpen,
    label: 'EDUCATION',
    color: 'green',
  },
]

const featureDestinations: Record<string, string> = {
  Puzzles: '/puzzles',
  'Play Bots': '/play/computer',
  'Play Coach': '/play/coach',
  Learn: '/learn',
}

const ratings = [
  { name: 'Bullet', rating: 400 },
  { name: 'Blitz', rating: 400 },
  { name: 'Rapid', rating: 400 },
  { name: 'Classical', rating: 400 },
  { name: 'Daily', rating: 400 },
]

const friends = [
  { name: 'PlayerOne', username: '@playerone', status: 'online', rating: 1842 },
  { name: 'KnightMaster', username: '@knightmaster', status: 'online', rating: 1720 },
  { name: 'ChessFan', username: '@chessfan', status: 'online', rating: 1650 },
  { name: 'QueenSide', username: '@queenside', status: 'offline', rating: 1904 },
  { name: 'EndgamePro', username: '@endgamepro', status: 'offline', rating: 2012 },
]

const games = [
  { opponent: 'Opponent One', result: 'Victory', color: 'win', mode: 'Blitz', time: '5 + 0', date: 'Today', rating: '+12' },
  { opponent: 'Opponent Two', result: 'Defeat', color: 'loss', mode: 'Rapid', time: '10 + 0', date: 'Yesterday', rating: '-8' },
  { opponent: 'Opponent Three', result: 'Draw', color: 'draw', mode: 'Bullet', time: '1 + 0', date: 'Yesterday', rating: '0' },
  { opponent: 'Opponent Four', result: 'Victory', color: 'win', mode: 'Classical', time: '15 + 10', date: '2 days ago', rating: '+14' },
  { opponent: 'Opponent Five', result: 'Victory', color: 'win', mode: 'Blitz', time: '3 + 2', date: '3 days ago', rating: '+9' },
  { opponent: 'Opponent Six', result: 'Defeat', color: 'loss', mode: 'Rapid', time: '10 + 5', date: '4 days ago', rating: '-6' },
  { opponent: 'Opponent Seven', result: 'Draw', color: 'draw', mode: 'Blitz', time: '5 + 3', date: '5 days ago', rating: '0' },
  { opponent: 'Opponent Eight', result: 'Victory', color: 'win', mode: 'Bullet', time: '2 + 1', date: '6 days ago', rating: '+7' },
  { opponent: 'Opponent Nine', result: 'Defeat', color: 'loss', mode: 'Classical', time: '30 + 0', date: '1 week ago', rating: '-11' },
  { opponent: 'Opponent Ten', result: 'Victory', color: 'win', mode: 'Rapid', time: '10 + 0', date: '1 week ago', rating: '+10' },
  { opponent: 'Opponent Eleven', result: 'Draw', color: 'draw', mode: 'Blitz', time: '3 + 0', date: '2 weeks ago', rating: '0' },
  { opponent: 'Opponent Twelve', result: 'Victory', color: 'win', mode: 'Bullet', time: '1 + 0', date: '2 weeks ago', rating: '+5' },
]

function RatingIcon({ name }: { name: string }) {
  const common = {
    width: 25,
    height: 25,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.7,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true as const,
  }

  switch (name) {

    case 'Bullet':
      return (
        <svg {...common}>
          <path
            d="M4 17.5 15.2 6.3c1.5-1.5 3.5-2 5.3-1.5.5 1.8 0 3.8-1.5 5.3L7.8 21.3 4 17.5Z"
            fill="currentColor"
            stroke="currentColor"
            strokeWidth="1"
            strokeLinejoin="round"
          />
          <path d="m7.8 13.7 2.5 2.5" stroke="#171717" strokeWidth="1.3" />
        </svg>
      )


    case 'Blitz':
      return (
        <svg {...common}>
          <path d="M13 2 4 14h7l-1 8 10-13h-7l1-7Z" />
        </svg>
      )

    case 'Rapid':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l4 2" />
          <path d="M9 2h6" />
        </svg>
      )


    case 'Classical':
      return (
        <svg {...common}>
          <path d="M7 7V4.5h3V7m4 0V4.5h3V7" />
          <rect x="3" y="7" width="18" height="14" rx="2.5" />
          <path d="M12 7v14" />
          <rect x="5.5" y="10" width="4.5" height="4" rx=".5" />
          <rect x="14" y="10" width="4.5" height="4" rx=".5" />
          <path d="M6.5 17h3m5 0h3" />
        </svg>
      )


    case 'Daily':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
        </svg>
      )

    case 'All Stats':
      return (
        <svg {...common}>
          <path d="M4 20V10m5 10V4m5 16v-7m5 7V7" />
          <path d="M2 20h20" />
        </svg>
      )

    default:
      return null
  }
}



function useAutoVerticalScroll(ref: React.RefObject<HTMLElement | null>, speed = 0.6) {
  useEffect(() => {
    const element = ref.current
    if (!element) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let frame = 0
    let idle: ReturnType<typeof setTimeout> | undefined
    let paused = false

    const tick = () => {
      if (!paused) {
        const max = element.scrollHeight - element.clientHeight
        if (max > 1) {
          if (element.scrollTop >= max - 1) element.scrollTop = 0
          else element.scrollTop += speed
        }
      }
      frame = requestAnimationFrame(tick)
    }

    const start = () => {
      if (!frame) frame = requestAnimationFrame(tick)
    }

    const pause = () => {
      paused = true
      if (idle) {
        clearTimeout(idle)
        idle = undefined
      }
    }

    const resume = () => {
      paused = false
      start()
    }

    const pauseTemporarily = () => {
      pause()
      if (idle) clearTimeout(idle)
      idle = setTimeout(() => {
        idle = undefined
        resume()
      }, 2500)
    }

    element.addEventListener('mouseenter', pause)
    element.addEventListener('focusin', pause)
    element.addEventListener('pointermove', pauseTemporarily)
    element.addEventListener('touchstart', pauseTemporarily, { passive: true })
    element.addEventListener('mouseleave', resume)
    element.addEventListener('focusout', resume)

    start()

    return () => {
      cancelAnimationFrame(frame)
      if (idle) clearTimeout(idle)
      element.removeEventListener('mouseenter', pause)
      element.removeEventListener('focusin', pause)
      element.removeEventListener('pointermove', pauseTemporarily)
      element.removeEventListener('touchstart', pauseTemporarily)
      element.removeEventListener('mouseleave', resume)
      element.removeEventListener('focusout', resume)
    }
  }, [ref, speed])
}


function useAutoHorizontalScroll(ref: React.RefObject<HTMLDivElement | null>, speed = 0.6, infinite = false) {
  useEffect(() => {
    const element = ref.current
    if (!element) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let frame = 0
    let idle: ReturnType<typeof setTimeout> | undefined
    let paused = false

    const tick = () => {
      if (!paused) {
        const max = infinite
          ? (element.scrollWidth / 2) - element.clientWidth
          : element.scrollWidth - element.clientWidth
        if (max > 1) {
          if (element.scrollLeft >= (infinite ? element.scrollWidth / 2 : max) - 1) element.scrollLeft = 0
          else element.scrollLeft += speed
        }
      }
      frame = requestAnimationFrame(tick)
    }

    const start = () => {
      if (!frame) frame = requestAnimationFrame(tick)
    }

    const pause = () => {
      paused = true
      if (idle) {
        clearTimeout(idle)
        idle = undefined
      }
    }

    const resume = () => {
      paused = false
      start()
    }

    const pauseTemporarily = () => {
      pause()
      if (idle) clearTimeout(idle)
      idle = setTimeout(() => {
        idle = undefined
        resume()
      }, 2500)
    }

    element.addEventListener('mouseenter', pause)
    element.addEventListener('focusin', pause)
    element.addEventListener('pointermove', pauseTemporarily)
    element.addEventListener('touchstart', pauseTemporarily, { passive: true })
    element.addEventListener('mouseleave', resume)
    element.addEventListener('focusout', resume)

    start()

    return () => {
      cancelAnimationFrame(frame)
      if (idle) clearTimeout(idle)
      element.removeEventListener('mouseenter', pause)
      element.removeEventListener('focusin', pause)
      element.removeEventListener('pointermove', pauseTemporarily)
      element.removeEventListener('touchstart', pauseTemporarily)
      element.removeEventListener('mouseleave', resume)
      element.removeEventListener('focusout', resume)
    }
  }, [ref, speed])
}

  function HomePage() {
  const navigate = useNavigate() 
  const featureTrackRef = useRef<HTMLDivElement>(null)
  const newsTrackRef = useRef<HTMLDivElement>(null)
  const newsAutoScrollPauseUntilRef = useRef(0)
  const homeRatingTrackRef = useRef<HTMLDivElement>(null)
  const homeFriendsTrackRef = useRef<HTMLDivElement>(null)
  const homeLiveShowcaseTrackRef = useRef<HTMLDivElement>(null)
  const rankingListRef = useRef<HTMLDivElement>(null)
  const highlightsListRef = useRef<HTMLDivElement>(null)
  const chessCornerTrackRef = useRef<HTMLDivElement>(null)
  const autoScrollPauseUntilRef = useRef(0)
  useAutoVerticalScroll(rankingListRef, 0.5)
  useAutoVerticalScroll(highlightsListRef, 0.5)

  useAutoHorizontalScroll(featureTrackRef, 0.6)
  useAutoHorizontalScroll(homeRatingTrackRef, 0.6, true)
  useAutoHorizontalScroll(homeFriendsTrackRef, 0.6, true)
  useAutoHorizontalScroll(homeLiveShowcaseTrackRef, 0.6, true)
  const [featureIndex, setFeatureIndex] = useState(0)
  const [newsIndex, setNewsIndex] = useState(0)
  const [rankingFormat, setRankingFormat] = useState('Rapid')
  const [calendarVariant, setCalendarVariant] = useState(0)
  const [dailyDiscoveryIndex, setDailyDiscoveryIndex] = useState(0)
  const [chessCornerIndex, setChessCornerIndex] = useState(0)
  const [isCommandDockOpen, setIsCommandDockOpen] = useState(false)
  const [currentTime, setCurrentTime] = useState(() => new Date())
  const [chessCornerContent, setChessCornerContent] = useState<DailyChessCornerContent | null>(null)
  const [homeDiscoveryLoaded, setHomeDiscoveryLoaded] = useState(false)

  // Load the signed-in user (name + country) for the welcome section.
  useEffect(() => {
    let cancelled = false
    fetchSession()
      .then((session) => {
        if (cancelled) return
        if (session.authenticated && session.user) {
          setSessionUser({
            name: session.user.name ?? session.user.username,
            username: session.user.username,
            countryCode: session.user.countryCode ?? null,
          })
        }
      })
      .catch(() => {
        /* keep guest fallback */
      })
    return () => {
      cancelled = true
    }
  }, [])
  const currentDateKey = currentTime.toDateString()

  // Keep the sizeable Chess Corner libraries out of the initial Home chunk.
  // The content module is fetched asynchronously and cached by the browser.
  useEffect(() => {
    let cancelled = false
    void import('../lib/chessCornerContent')
      .then(({ getDailyChessCornerContent }) => {
        if (!cancelled) setChessCornerContent(getDailyChessCornerContent(currentTime))
      })
      .catch(() => {
        if (!cancelled) setChessCornerContent(null)
      })
    return () => {
      cancelled = true
    }
  }, [currentDateKey])

  useEffect(() => {
    if (import.meta.env.VITE_DATA_MODE === 'api' && !homeDiscoveryLoaded) {
      fetch('https://checkmaitrex-auth-api.vercel.app/api/v1/home/discovery', {
        credentials: 'include',
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.data) {
            // Home discovery data is available via the API
            // and ready for frontend consumption
          }
          setHomeDiscoveryLoaded(true)
        })
        .catch(() => {
          setHomeDiscoveryLoaded(true)
        })
    } else if (!homeDiscoveryLoaded) {
      setHomeDiscoveryLoaded(true)
    }
  }, [homeDiscoveryLoaded])

  useEffect(() => {
    const clock = window.setInterval(() => {
      setCurrentTime(new Date())
    }, 60_000)

    return () => window.clearInterval(clock)
  }, [])

  useEffect(() => {
    if (!isCommandDockOpen) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsCommandDockOpen(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [isCommandDockOpen])

  useEffect(() => {
    const interval = window.setInterval(() => {
      const track = newsTrackRef.current
      if (!track || featuredChessNews.length < 2 || document.visibilityState !== 'visible' ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        Date.now() < newsAutoScrollPauseUntilRef.current) return
      const cards = Array.from(track.children) as HTMLElement[]
      if (cards.length < 2) return
      const nextIndex = (newsIndex + 1) % cards.length
      const nextCard = cards[nextIndex]
      track.scrollTo({ left: nextCard.offsetLeft - track.offsetLeft, behavior: 'smooth' })
      setNewsIndex(nextIndex)
    }, 6500)
    return () => window.clearInterval(interval)
  }, [newsIndex])

  useEffect(() => {
    const interval = window.setInterval(() => {
      setDailyDiscoveryIndex((prev) => (prev + 1) % 12)
    }, 4000)
    return () => window.clearInterval(interval)
  }, [])

  useEffect(() => {
    const interval = window.setInterval(() => {
      setCalendarVariant((prev) => (prev + 1) % 10)
    }, 6000)
    return () => window.clearInterval(interval)
  }, [])

  useEffect(() => {
    const interval = window.setInterval(() => {
      const track = chessCornerTrackRef.current
      if (
        !track ||
        document.visibilityState !== 'visible' ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        Date.now() < autoScrollPauseUntilRef.current
      ) return

      const cards = Array.from(track.children) as HTMLElement[]
      if (cards.length < 2) return

      let activeIndex = 0
      let nearestDistance = Number.POSITIVE_INFINITY

      cards.forEach((card, index) => {
        const distance = Math.abs(
          card.offsetLeft - track.offsetLeft - track.scrollLeft
        )
        if (distance < nearestDistance) {
          nearestDistance = distance
          activeIndex = index
        }
      })

      const nextIndex = (activeIndex + 1) % cards.length
      const nextCard = cards[nextIndex]

      track.scrollTo({
        left: nextCard.offsetLeft - track.offsetLeft,
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      })
      setChessCornerIndex(nextIndex)
    }, 5000)

    return () => window.clearInterval(interval)
  }, [])
  const [savedProfile] = useState<{
    accountName?: string
    username?: string
    profilePhoto?: string
  }>(() => {
    try {
      const saved = localStorage.getItem('cx-profile-preview')
      if (!saved) return {}

      const parsed: unknown = JSON.parse(saved)
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return {}
      }

      const profile = parsed as Record<string, unknown>

      return {
        accountName:
          typeof profile.accountName === 'string'
            ? profile.accountName
            : undefined,
        username:
          typeof profile.username === 'string'
            ? profile.username
            : undefined,
        profilePhoto:
          typeof profile.profilePhoto === 'string'
            ? profile.profilePhoto
            : undefined,
      }
    } catch {
      return {}
    }
  })

  const [sessionUser, setSessionUser] = useState<{ name?: string; username?: string; countryCode?: string | null } | null>(null)

  const displayName =
    savedProfile.accountName?.trim() ||
    savedProfile.username?.trim() ||
    playerProfile.accountName

  const welcomeName =
    sessionUser?.name?.trim() ||
    sessionUser?.username?.trim() ||
    (savedProfile.accountName?.trim() &&
      savedProfile.accountName.trim() !== 'Player Name'
      ? savedProfile.accountName.trim()
      : '') ||
    savedProfile.username?.trim() ||
    (playerProfile.accountName !== 'Player Name'
      ? playerProfile.accountName
      : 'Chess Player')

  const welcomeTimeZone = resolveWelcomeTimeZone(sessionUser?.countryCode ?? null)
  const hour = Number(
    new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      hour12: false,
      timeZone: welcomeTimeZone,
    }).format(currentTime),
  )
  const welcomeGreeting =
    hour >= 5 && hour < 12
      ? 'Good morning'
      : hour >= 12 && hour < 17
        ? 'Good afternoon'
        : hour >= 17 && hour < 21
          ? 'Good evening'
          : 'Welcome, night owl'

  const welcomeMessage =
    hour >= 5 && hour < 12
      ? 'Start your day with a smart move.'
      : hour >= 12 && hour < 17
        ? 'Take a moment to sharpen your game.'
        : hour >= 17 && hour < 21
          ? 'Your next great move starts here.'
          : 'A quiet moment for a sharper game.'

  const welcomeDate = new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    timeZone: welcomeTimeZone,
  }).format(currentTime)

  const DAILY_DISCOVERY_ITEMS = [
    {
      id: 'puzzle-of-the-day',
      title: 'Puzzle of the Day',
      subtitle: 'Tactical Training',
      description: 'Find the winning move in this tactical position.',
      type: 'puzzle',
      icon: 'Puzzle',
      iconColor: '#B38724',
      difficulty: 'Intermediate',
      color: 'White to move',
      action: 'Solve Puzzle',
      route: '/puzzles/solve',
    },
    {
      id: 'player-of-the-day',
      title: 'Player of the Day',
      subtitle: 'Magnus Carlsen',
      description: 'World #1 rated player, 2850+ Classical rating.',
      type: 'player',
      icon: 'UserRound',
      iconColor: '#B38724',
      rating: 2850,
      country: 'Norway',
      action: 'View Profile',
      route: '/profile',
    },
    {
      id: 'game-of-the-day',
      title: 'Game of the Day',
      subtitle: 'Morphy vs Duke Karl, 1858',
      description: 'The famous Opera Game - a brilliant queen sacrifice.',
      type: 'game',
      icon: 'ChessBoard',
      iconColor: '#E5A000',
      moves: '1.e4 e5 2.Nf3 d6 3.d4 Bg4 4.dxe5 Bxf3 5.Qxf3 dxe5 6.Bc4 Nf6 7.Qb3 Qe7 8.Nc3 c6 9.Bg5 b5 10.Nxb5 cxb5 11.Bxb5+ Nbd7 12.O-O-O Rd8 13.Rxd7 Rxd7 14.Rd1 Qe6 15.Bxd7+ Nxd7 17.Qb8+!! Nxb8 18.Rd8#',
      action: 'View Game',
      route: '/play/analysis',
    },
    {
      id: 'move-of-the-day',
      title: 'Move of the Day',
      subtitle: '17...Rd8#',
      description: 'The decisive back-rank mate that ended the Opera Game.',
      type: 'move',
      icon: 'ChevronRight',
      iconColor: '#B38724',
      notation: '17.Rd8#',
      context: 'Black to move and win',
      action: 'Analyze Move',
      route: '/play/analysis',
    },
    {
      id: 'opening-of-the-day',
      title: 'Opening of the Day',
      subtitle: 'Sicilian Defense',
      description: '1.e4 c5 - The most popular and aggressive response to 1.e4.',
      type: 'opening',
      icon: 'Layers',
      iconColor: '#B38724',
      moves: '1.e4 c5',
      variation: 'Sicilian Defense',
      action: 'Study Opening',
      route: '/learn/openings',
    },
    {
      id: 'strategy-of-the-day',
      title: 'Strategy of the Day',
      subtitle: 'Center Control',
      description: 'Control the center squares to gain space and mobility.',
      type: 'strategy',
      icon: 'Compass',
      iconColor: '#B38724',
      concept: 'Control d4, d5, e4, e5',
      explanation: 'Central squares give your pieces maximum mobility.',
      action: 'Learn More',
      route: '/learn/strategy',
    },
    {
      id: 'tactic-of-the-day',
      title: 'Tactics of the Day',
      subtitle: 'Fork',
      description: 'A single piece attacks two or more enemy pieces simultaneously.',
      type: 'tactic',
      icon: 'Layers',
      iconColor: '#E5A000',
      tactic: 'Fork',
      example: 'Knight fork on d7 attacking King and Queen',
      action: 'Practice Tactics',
      route: '/puzzles/solve',
    },
    {
      id: 'lesson-of-the-day',
      title: 'Lesson of the Day',
      subtitle: 'Opening Principles',
      description: 'Control the center, develop pieces, castle early.',
      type: 'lesson',
      icon: 'BookOpen',
      iconColor: '#B38724',
      topic: 'Opening Principles',
      points: ['Control the center', 'Develop pieces', 'Castle early', 'Don\'t move same piece twice'],
      action: 'Start Lesson',
      route: '/learn/lessons',
    },
    {
      id: 'endgame-of-the-day',
      title: 'Endgame of the Day',
      subtitle: 'King and Pawn vs King',
      description: 'The fundamental endgame every player must know.',
      type: 'endgame',
      icon: 'Crown',
      iconColor: '#B38724',
      position: 'White: Ke6, pawn e5  Black: Ke8',
      result: 'Win for White',
      action: 'Practice Endgame',
      route: '/play/practice',
    },
    {
      id: 'chess-history-of-the-day',
      title: 'Chess History of the Day',
      subtitle: 'Paul Morphy, 1837-1884',
      description: 'The American chess prodigy who dominated European chess in the 1850s.',
      type: 'history',
      icon: 'BookOpen',
      iconColor: '#B38724',
      person: 'Paul Morphy',
      era: '1837-1884',
      achievement: 'Unofficial World Champion',
      action: 'Read Biography',
      route: '/learn/history',
    },
    {
      id: 'chess-term-of-the-day',
      title: 'Chess Term of the Day',
      subtitle: 'Zugzwang',
      description: 'A situation where any move worsens your position.',
      type: 'term',
      icon: 'BookOpen',
      iconColor: '#B38724',
      term: 'Zugzwang',
      definition: 'A situation where any move worsens your position.',
      example: 'King and pawn endgames often feature zugzwang.',
      action: 'Learn More',
      route: '/learn/terms',
    },
    {
      id: 'quote-of-the-day',
      title: 'Quote of the Day',
      subtitle: 'Garry Kasparov',
      description: '"Chess is mental torture."',
      type: 'quote',
      icon: 'Quote',
      iconColor: '#B38724',
      quote: '"Chess is mental torture."',
      author: 'Garry Kasparov',
      context: 'World Champion 1985-2000',
      action: 'Read More Quotes',
      route: '/learn/quotes',
    },
  ]
  const dailyDiscoveryTitle = DAILY_DISCOVERY_ITEMS[dailyDiscoveryIndex].title
  const dailyDiscoveryItem = DAILY_DISCOVERY_ITEMS[dailyDiscoveryIndex]

  const verifiedTitle =
    playerProfile.chessTitle &&
    playerProfile.chessTitle.verificationStatus === 'verified' &&
    !playerProfile.chessTitle.isSample
      ? playerProfile.chessTitle.value.trim()
      : ''
    const updateFeatureIndex = () => {
  const track = featureTrackRef.current
    if (!track) return

    const cards = Array.from(track.children) as HTMLElement[]
    if (!cards.length) return

    let closestIndex = 0
    let smallestDistance = Infinity

    cards.forEach((card, index) => {
      const distance = Math.abs(card.offsetLeft - track.scrollLeft - track.offsetLeft)

      if (distance < smallestDistance) {
        smallestDistance = distance
        closestIndex = index
      }
    })

    setFeatureIndex(closestIndex)
  }

  const goToFeature = (index: number) => {
    const track = featureTrackRef.current
    const card = track?.children[index] as HTMLElement | undefined

    if (!track || !card) return

    track.scrollTo({
      left: card.offsetLeft - track.offsetLeft,
      behavior: 'smooth',
    })

    setFeatureIndex(index)
  }

  const visibleFriends = [
    ...friends.filter((friend) => friend.status === 'online'),
    ...friends.filter((friend) => friend.status !== 'online'),
  ]

  return (
    <div className="cx-home">
      <header className="cx-topbar">
                <div className="cx-user-area">
          <button
            type="button"
            className="cx-avatar"
            aria-label="Player profile"
            onClick={() => navigate('/profile')}
                      >
            {savedProfile.profilePhoto ? (
              <img
                src={savedProfile.profilePhoto}
                alt=""
              />
            ) : (
              <CircleUserRound size={25} />
            )}
          </button>

          <div className="cx-user-details">
            <div className="cx-player-name-line">
              {verifiedTitle && (
                <span className="cx-player-title">
                  {verifiedTitle}
                </span>
              )}

              <strong className="cx-player-name">
                {displayName}
              </strong>

              <button
                className="cx-user-streak cx-user-streak-button"
                type="button"
                aria-label={`Open CheckmaîtréX Streak — ${playerProfile.streak}`}
                onClick={() => navigate('/streak')}
              >
                <StreakBadge
                  days={playerProfile.streak}
                  size="compact"
                />
                <strong>{playerProfile.streak}</strong>
              </button>
            </div>
          </div>
        </div>

        <div className="cx-top-actions">
          <div className="cx-standard-actions" aria-label="Home quick actions">
            <button
            className="cx-icon-button"
            aria-label="Notifications, 3 unread"
            type="button"
            onClick={() => navigate('/notifications')}
            style={{ position: 'relative' }}
          >
            <Bell size={19} />
            <span
              aria-hidden="true"
              style={{
                position: 'absolute',
                top: -3,
                right: -3,
                minWidth: 16,
                height: 16,
                padding: '0 4px',
                borderRadius: 999,
                display: 'grid',
                placeItems: 'center',
                background: '#e5484d',
                color: '#fff',
                fontSize: 9,
                fontWeight: 800,
              }}
            >
              3
            </span>
          </button>
            <button className="cx-icon-button" aria-label="Search" type="button" onClick={() => navigate('/search')}><Search size={19} /></button>
            <button className="cx-icon-button" aria-label="Open CheckmaîtréX Official Store" type="button" onClick={() => window.open('https://checkmaitrex-official-store.pages.dev', '_blank', 'noopener,noreferrer')}><Store size={19} /></button>
            <a className="cx-icon-button" href="https://checkmaitrex-chess-club.pages.dev" target="_blank" rel="noopener noreferrer" aria-label="Open CheckmaîtréX Chess Club (opens in a new tab)" title="CheckmaîtréX Chess Club"><UsersRound size={19} aria-hidden="true" /></a>
            <a className="cx-icon-button" href="https://checkmaitrex-chess-academy.pages.dev" target="_blank" rel="noopener noreferrer" aria-label="Open CheckmaîtréX Chess Academy (opens in a new tab)" title="CheckmaîtréX Chess Academy"><GraduationCap size={19} aria-hidden="true" /></a>
          </div>
          <div className="cx-command-dock">
            <button type="button" className={`cx-command-trigger ${isCommandDockOpen ? 'is-open' : ''}`} aria-label="TOOLS — open Home command dock" aria-expanded={isCommandDockOpen} aria-controls="cx-home-command-panel" onClick={() => setIsCommandDockOpen((open) => !open)}>
              <Grid2X2 size={18} aria-hidden="true" /><span>TOOLS</span><ChevronDown size={14} aria-hidden="true" />
            </button>
            {isCommandDockOpen && (
              <div className="cx-command-panel glass-morph-in" id="cx-home-command-panel" role="group" aria-label="Home tools">
                <div className="cx-command-panel-heading">
                  <div><span>WORKSPACE</span><strong>Your essential destinations, all in one place.</strong></div>
                  <button type="button" className="cx-command-close" aria-label="Close command dock" onClick={() => setIsCommandDockOpen(false)}>×</button>
                </div>
                <div className="cx-command-grid">
                  <button type="button" className="cx-command-item" onClick={() => { setIsCommandDockOpen(false); navigate('/notifications') }}><Bell size={19} /><span>Notifications</span></button>
                  <button type="button" className="cx-command-item" onClick={() => { setIsCommandDockOpen(false); navigate('/search') }}><Search size={19} /><span>Search</span></button>
                  <button type="button" className="cx-command-item" onClick={() => { setIsCommandDockOpen(false); window.open('https://checkmaitrex-official-store.pages.dev', '_blank', 'noopener,noreferrer') }}><Store size={19} /><span>Official Store</span></button>
                  <a className="cx-command-item" href="https://checkmaitrex-chess-club.pages.dev" target="_blank" rel="noopener noreferrer" onClick={() => setIsCommandDockOpen(false)}><UsersRound size={19} /><span>Chess Club</span></a>
                  <a className="cx-command-item" href="https://checkmaitrex-chess-academy.pages.dev" target="_blank" rel="noopener noreferrer" onClick={() => setIsCommandDockOpen(false)}><GraduationCap size={19} /><span>Chess Academy</span></a>
                  <button type="button" className="cx-command-item" disabled aria-label="Chess Media external link coming soon" title="External destination to be added"><Newspaper size={19} /><span>Chess Media</span></button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>
       <main className="cx-main-content">
  <section className="cx-section">
    <LiquidGlassSurface preset="hero" className="cx-welcome-card" role="region" aria-label="Personalized welcome">
      <div className="cx-welcome-copy">
        <span className="cx-welcome-date">{welcomeDate}</span>
        <h1>
          {welcomeGreeting}, <span>{welcomeName}</span>
        </h1>
        <p>{welcomeMessage}</p>
      </div>
      <div className="cx-welcome-emblem" aria-hidden="true">
        <img src={checkmaitrexLogo} alt="" className="cx-welcome-logo" />
        <small>MAKE YOUR NEXT MOVE</small>
      </div>
    </LiquidGlassSurface>

    <section className="cx-section cx-news-section" aria-labelledby="cx-news-title">
      <div className="cx-section-heading cx-news-heading">
        <div>
          <span className="cx-overline">LATEST NEWS & UPDATES</span>
          <h2 id="cx-news-title">Chess World Today</h2>
        </div>
        <span className="cx-news-hint">Auto-scroll · Swipe to explore</span>
      </div>
      <div
        className="cx-news-track glass-edge-fade-x"
        ref={newsTrackRef}
        role="region"
        aria-label="Chess World Today featured stories"
        aria-roledescription="carousel"
        tabIndex={0}
        onScroll={() => {
          const track = newsTrackRef.current
          if (!track) return
          const cards = Array.from(track.children) as HTMLElement[]
          let closest = 0
          let distance = Number.POSITIVE_INFINITY
          cards.forEach((card, index) => {
            const current = Math.abs(card.offsetLeft - track.offsetLeft - track.scrollLeft)
            if (current < distance) { distance = current; closest = index }
          })
          setNewsIndex(closest)
        }}
        onPointerDown={() => { newsAutoScrollPauseUntilRef.current = Date.now() + 10000 }}
        onTouchStart={() => { newsAutoScrollPauseUntilRef.current = Date.now() + 10000 }}
        onWheel={() => { newsAutoScrollPauseUntilRef.current = Date.now() + 10000 }}
        onKeyDown={(event) => {
          newsAutoScrollPauseUntilRef.current = Date.now() + 10000
          if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
          event.preventDefault()
          const track = newsTrackRef.current
          if (!track) return
          const cards = Array.from(track.children) as HTMLElement[]
          if (!cards.length) return
          const direction = event.key === 'ArrowRight' ? 1 : -1
          const nextIndex = (newsIndex + direction + cards.length) % cards.length
          track.scrollTo({
            left: cards[nextIndex].offsetLeft - track.offsetLeft,
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
          })
          setNewsIndex(nextIndex)
        }}
      >
        {featuredChessNews.map((story, index) => {
          const isVideo = story.platform === 'youtube'
          return (
            <article
              key={story.headline}
              className={"cx-news-card cx-news-" + story.accent + (isVideo ? ' cx-news-video' : ' cx-news-text')}
              aria-label={"Story " + (index + 1) + " of " + featuredChessNews.length}
              onClick={() => {
                if (story.source_url) window.open(story.source_url, '_blank', 'noopener,noreferrer')
              }}
              style={{ cursor: 'pointer' }}
            >
              <div className="cx-news-card-copy">
                <div className="cx-news-card-topline">
                  <span className="cx-news-category">{story.category}</span>
                  <span className="cx-news-preview-label">{story.label}</span>
                </div>
                <h3>{story.headline}</h3>
                <p>{story.summary}</p>
                <div className="cx-news-card-footer">
                  <span className="cx-news-author-line" />
                  <strong>{story.meta}</strong>
                </div>
              </div>
              <div className="cx-news-art" aria-hidden="true">
                <div className="cx-news-art-grid" />
                {isVideo ? (
                  <>
                    <span className="cx-news-art-piece">▶</span>
                    <span className="cx-news-art-mark">{String(index + 1).padStart(2, '0')}</span>
                    <Play className="cx-news-art-icon" size={22} />
                  </>
                ) : (
                  <>
                    <span className="cx-news-art-piece">📰</span>
                    <span className="cx-news-art-mark">{String(index + 1).padStart(2, '0')}</span>
                    <Newspaper className="cx-news-art-icon" size={22} />
                  </>
                )}
              </div>
            </article>
          )
        })}
      </div>
      {featuredChessNews.length > 1 && (
        <div className="cx-news-indicators" aria-label="Featured news slides">
          {featuredChessNews.map((story, index) => (
            <button
              key={story.headline}
              type="button"
              className={"cx-news-dot " + (newsIndex === index ? 'active' : '')}
              aria-label={"Show story " + (index + 1) + ": " + story.headline}
              aria-current={newsIndex === index ? 'true' : undefined}
              onClick={() => {
                const track = newsTrackRef.current
                const card = track?.children[index] as HTMLElement | undefined
                if (!track || !card) return
                newsAutoScrollPauseUntilRef.current = Date.now() + 10000
                track.scrollTo({ left: card.offsetLeft - track.offsetLeft, behavior: 'smooth' })
                setNewsIndex(index)
              }}
            />
          ))}
        </div>
      )}
    </section>

    <section className="cx-section cx-home-discovery" aria-label="Chess events and daily discovery">
      <section className="cx-section cx-puzzle-day" aria-labelledby="cx-puzzle-day-title">
        <div className="cx-section-heading">
          <div>
            <span className="cx-overline">DAILY CHESS DISCOVERY</span>
            <h2 id="cx-puzzle-day-title">{dailyDiscoveryTitle}</h2>
          </div>
          <span className="cx-preview-tag">DAILY FEATURE</span>
        </div>
        <div className="cx-puzzle-day-card">
          {dailyDiscoveryItem.type === 'puzzle' ? (
            <>
              <div className="cx-puzzle-board" role="img" aria-label="Illustrative chess puzzle board">
                {['♜','','','♚','','','', '', '','','♟','','♟','','','', '','','','','♙','','','', '','','♙','','','','','', '','','','','♕','','','', '','','','','','','','', '','','','','♔','','',''].map((piece, index) => (
                  <span className={(Math.floor(index / 8) + index % 8) % 2 === 0 ? 'light' : 'dark'} key={index}>{piece}</span>
                ))}
              </div>
              <div className="cx-puzzle-copy">
                <span className="cx-puzzle-kicker">TODAY'S POSITION · PREVIEW</span>
                <h3>{dailyDiscoveryItem.title}</h3>
                <p>{dailyDiscoveryItem.description}</p>
                <div className="cx-puzzle-meta"><span>{dailyDiscoveryItem.difficulty}</span><span>{dailyDiscoveryItem.color}</span></div>
                <button type="button" className="cx-discovery-action" onClick={() => navigate(dailyDiscoveryItem.route)}>Solve Puzzle <ChevronRight size={16} /></button>
              </div>
            </>
          ) : (
            <div className="cx-puzzle-copy">
              <span className="cx-puzzle-kicker">{dailyDiscoveryItem.title}</span>
              <h3>{dailyDiscoveryTitle}</h3>
              <p>{dailyDiscoveryItem.description}</p>
              <button type="button" className="cx-discovery-action" onClick={() => navigate(dailyDiscoveryItem.route)}>{dailyDiscoveryItem.action} <ChevronRight size={16} /></button>
            </div>
          )}
        </div>

      <section className="cx-section" aria-label="Tournaments">
        <div className="cx-section-heading">
          <div><span className="cx-overline">PLAN YOUR NEXT EVENT</span><h2>Tournaments</h2></div>
          <Trophy size={21} />
        </div>
        <div className="cx-tournaments-row" style={{ display: 'flex', gap: 12, overflowX: 'auto', flexWrap: 'nowrap' }}>
          {[
            { key: 'upcoming', label: 'Upcoming Tournaments', detail: 'Open registration and scheduled events' },
            { key: 'live', label: 'Live Tournaments', detail: 'In-progress competitions' },
            { key: 'past', label: 'Past Tournaments', detail: 'Completed events and results' },
          ].map((item) => (
            <section key={item.key} className="cx-discovery-card cx-tournaments" aria-labelledby={`cx-tournaments-${item.key}`} role="button" tabIndex={0} onClick={() => navigate(`/tournaments?segment=${item.key}`)} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); navigate(`/tournaments?segment=${item.key}`) } }} style={{ maxHeight: 160, overflowY: 'auto', flex: '0 0 260px', width: 260 }}>
              <div className="cx-section-heading cx-tournaments-fixed-header">
                <div><span className="cx-overline">PLAN YOUR NEXT EVENT</span><h2 id={`cx-tournaments-${item.key}`}>{item.label}</h2></div>
                <Trophy size={21} />
              </div>
              {Array.from({ length: 10 }, (_, i) => (
                <button type="button" key={i} className="cx-tournament-category-row" onClick={(event) => { event.stopPropagation(); navigate(`/tournaments?segment=${item.key}`) }}>
                  <strong>{item.label.replace(' Tournaments', '')} Tournament {i + 1}</strong>
                  <span>{item.detail}</span>
                  <ChevronRight size={14} />
                </button>
              ))}
              <p className="cx-discovery-footnote">Tap to open. Illustrative entries only.</p>
            </section>
          ))}
        </div>
      </section>

      <div className="cx-discovery-grid" role="region" aria-label="More chess features. Scroll horizontally to explore." tabIndex={0}>
        <section className="cx-discovery-card cx-chess-calendar" aria-labelledby="cx-calendar-title" role="button" tabIndex={0} onClick={() => navigate('/chess-calendar')} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); navigate('/chess-calendar') } }}>
          <div className="cx-section-heading">
            <div><span className="cx-overline">EVENT SCHEDULE</span><h2 id="cx-calendar-title">Chess Calendar</h2></div>
            <CalendarDays size={21} />
          </div>
          {calendarVariant === 0 && (
            <div>
              <div className="cx-calendar-month"><strong>December 2026</strong><span>EVENT OVERVIEW</span></div>
              <div className="cx-calendar-weekdays">{['S','M','T','W','T','F','S'].map((day, i) => <span key={day + i}>{day}</span>)}</div>
              <div className="cx-calendar-days">{Array.from({length: 35}, (_, i) => i < 2 || i > 32 ? null : i - 1).map((day, i) => <span className={day === 13 ? 'is-today' : [15, 19, 26].includes(day || 0) ? 'has-event' : ''} key={i}>{day}</span>)}</div>
            </div>
          )}
          {calendarVariant === 1 && (
            <div style={{ display: 'grid', gap: 6, padding: '8px 0' }}>
              {['Dec 15 · Blitz Arena', 'Dec 19 · Rapid Open', 'Dec 26 · Classical Cup'].map((e) => (
                <div key={e} style={{ padding: '8px 10px', border: '1px solid var(--cx-border)', borderRadius: 8, background: 'var(--cx-surface-2)', color: 'var(--cx-text)', fontSize: 11 }}>{e}</div>
              ))}
            </div>
          )}
          {calendarVariant === 2 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, padding: '8px 0' }}>
              {Array.from({ length: 12 }, (_, i) => (
                <span key={i} style={{ width: 28, height: 28, display: 'grid', placeItems: 'center', borderRadius: 6, background: [15, 19, 26].includes(i + 14) ? 'var(--cx-gold)' : 'var(--cx-surface-2)', color: [15, 19, 26].includes(i + 14) ? '#17110a' : 'var(--cx-text)', fontSize: 10, fontWeight: 700 }}>{i + 14}</span>
              ))}
            </div>
          )}
          {calendarVariant === 3 && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, padding: '8px 0' }}>
              {Array.from({ length: 31 }, (_, i) => (
                <span key={i} style={{ aspectRatio: '1', display: 'grid', placeItems: 'center', borderRadius: 4, background: [15, 19, 26].includes(i + 1) ? 'var(--cx-gold)' : 'var(--cx-surface-2)', color: [15, 19, 26].includes(i + 1) ? '#17110a' : 'var(--cx-text)', fontSize: 9, fontWeight: 700 }}>{i + 1}</span>
              ))}
            </div>
          )}
          {calendarVariant === 4 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: '8px 0' }}>
              {['Mon 15', 'Tue 16', 'Wed 17', 'Thu 18', 'Fri 19'].map((d, i) => (
                <div key={d} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 8px', borderRadius: 6, background: i === 2 ? 'var(--cx-surface-2)' : 'transparent', border: '1px solid var(--cx-border)' }}>
                  <span style={{ color: 'var(--cx-gold)', fontSize: 10, fontWeight: 800, width: 40 }}>{d}</span>
                  <span style={{ color: 'var(--cx-text)', fontSize: 10 }}>{i === 2 ? 'Rapid Open' : '—'}</span>
                </div>
              ))}
            </div>
          )}
          {calendarVariant === 5 && (
            <div style={{ display: 'flex', gap: 8, overflowX: 'auto', padding: '8px 0' }}>
              {['W1', 'W2', 'W3', 'W4'].map((w, i) => (
                <div key={w} style={{ flex: '0 0 60px', padding: '8px', borderRadius: 8, background: 'var(--cx-surface-2)', border: '1px solid var(--cx-border)', textAlign: 'center' }}>
                  <strong style={{ display: 'block', color: 'var(--cx-gold)', fontSize: 11 }}>{w}</strong>
                  <span style={{ color: 'var(--cx-muted)', fontSize: 9 }}>{i === 1 ? '2 events' : '—'}</span>
                </div>
              ))}
            </div>
          )}
          {calendarVariant === 6 && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, padding: '8px 0' }}>
              {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((m, i) => (
                <div key={m} style={{ padding: '6px', borderRadius: 6, background: i === 11 ? 'var(--cx-gold)' : 'var(--cx-surface-2)', color: i === 11 ? '#17110a' : 'var(--cx-text)', fontSize: 9, fontWeight: 700, textAlign: 'center' }}>{m}</div>
              ))}
            </div>
          )}
          {calendarVariant === 7 && (
            <div style={{ display: 'grid', gap: 4, padding: '8px 0' }}>
              {Array.from({ length: 5 }, (_, i) => (
                <div key={i} style={{ height: 8, borderRadius: 4, background: 'var(--cx-surface-2)', overflow: 'hidden' }}>
                  <div style={{ width: `${30 + i * 15}%`, height: '100%', background: 'var(--cx-gold)', borderRadius: 4 }} />
                </div>
              ))}
            </div>
          )}
          {calendarVariant === 8 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, padding: '8px 0', justifyContent: 'center' }}>
              {Array.from({ length: 28 }, (_, i) => (
                <span key={i} style={{ width: 14, height: 14, borderRadius: '50%', background: [15, 19, 26].includes(i + 1) ? 'var(--cx-gold)' : 'var(--cx-surface-2)' }} />
              ))}
            </div>
          )}
          {calendarVariant === 9 && (
            <div style={{ padding: '8px 0', textAlign: 'center' }}>
              <div style={{ fontSize: 28, fontWeight: 900, color: 'var(--cx-gold)' }}>Dec 25</div>
              <div style={{ fontSize: 10, color: 'var(--cx-muted)' }}>Today · 3 events</div>
              <div style={{ marginTop: 8, display: 'grid', gap: 4 }}>
                {['Blitz Arena 14:00', 'Rapid Open 18:00'].map((e) => (
                  <div key={e} style={{ padding: '4px 8px', borderRadius: 6, background: 'var(--cx-surface-2)', color: 'var(--cx-text)', fontSize: 10 }}>{e}</div>
                ))}
              </div>
            </div>
          )}
          <p className="cx-discovery-footnote">Tap to open the full chess calendar. Sample dates require a verified schedule.</p>
        </section>

        <section className="cx-discovery-card cx-live-rankings" aria-labelledby="cx-rankings-title" role="button" tabIndex={0} onClick={() => navigate('/live-rankings')} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); navigate('/live-rankings') } }}>
          <div className="cx-section-heading">
            <div><span className="cx-overline">PLAYER STANDINGS</span><h2 id="cx-rankings-title">Live Chess Rankings</h2></div>
            <Crown size={21} />
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }} onClick={(e) => e.stopPropagation()}>
            {['Bullet', 'Blitz', 'Rapid', 'Classical', 'Daily'].map((f) => (
              <button key={f} type="button" onClick={() => setRankingFormat(f)} style={{ padding: '4px 8px', borderRadius: 8, border: '1px solid var(--cx-border)', background: rankingFormat === f ? 'var(--cx-gold)' : 'var(--cx-surface-2)', color: rankingFormat === f ? '#17110a' : 'var(--cx-text)', fontSize: 9, fontWeight: 700, cursor: 'pointer' }}>
                {f}
              </button>
            ))}
          </div>
          <div className="cx-ranking-list cx-ranking-list--scroll" ref={rankingListRef} tabIndex={0} aria-label="Live chess rankings" onClick={(event) => event.stopPropagation()}>
            {Array.from({ length: 12 }, (_, index) => (
              <article key={index}>
                <span>{index + 1}</span>
                <div>
                  <strong>Sample Player {String(index + 1).padStart(3, '0')}</strong>
                  <small>{rankingFormat} · Global leaderboard preview</small>
                </div>
                <b>{2200 - index * 12}</b>
              </article>
            ))}
          </div>
          <p className="cx-discovery-footnote">Tap the card to open the full rankings page. Sample data only.</p>
        </section>

        <section className="cx-discovery-card cx-highlights" aria-labelledby="cx-highlights-title">
          <div className="cx-section-heading">
            <div><span className="cx-overline">GAME ANALYSIS & MOMENTS</span><h2 id="cx-highlights-title">Recent Chess Highlights</h2></div>
            <Sparkles size={21} />
          </div>
          <div className="cx-highlight-list cx-highlight-list--scroll" ref={highlightsListRef} tabIndex={0} aria-label="Recent chess highlights">
            <article><span className="cx-highlight-number">01</span><div><strong>Decisive tactical combinations</strong><p>Key moments that changed the course of a game.</p></div></article>
            <article><span className="cx-highlight-number">02</span><div><strong>Endgame technique</strong><p>Precision and planning in critical positions.</p></div></article>
            <article><span className="cx-highlight-number">03</span><div><strong>Opening ideas in practice</strong><p>Practical ideas from high-level chess.</p></div></article>
            <article><span className="cx-highlight-number">04</span><div><strong>Defensive resources</strong><p>Finding resilience in difficult positions.</p></div></article>
            <article><span className="cx-highlight-number">05</span><div><strong>Time trouble decisions</strong><p>Practical choices under pressure.</p></div></article>
          </div>
          <p className="cx-discovery-footnote">Editorial preview cards · no video or external highlight feed.</p>
        </section>
      </div>
    </section>

    <MaitronXAssistant homepageMode />

<div
  className="cx-feature-track glass-edge-fade-x"
  ref={featureTrackRef}
  style={{ scrollBehavior: 'auto' }}
  onScroll={updateFeatureIndex}
  role="region"
  aria-label="Home training and play shortcuts"
  tabIndex={0}
>
{features.map((feature) => {
  const Icon = feature.icon

  return (
    <Link
      to={featureDestinations[feature.title]}
      className={`cx-feature-card cx-${feature.color}`}
      key={feature.title}
    >
      <div className="cx-feature-top">
        <span>{feature.label}</span>
        <Icon size={23} />
      </div>

      <div className="cx-feature-bottom">
        <h2>{feature.title}</h2>
        <p>{feature.description}</p>
        <span className="cx-feature-arrow">
          Explore <ChevronRight size={15} />
        </span>
      </div>
    </Link>
  )
})}
</div>

<div className="cx-carousel-indicators" aria-label="Feature slides">
            {features.map((feature, index) => (
              <button
                key={feature.title}
                className={`cx-carousel-dot ${featureIndex === index ? 'active' : ''}`}
                type="button"
                aria-label={`Go to ${feature.title}`}
                aria-current={featureIndex === index ? 'true' : undefined}
                onClick={() => goToFeature(index)}
              />
            ))}
          </div>
        </section>


        <section className="cx-section">
                    <div className="cx-section-heading">
            <div>
              <span className="cx-overline">YOUR CHESS PERFORMANCE</span>
              <h2>Ratings</h2>
            </div>
<button
  className="cx-text-link"
  type="button"
  onClick={() => navigate('/profile/ratings')}
>
  View all <ChevronRight size={15} />
</button>
</div>

<div className="cx-rating-track" ref={homeRatingTrackRef} role="region" aria-label="Chess ratings" tabIndex={0} style={{ scrollBehavior: 'auto' }}>
            {ratings.map((rating, index) => (
              <article className="cx-rating-card" key={`${rating.name}-${index}`}>
                <div className="cx-rating-icon">
                  <RatingIcon name={rating.name} />
                </div>

                <span className="cx-rating-name">{rating.name}</span>
                <strong>{rating.rating}</strong>
                <span className="cx-rating-label">Rating</span>
              </article>
            ))}
          </div>
        </section>

        <section className="cx-section">
          <div className="cx-section-heading">
            <div>
              <span className="cx-overline">YOUR NETWORK</span>
              <h2>Friends</h2>
            </div>
<button
  className="cx-text-link"
  type="button"
  onClick={() => navigate('/profile/friends')}
>
  View all <ChevronRight size={15} />
</button>
</div>

<div className="cx-friends-track" ref={homeFriendsTrackRef} role="region" aria-label="Friends list" tabIndex={0} style={{ scrollBehavior: 'auto' }}>
            {[...visibleFriends, ...visibleFriends].map((friend, idx) => (
              <article className="cx-friend-card" key={`${friend.username}-${idx}`}>
                <div className="cx-friend-avatar">
                  <CircleUserRound size={31} />
                  <span
                    className={`cx-online-indicator ${
                      friend.status === 'online' ? 'is-online' : ''
                    }`}
                  />
                </div>

                <strong>{friend.name}</strong>
                <span className="cx-friend-username">{friend.username}</span>
                <span className="cx-friend-rating">
                  {friend.rating} <span>Rating</span>
                </span>
                <span
                  className={`cx-friend-status ${
                    friend.status === 'online' ? 'online' : ''
                  }`}
                >
                  {friend.status}
                </span>
              </article>
            ))}
          </div>
        </section>

        <section className="cx-section cx-history-section">
          <div className="cx-section-heading">
            <div>
              <span className="cx-overline">YOUR RECENT ACTIVITY</span>
              <h2>Game History</h2>
            </div>
<button
  className="cx-text-link"
  type="button"
  onClick={() => navigate('/profile/games')}
>
  View All Games <ChevronRight size={15} />
</button>
</div>

<div className="cx-history-list">
            {games.map((game, index) => (
              <article className="cx-game-row" key={`${game.opponent}-${index}`}>
                <div className={`cx-game-result ${game.color}`}>
                  {game.result === 'Victory' ? (
                    <Trophy size={18} />
                  ) : (
                    <Swords size={18} />
                  )}
                </div>

                <div className="cx-game-opponent">
                  <strong>{game.opponent}</strong>
                  <span>{game.mode} · {game.time}</span>
                </div>

                <div className="cx-game-date">
                  <Clock3 size={13} />
                  {game.date}
                </div>

                <div className={`cx-game-rating ${game.color}`}>
                  {game.rating}
                </div>

                <ChevronRight className="cx-game-arrow" size={17} />
              </article>
            ))}
          </div>
        </section>

        <section className="cx-section cx-live-showcase-section" aria-labelledby="cx-live-showcase-title">
          <div className="cx-section-heading cx-live-showcase-heading">
            <div>
              <span className="cx-overline">LIVE FORMATS</span>
              <h2 id="cx-live-showcase-title">Featured Live Games</h2>
              <p className="cx-live-showcase-subtitle">Currently Playing Across Time Controls</p>
            </div>
            <span className="cx-live-showcase-hint">Swipe to Explore</span>
          </div>

          <div
            className="cx-live-showcase-track"
            ref={homeLiveShowcaseTrackRef}
            role="region"
            aria-label="Live chess time control board previews"
            aria-roledescription="carousel"
            tabIndex={0}
            style={{ scrollBehavior: 'auto' }}
          >
            {['Bullet', 'Blitz', 'Rapid', 'Classical', 'Daily'].map((name, idx) => (
              <article className="cx-live-board-card is-selectable" key={`${name}-${idx}`}>
                <div className="cx-live-board-preview" aria-hidden="true">
                  <div className="cx-live-board-pattern">
                    {Array.from({ length: 64 }, (_, index) => (
                      <span
                        className={(Math.floor(index / 8) + index % 8) % 2 === 0 ? 'light' : 'dark'}
                        key={index}
                      />
                    ))}
                  </div>
                  <span className="cx-live-board-knight">♞</span>
                </div>
                <div className="cx-live-board-meta">
                  <span className="cx-live-board-kicker">LIVE FORMAT · TIME CONTROL</span>
                  <h3>{name}</h3>
                </div>
              </article>
            ))}
          </div>
          <p className="cx-live-showcase-note">Concept boards for Bullet, Blitz, Rapid, Classical, and Daily. No live games or external feeds.</p>
        </section>

        <section className="cx-section cx-chess-corner-section" aria-label="The Chess Corner">
          <div className="cx-section-heading cx-chess-corner-heading">
            <div>
              <span className="cx-overline">DAILY CHESS DISCOVERY</span>
              <h2>The Chess Corner</h2>
            </div>
            <span className="cx-chess-corner-hint">Auto-scroll · Swipe to explore</span>
          </div>

          <div
            className="cx-chess-corner-track"
            ref={chessCornerTrackRef}
            role="region"
            aria-label="The Chess Corner cards"
            aria-roledescription="carousel"
            tabIndex={0}
            onPointerEnter={() => { autoScrollPauseUntilRef.current = Number.POSITIVE_INFINITY }}
            onPointerLeave={() => { autoScrollPauseUntilRef.current = Date.now() + 2500 }}
            onFocus={() => { autoScrollPauseUntilRef.current = Number.POSITIVE_INFINITY }}
            onBlur={() => { autoScrollPauseUntilRef.current = Date.now() + 2500 }}
            onTouchStart={() => { autoScrollPauseUntilRef.current = Number.POSITIVE_INFINITY }}
            onTouchEnd={() => { autoScrollPauseUntilRef.current = Date.now() + 2500 }}
            onTouchCancel={() => { autoScrollPauseUntilRef.current = Date.now() + 2500 }}
            onKeyDown={(event) => {
              if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
              event.preventDefault()
              const track = chessCornerTrackRef.current
              if (!track) return
              const cards = Array.from(track.children) as HTMLElement[]
              if (!cards.length) return
              const direction = event.key === 'ArrowRight' ? 1 : -1
              const nextIndex = (chessCornerIndex + direction + cards.length) % cards.length
              autoScrollPauseUntilRef.current = Date.now() + 10000
              track.scrollTo({ left: cards[nextIndex].offsetLeft - track.offsetLeft, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
              setChessCornerIndex(nextIndex)
            }}
            onScroll={() => {
              const track = chessCornerTrackRef.current
              if (!track) return
              const cards = Array.from(track.children) as HTMLElement[]
              let closest = 0
              let distance = Number.POSITIVE_INFINITY
              cards.forEach((card, index) => {
                const current = Math.abs(card.offsetLeft - track.offsetLeft - track.scrollLeft)
                if (current < distance) { distance = current; closest = index }
              })
              setChessCornerIndex(closest)
            }}
          >
            <DailyQuote />

            <article className="cx-corner-card cx-corner-challenge" aria-label="Slide 2 of 5: Daily Chess Challenge">
              <div className="cx-corner-card-top">
                <span>PLAY & THINK</span>
                <Target size={22} aria-hidden="true" />
              </div>
              <div className="cx-corner-card-copy">
                <h3>Daily Chess Challenge</h3>
                <p>Give your tactical vision a workout. Find a strong move and calculate the response before you play.</p>
              </div>
              <button type="button" className="cx-corner-card-action" onClick={() => navigate('/puzzles')}>
                Explore puzzles <ChevronRight size={15} />
              </button>
            </article>

            <article className="cx-corner-card cx-corner-fact" aria-label="Slide 3 of 5: Chess Fact">
              <div className="cx-corner-card-top">
                <span>KNOW YOUR GAME</span>
                <Sparkles size={22} aria-hidden="true" />
              </div>
              <div className="cx-corner-card-copy">
                <h3>Chess Fact</h3>
                <p>{chessCornerContent?.fact.text ?? 'Loading today’s chess fact…'}</p>
              </div>
              {chessCornerContent && <a className="cx-corner-card-footnote" href={chessCornerContent.fact.sourceUrl} target="_blank" rel="noopener noreferrer">Source: {chessCornerContent.fact.sourceTitle}</a>}
            </article>

            <article className="cx-corner-card cx-corner-history" aria-label="Slide 4 of 5: Today in Chess">
              <div className="cx-corner-card-top">
                <span>FROM THE CHESS ARCHIVE</span>
                <CalendarDays size={22} aria-hidden="true" />
              </div>
              <div className="cx-corner-card-copy">
                <span className="cx-corner-year">{chessCornerContent?.history.year ?? "—"}</span>
                <h3>Today in Chess</h3>
                <strong>{chessCornerContent?.history.title ?? "Loading chess history…"}</strong>
                <p>{chessCornerContent?.history.detail ?? "Today’s chess archive is loading."}</p>
              </div>
              {chessCornerContent && <a className="cx-corner-card-footnote" href={chessCornerContent.history.sourceUrl} target="_blank" rel="noopener noreferrer">{chessCornerContent.historyIsExactDate ? "On this date" : "Chess history spotlight"} · {chessCornerContent.history.sourceTitle}</a>}
            </article>

            <article className="cx-corner-card cx-corner-tip" aria-label="Slide 5 of 5: Chess Tip of the Day">
              <div className="cx-corner-card-top">
                <span>LEVEL UP YOUR PLAY</span>
                <Lightbulb size={22} aria-hidden="true" />
              </div>
              <div className="cx-corner-card-copy">
                <h3>Chess Tip of the Day</h3>
                <p>{chessCornerContent?.tip.text ?? 'Loading today’s chess tip…'}</p>
              </div>
              <span className="cx-corner-card-footnote">Small habits. Stronger decisions.</span>
            </article>
          </div>

          <div className="cx-chess-corner-indicators" aria-label="Chess Corner card navigation">
            {[0, 1, 2, 3, 4].map((index) => (
              <button
                key={index}
                type="button"
                className={chessCornerIndex === index ? 'active' : ''}
                aria-label={`Go to card ${index + 1} of 5`}
                aria-current={chessCornerIndex === index ? 'true' : undefined}
                onClick={() => {
                  const track = chessCornerTrackRef.current
                  const card = track?.children[index] as HTMLElement | undefined
                  if (!track || !card) return
                  autoScrollPauseUntilRef.current = Date.now() + 10000
                  track.scrollTo({ left: card.offsetLeft - track.offsetLeft, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
                  setChessCornerIndex(index)
                }}
              />
            ))}
          </div>
        </section>
        </section>
        
        <footer className="cx-home-footer">
          © {new Date().getFullYear()} CheckmaîtréX • All rights reserved.
          <span>Calculate. Conquer. Checkmate.</span>
        </footer>
      </main>
    </div>
  )
}

export default HomePage
