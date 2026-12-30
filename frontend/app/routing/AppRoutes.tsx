import { lazy } from 'react'
import { Link, Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from '../layouts/AppLayout'
// The public Landing Page is the entry experience, so it is imported
// directly (outside AppLayout's Suspense boundary) rather than lazily.
import LandingPage from '../../landing/frontend/pages/LandingPage'
import AuthEntryNoticePage from '../../landing/frontend/pages/AuthEntryNoticePage'

function NotFoundPage() {
  return (
    <main
      className="glass-panel"
      style={{
        minHeight: '60vh',
        display: 'grid',
        placeItems: 'center',
        padding: 24,
        margin: 16,
        textAlign: 'center',
      }}
    >
      <div>
        <p className="glass-badge" data-tone="gold">404</p>
        <h1 style={{ margin: '14px 0 8px' }}>This square is off the board</h1>
        <p style={{ color: 'var(--color-text-secondary)', margin: '0 0 20px' }}>
          The page you asked for does not exist in CheckmaîtréX.
        </p>
        <Link to="/home" className="glass-button glass-button-primary">
          Back to Home
        </Link>
      </div>
    </main>
  )
}

// Route-level lazy imports keep the initial mobile shell smaller.
const MaitronXPage = lazy(() => import('../../shared/features/assistant/frontend/pages/MaitronXPage'))
const HomePage = lazy(() => import('../../home/frontend/pages/HomePage'))
const GlobalChatPage = lazy(() => import('../../home/frontend/pages/GlobalChatPage'))

const PlayPage = lazy(() => import('../../play/frontend/pages/PlayPage'))
const PlayDestinationPage = lazy(() => import('../../play/frontend/pages/PlayDestinationPage'))
const PlayComputerPage = lazy(() => import('../../play/frontend/pages/PlayComputerPage'))
const PlayFriendPage = lazy(() => import('../../play/frontend/pages/PlayFriendPage'))
const SendChallengeLinkPage = lazy(() => import('../../play/frontend/pages/SendChallengeLinkPage'))
const PlayCoachPage = lazy(() => import('../../play/frontend/pages/PlayCoachPage'))
const PlayTournamentsPage = lazy(() => import('../../play/frontend/pages/PlayTournamentsPage'))
const ChessLabPage = lazy(() => import('../../play/frontend/pages/ChessLabPage'))
const TournamentDetailsPage = lazy(() => import('../../play/frontend/pages/TournamentDetailsPage'))
const LocalGamePage = lazy(() => import('../../play/frontend/pages/LocalGamePage'))
const ComputerGamePage = lazy(() => import('../../play/frontend/pages/ComputerGamePage'))
const AnalysisPage = lazy(() => import('../../play/frontend/pages/AnalysisPage'))
const OpeningsPage = lazy(() => import('../../play/frontend/pages/OpeningsPage'))
const GameHistoryPage = lazy(() => import('../../play/frontend/pages/GameHistoryPage'))
const LeaderboardPage = lazy(() => import('../../play/frontend/pages/LeaderboardPage'))
const OtherPlayerProfilePage = lazy(() => import('../../shared/features/profile/frontend/pages/OtherPlayerProfilePage'))
const DailyChessDiscoveryPage = lazy(() => import('../../home/frontend/pages/DailyChessDiscoveryPage'))
const PlayFeaturesPage = lazy(() => import('../../play/frontend/pages/PlayFeaturesPage'))
const TournamentsPage = lazy(() => import('../../play/frontend/pages/TournamentsPage'))
const ChessCalendarPage = lazy(() => import('../../play/frontend/pages/ChessCalendarPage'))
const LiveRankingsPage = lazy(() => import('../../play/frontend/pages/LiveRankingsPage'))
const LiquidGlassLabPage = lazy(() => import('../../play/frontend/pages/LiquidGlassLabPage'))

const PuzzlesPage = lazy(() => import('../../puzzles/frontend/pages/PuzzlesPage'))
const PuzzleDestinationPage = lazy(() => import('../../puzzles/frontend/pages/PuzzleDestinationPage'))
const PlayPuzzlesPage = lazy(() => import('../../puzzles/frontend/pages/PlayPuzzlesPage'))
const DailyPuzzlePage = lazy(() => import('../../puzzles/frontend/pages/DailyPuzzlePage'))
const PuzzleLevelPage = lazy(() => import('../../puzzles/frontend/pages/PuzzleLevelPage'))
const PuzzleThemesPage = lazy(() => import('../../puzzles/frontend/pages/PuzzleThemesPage'))
const PuzzleThemeCategoryPage = lazy(() => import('../../puzzles/frontend/pages/PuzzleThemeCategoryPage'))
const PuzzleThemeDetailPage = lazy(() => import('../../puzzles/frontend/pages/PuzzleThemeDetailPage'))
const PuzzleThemeSetPage = lazy(() => import('../../puzzles/frontend/pages/PuzzleThemeSetPage'))
const PuzzleXStreakPage = lazy(() => import('../../puzzles/frontend/pages/PuzzleXStreakPage'))
const PuzzleStormPage = lazy(() => import('../../puzzles/frontend/pages/PuzzleStormPage'))
const PuzzleRushPage = lazy(() => import('../../puzzles/frontend/pages/PuzzleRushPage'))
const PuzzleBattlePage = lazy(() => import('../../puzzles/frontend/pages/PuzzleBattlePage'))
const PuzzleTurboPage = lazy(() => import('../../puzzles/frontend/pages/PuzzleTurboPage'))
const PuzzleDashboardPage = lazy(() => import('../../puzzles/frontend/pages/PuzzleDashboardPage'))
const PuzzleHistoryPage = lazy(() => import('../../puzzles/frontend/pages/PuzzleHistoryPage'))
const PuzzleSolvePage = lazy(() => import('../../puzzles/frontend/pages/PuzzleSolvePage'))

const LearnPage = lazy(() => import('../../learn/frontend/pages/LearnPage'))
const WatchPage = lazy(() => import('../../watch/frontend/pages/WatchPage'))

const MorePage = lazy(() => import('../../more/frontend/pages/MorePage'))
const SettingsPage = lazy(() => import('../../more/frontend/pages/SettingsPage'))
const AccountSettingsPage = lazy(() => import('../../more/frontend/pages/AccountSettingsPage'))
const LegalCenterPage = lazy(() => import('../../more/frontend/pages/LegalCenterPage'))
const MessagesPage = lazy(() => import('../../more/frontend/pages/MessagesPage'))
const ForumsPage = lazy(() => import('../../more/frontend/pages/ForumsPage'))
const ClubsPage = lazy(() => import('../../more/frontend/pages/ClubsPage'))
const ArticlesPage = lazy(() => import('../../more/frontend/pages/ArticlesPage'))
const NewsPage = lazy(() => import('../../more/frontend/pages/NewsPage'))
const HelpCenterPage = lazy(() => import('../../more/frontend/pages/HelpCenterPage'))
const SupportPage = lazy(() => import('../../more/frontend/pages/SupportPage'))
const ExplorerPage = lazy(() => import('../../more/frontend/pages/ExplorerPage'))
const PracticePage = lazy(() => import('../../more/frontend/pages/PracticePage'))
const InsightsPage = lazy(() => import('../../more/frontend/pages/InsightsPage'))
const VisionPage = lazy(() => import('../../more/frontend/pages/VisionPage'))
const SoloChessPage = lazy(() => import('../../more/frontend/pages/SoloChessPage'))
const EventsPage = lazy(() => import('../../more/frontend/pages/EventsPage'))

const ProfileModule = () => import('../../shared/features/profile/frontend/pages/ProfilePage')
const ProfilePage = lazy(() => ProfileModule().then((module) => ({ default: module.default })))
const ProfileRatingsPage = lazy(() => ProfileModule().then((module) => ({ default: module.ProfileRatingsPage })))
const ProfileGamesPage = lazy(() => ProfileModule().then((module) => ({ default: module.ProfileGamesPage })))
const ProfileFriendsPage = lazy(() => ProfileModule().then((module) => ({ default: module.ProfileFriendsPage })))
const ProfileAchievementsPage = lazy(() => ProfileModule().then((module) => ({ default: module.ProfileAchievementsPage })))
const EditProfilePage = lazy(() => import('../../shared/features/profile/frontend/pages/EditProfilePage'))
const TitleApplicationPage = lazy(() => import('../../shared/features/profile/frontend/pages/TitleApplicationPage'))
const ProfileSelectionModule = () => import('../../shared/features/profile/frontend/pages/ProfileSelectionPages')
const FlairSelectionPage = lazy(() => ProfileSelectionModule().then((module) => ({ default: module.FlairSelectionPage })))
const CountrySelectionPage = lazy(() => ProfileSelectionModule().then((module) => ({ default: module.CountrySelectionPage })))
const ProfileAvatarSelectionPage = lazy(() => import('../../shared/features/profile/frontend/pages/ProfileAvatarSelectionPage'))
const ProfileCoverSelectionPage = lazy(() => import('../../shared/features/profile/frontend/pages/ProfileCoverSelectionPage'))

const NotificationsPage = lazy(() => import('../../shared/features/notifications/frontend/pages/NotificationsPage'))
const StreakPage = lazy(() => import('../../shared/features/streak/frontend/pages/StreakPage'))
const StreakFlameLabPage = lazy(() => import('../../shared/features/streak/frontend/pages/StreakFlameLabPage'))
const SearchPage = lazy(() => import('../../shared/features/search/frontend/pages/SearchPage'))

function AppRoutes() {
  return (
    <Routes>
      {/* PUBLIC LANDING PAGE (frontend-only; auth entry points are honest
          notices until the post-approval backend integration phase) */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/sign-in" element={<AuthEntryNoticePage mode="sign-in" />} />
      <Route path="/register" element={<AuthEntryNoticePage mode="register" />} />

      {/* Pathless layout with explicit child paths only: no index route,
          so this branch can never match (and steal) the exact "/" Landing
          Page route above. Home lives at /home. */}
      <Route element={<AppLayout />}>
        <Route path="home" element={<HomePage />} />

        {/* SHARED FEATURES */}

        <Route
          path="notifications"
          element={<NotificationsPage />}
        />

        <Route
          path="profile/select-flair"
          element={<FlairSelectionPage />}
        />

        <Route
          path="profile/select-country"
          element={<CountrySelectionPage />}
        />

        <Route
          path="profile/select-avatar"
          element={<ProfileAvatarSelectionPage />}
        />

        <Route
          path="profile/select-cover"
          element={<ProfileCoverSelectionPage />}
        />

        <Route
          path="profile/edit"
          element={<EditProfilePage />}
        />

        <Route
          path="profile/title-application"
          element={<TitleApplicationPage />}
        />

        <Route
          path="profile/ratings"
          element={<ProfileRatingsPage />}
        />

        <Route
          path="profile/games"
          element={<ProfileGamesPage />}
        />

        <Route
          path="profile/friends"
          element={<ProfileFriendsPage />}
        />

        <Route
          path="profile/achievements"
          element={<ProfileAchievementsPage />}
        />

        <Route
          path="profile"
          element={<ProfilePage />}
        />

        <Route
          path="streak"
          element={<StreakPage />}
        />

        <Route
          path="streak-flame-lab"
          element={<StreakFlameLabPage />}
        />

        <Route
          path="search"
          element={<SearchPage />}
        />

        {/* HOME — registered at /home above (public Landing Page owns /) */}

        <Route
            path="maitronx"
           element={<MaitronXPage />}
        />

        <Route
          path="global-chat"
          element={<GlobalChatPage />}
        />
        {/* PLAY */}

        <Route
          path="play"
          element={<PlayPage />}
        />

        <Route path="play/now" element={<LocalGamePage />} />

        <Route path="play/local" element={<LocalGamePage />} />

        <Route
          path="play/computer"
          element={<PlayComputerPage />}
        />

        <Route path="play/computer/game" element={<ComputerGamePage />} />

        <Route path="analysis" element={<AnalysisPage />} />

        <Route path="openings" element={<OpeningsPage />} />

        <Route path="history" element={<GameHistoryPage />} />

        <Route path="leaderboard" element={<LeaderboardPage />} />

        <Route path="liquid-glass-lab" element={<LiquidGlassLabPage />} />

        <Route
          path="play/friend"
          element={<PlayFriendPage />}
        />

        <Route
          path="invite/:inviteCode"
          element={<PlayDestinationPage title="Friend Invite" />}
        />

        <Route
          path="play/friend/challenge"
          element={<SendChallengeLinkPage />}
        />

        <Route path="play/friend/pass-and-play" element={<LocalGamePage />} />

        <Route
          path="play/coach"
          element={<PlayCoachPage />}
        />

        <Route
          path="play/tournaments"
          element={<PlayTournamentsPage />}
        />

        <Route
          path="play/tournaments/:tournamentId"
          element={<TournamentDetailsPage />}
        />

        <Route
          path="player/:playerId"
          element={<OtherPlayerProfilePage />}
        />

        <Route
          path="chess-lab"
          element={<ChessLabPage />}
        />

        <Route
          path="daily-chess-discovery"
          element={<DailyChessDiscoveryPage />}
        />

        <Route
          path="play-features"
          element={<PlayFeaturesPage />}
        />

        <Route
          path="tournaments"
          element={<TournamentsPage />}
        />

        <Route
          path="chess-calendar"
          element={<ChessCalendarPage />}
        />

        <Route
          path="live-rankings"
          element={<LiveRankingsPage />}
        />

        {/* PUZZLES */}

        <Route
          path="puzzles"
          element={<PuzzlesPage />}
        />

        <Route
          path="puzzles/play"
          element={<PlayPuzzlesPage />}
        />

        <Route
          path="puzzles/daily"
          element={<DailyPuzzlePage />}
        />

        <Route
            path="puzzles/dashboard"
           element={<PuzzleDashboardPage />}
         />

        <Route
           path="puzzles/dashboard/:mode"
          element={<PuzzleDashboardPage />}
         />

        <Route
          path="puzzles/history"
          element={<PuzzleHistoryPage />}
       />
        
        <Route
          path="puzzles/area/:areaId/level/:level"
          element={<PuzzleLevelPage />}
        />

        {/* PUZZLE THEMES */}

        <Route
          path="puzzles/themes"
          element={<PuzzleThemesPage />}
        />

        <Route
          path="puzzles/themes/:categorySlug"
          element={<PuzzleThemeCategoryPage />}
        />

        <Route
          path="puzzles/themes/:categorySlug/:themeSlug"
          element={<PuzzleThemeDetailPage />}
        />

        <Route
          path="puzzles/themes/:categorySlug/:themeSlug/:setId"
          element={<PuzzleThemeSetPage />}
        />

        <Route
          path="puzzles/streak"
         element={<PuzzleXStreakPage />}
        />

       <Route
           path="puzzles/storm"
           element={<PuzzleStormPage />}
        />
        
        <Route
          path="puzzles/rush"
          element={<PuzzleRushPage />}
        />

      <Route
        path="puzzles/battle"
       element={<PuzzleBattlePage />}
       />

       <Route
          path="puzzles/turbo"
          element={<PuzzleTurboPage />}
        />
        
        <Route
          path="puzzles/solve"
          element={<PuzzleSolvePage />}
        />

        <Route
          path="puzzles/:section"
          element={<PuzzleDestinationPage />}
        />

        {/* LEARN */}

        <Route
          path="learn"
          element={<LearnPage />}
        />

        {/* WATCH */}

        <Route
          path="watch"
          element={<WatchPage />}
        />

{/* MORE */}

<Route
  path="more"
  element={<MorePage />}
/>

<Route path="explorer" element={<ExplorerPage />} />
<Route path="practice" element={<PracticePage />} />
<Route path="insights" element={<InsightsPage />} />
<Route path="vision" element={<VisionPage />} />
<Route path="solo-chess" element={<SoloChessPage />} />
<Route path="events" element={<EventsPage />} />
<Route path="messages" element={<MessagesPage />} />
<Route path="forums" element={<ForumsPage />} />
<Route path="clubs" element={<ClubsPage />} />
<Route path="articles" element={<ArticlesPage />} />
<Route path="news" element={<NewsPage />} />
<Route path="help" element={<HelpCenterPage />} />
<Route path="support" element={<SupportPage />} />

<Route
  path="settings"
  element={<SettingsPage />}
/>

        <Route
  path="settings/account"
  element={<AccountSettingsPage />}
/>

                {/* LEGAL CENTER */}

        <Route
          path="legal"
          element={<LegalCenterPage />}
        />

        <Route
          path="terms"
          element={<LegalCenterPage />}
        />

        <Route
          path="privacy"
          element={<LegalCenterPage />}
        />

        <Route
          path="cookies"
          element={<LegalCenterPage />}
        />

        <Route
          path="copyright"
          element={<LegalCenterPage />}
        />

        <Route
          path="licenses"
          element={<LegalCenterPage />}
        />

        <Route
          path="community-guidelines"
          element={<LegalCenterPage />}
        />

        <Route
          path="fair-play"
          element={<LegalCenterPage />}
        />

        <Route
          path="child-safety"
          element={<LegalCenterPage />}
        />

        <Route
          path="membership-terms"
          element={<LegalCenterPage />}
        />

        <Route
          path="refund-policy"
          element={<LegalCenterPage />}
        />

        <Route
          path="ai-policy"
          element={<LegalCenterPage />}
        />
        
<Route
  path="corporate"
  element={<Navigate to="/more" replace />}
/>

        <Route path="*" element={<NotFoundPage />} />

      </Route>
    </Routes>
  )
}

export default AppRoutes
