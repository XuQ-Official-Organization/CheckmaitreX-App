
import {
  Navigate,
  Route,
  Routes,
} from 'react-router-dom'

import AppLayout from '../layouts/AppLayout'
// SHARED: ASSISTANT
import MaitronXPage from '../../shared/features/assistant/frontend/pages/MaitronXPage'
// HOME
import HomePage from '../../home/frontend/pages/HomePage'

// PLAY
import PlayPage from '../../play/frontend/pages/PlayPage'
import PlayDestinationPage from '../../play/frontend/pages/PlayDestinationPage'
import PlayComputerPage from '../../play/frontend/pages/PlayComputerPage'
import PlayFriendPage from '../../play/frontend/pages/PlayFriendPage'
import SendChallengeLinkPage from '../../play/frontend/pages/SendChallengeLinkPage'
import PlayCoachPage from '../../play/frontend/pages/PlayCoachPage'
import PlayTournamentsPage from '../../play/frontend/pages/PlayTournamentsPage'
import TournamentDetailsPage from '../../play/frontend/pages/TournamentDetailsPage'
import LocalGamePage from '../../play/frontend/pages/LocalGamePage'
import ComputerGamePage from '../../play/frontend/pages/ComputerGamePage'
import AnalysisPage from '../../play/frontend/pages/AnalysisPage'
import OpeningsPage from '../../play/frontend/pages/OpeningsPage'
import GameHistoryPage from '../../play/frontend/pages/GameHistoryPage'
import LeaderboardPage from '../../play/frontend/pages/LeaderboardPage'
import LiquidGlassLabPage from '../../play/frontend/pages/LiquidGlassLabPage'

// PUZZLES
import PuzzlesPage from '../../puzzles/frontend/pages/PuzzlesPage'
import PuzzleDestinationPage from '../../puzzles/frontend/pages/PuzzleDestinationPage'
import PlayPuzzlesPage from '../../puzzles/frontend/pages/PlayPuzzlesPage'
import PuzzleLevelPage from '../../puzzles/frontend/pages/PuzzleLevelPage'
import PuzzleThemesPage from '../../puzzles/frontend/pages/PuzzleThemesPage'
import PuzzleThemeCategoryPage from '../../puzzles/frontend/pages/PuzzleThemeCategoryPage'
import PuzzleThemeDetailPage from '../../puzzles/frontend/pages/PuzzleThemeDetailPage'
import PuzzleThemeSetPage from '../../puzzles/frontend/pages/PuzzleThemeSetPage'
import PuzzleXStreakPage from '../../puzzles/frontend/pages/PuzzleXStreakPage'
import PuzzleStormPage from '../../puzzles/frontend/pages/PuzzleStormPage'
import PuzzleRushPage from '../../puzzles/frontend/pages/PuzzleRushPage'
import PuzzleBattlePage from '../../puzzles/frontend/pages/PuzzleBattlePage'
import PuzzleTurboPage from '../../puzzles/frontend/pages/PuzzleTurboPage'
import PuzzleDashboardPage from '../../puzzles/frontend/pages/PuzzleDashboardPage'
import PuzzleHistoryPage from '../../puzzles/frontend/pages/PuzzleHistoryPage'

// LEARN
import LearnPage from '../../learn/frontend/pages/LearnPage'

// WATCH
import WatchPage from '../../watch/frontend/pages/WatchPage'

// MORE
import MorePage from '../../more/frontend/pages/MorePage'
// SETTINGS
import SettingsPage from '../../more/frontend/pages/SettingsPage'
import AccountSettingsPage from '../../more/frontend/pages/AccountSettingsPage'
import LegalCenterPage from '../../more/frontend/pages/LegalCenterPage'
// SHARED: PROFILE
import ProfilePage, {
  ProfileRatingsPage,
  ProfileGamesPage,
  ProfileFriendsPage,
  ProfileAchievementsPage,
} from '../../shared/features/profile/frontend/pages/ProfilePage'

import EditProfilePage from '../../shared/features/profile/frontend/pages/EditProfilePage'
import TitleApplicationPage from '../../shared/features/profile/frontend/pages/TitleApplicationPage'

import {
  FlairSelectionPage,
  CountrySelectionPage,
} from '../../shared/features/profile/frontend/pages/ProfileSelectionPages'

import ProfileAvatarSelectionPage from '../../shared/features/profile/frontend/pages/ProfileAvatarSelectionPage'
import ProfileCoverSelectionPage from '../../shared/features/profile/frontend/pages/ProfileCoverSelectionPage'

// SHARED: NOTIFICATIONS
import NotificationsPage from '../../shared/features/notifications/frontend/pages/NotificationsPage'

// SHARED: STREAK
import StreakPage from '../../shared/features/streak/frontend/pages/StreakPage'

// SHARED: SEARCH
import SearchPage from '../../shared/features/search/frontend/pages/SearchPage'

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<AppLayout />}>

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
          path="search"
          element={<SearchPage />}
        />

        {/* HOME */}

        <Route
          index
          element={<HomePage />}
        />

        <Route
            path="maitronx"
           element={<MaitronXPage />}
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

      </Route>
    </Routes>
  )
}

export default AppRoutes
