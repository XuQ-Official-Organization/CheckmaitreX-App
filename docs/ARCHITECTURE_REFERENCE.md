# ARCHITECTURE_REFERENCE.md

## Verified Architecture (Existing, Supported by Source)

### Framework Stack
- **Vite** 6.4.6 (framework.slug: "vite", framework.version from Vercel output config)
- **React** 19.0.0
- **React Router DOM** 7.1.1
- **Tailwind CSS** 4.1.0 (via @tailwindcss/vite plugin)
- **TypeScript** ~5.7.2

### Project Structure
- **Root level:** `index.html`, `vercel.json`, `vite.config.ts`, `package.json`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `404.html`, `.nojekyll`
- **`frontend/app/`** - Root-level app shell (App.tsx, AppLayout.tsx, routing via AppRoutes.tsx)
- **`frontend/home/`** - Home module (daily content, daily quotes, chess corner)
- **`frontend/play/`** - Play module (game modes, bot, friend, tournaments, coach)
- **`frontend/puzzles/`** - Puzzle module (battle, turbo, rush, themes, levels, dashboard, history)
- **`frontend/learn/`** - Learn module (courses, learning tools, panels)
- **`frontend/watch/`** - Watch module (video/series cards, toolbar, preview modal)
- **`frontend/more/`** - More module (settings, legal center, account settings)
- **`frontend/shared/`** - Shared features (profile, notifications, search, streak, assistant, navigation sidebar)
- **`docs/`** - Documentation archive (created for cleanup operation)

### Routing
- **AppRoutes.tsx** - Central route configuration mapping all six navigation modules to their respective page components.
- **Route modules:** HomePage, LearnPage, MorePage (AccountSettingsPage, LegalCenterPage, MorePage), PlayPage (with sub-pages for Computer, Friend, Tournaments, Coach, Destination, PlayComputerPage, PlayFriendPage, PlayTournamentsPage, PlayCoachPage, PlayDestinationPage, SendChallengeLinkPage), PuzzlesPage (with sub-pages for Puzzles, PuzzleBattle, PuzzleDashboard, PuzzleLevel, PuzzleDestination, PuzzleStorm, PuzzleRush, PuzzleTurbo, PuzzleXStreak, PuzzleThemeCategory, PuzzleThemeSet, PuzzleThemeDetail, PuzzleHistory, PlayPuzzlesPage), WatchPage, MorePage sub-pages.
- **All routes** defined in a single `AppRoutes.tsx` file with path-to-component mappings.

### Build Configuration
- **Entry point:** `frontend/app/main.tsx`
- **Vite config:** `base: '/'`, `outDir: 'dist'`, `sourcemap: false`
- **Rollup external:** `/wasm/chess-core/chess_core.js`
- **Build command:** `npm run build` (which runs `validate:chess-corner && audit:daily-quotes && test:chess-corner && tsc -b && vite build`)
- **TypeScript build:** `tsc -b` (builds from root tsconfig.json)

### Deployed Production Configuration
- **Platform:** Vercel
- **Project:** checkmaitrex (prj_46JNVSXkdF7fjS0MrypSpP38ixuu)
- **Framework detection:** Vite (static-build)
- **Build:** `npm run build`
- **Output:** `dist/`
- **Rewrites:** 
  - `/assets/:path*` -> `/assets/:path*` (asset serving)
  - `/.` -> `/` (SPA fallback)
- **Git deployment:** Disabled (`deploymentEnabled: false`)

### Known Architecture Constraints
- No backend/API runtime - pure static frontend.
- Build-time data only (JSON quote files, chess corner data).
- Client-side chess engine via WebAssembly.
- LocalStorage theme preference (`cx-theme`).
- No authentication, authorization, or user persistence.
- All content bundled at deploy time.

### Proposed Architecture (Not Implemented, Marked Clearly)
- No proposed architectures included in this document. All architecture described reflects the verified deployed production state only.