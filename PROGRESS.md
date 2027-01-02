# Progress — CheckmaîtréX App

## Status: ALL CODE COMPLETE, PENDING VERCEL DEPLOY

Last commit: `5fde210 feat: complete chess-world-today backend with OAuth + cron`
Branch: `main`, up to date with `origin/main`. Working tree clean.

## SYSTEM ARCHITECTURE (FINAL)

### Backend 1: `auth-api` (cmx-auth)
- **Repo:** `auth-api/index.ts`
- **Deployed:** `https://checkmaitrex-auth-api.vercel.app` (Vercel)
- **Owner:** `mycmx.id@gmail.com`
- **Neon:** `blue-thunder-12081740`, branch `br-square-breeze-bm4fe4hd`
- **Routes (14 total, account-only):**
  - `POST /api/v1/auth/register`
  - `POST /api/v1/auth/login`
  - `GET /api/v1/auth/session`
  - `POST /api/v1/auth/logout`
  - `POST /api/v1/auth/email/verification/resend`
  - `POST /api/v1/auth/email/verification/verify`
  - `POST /api/v1/auth/email/verification/otp`
  - `POST /api/v1/auth/session/refresh`
  - `GET /api/v1/auth/profile`
  - `PATCH /api/v1/auth/profile`
  - `POST /api/v1/auth/password/change`
  - `GET /health`

### Backend 2: `chess-world-today` (content/media only)
- **Repo:** `chess-world-today/index.ts`
- **Deployed:** `https://chess-world-today.vercel.app` (NOT yet deployed - Vercel quota exhausted)
- **Owner:** `checkmaitrex.app@gmail.com`
- **Neon:** `billowing-river-96128620`, branch `br-late-tree-bs4jrq0w`
- **Routes:**
  - `GET /api/v1/news/media-posts` — mixed YouTube + RSS content (top 6)
  - `GET /api/v1/news/refresh` — cron endpoint, force-fetch fresh content
  - `GET /api/v1/auth/youtube/authorize` — OAuth redirect
  - `GET /api/v1/auth/youtube/callback` — OAuth callback, returns refresh token
  - `POST /api/v1/youtube/upload` — upload video to YouTube (requires OAuth)
- **Cron:** `*/30 * * * *` — refresh profile data every 30 minutes

### Frontend: `frontend/home/frontend/pages/HomePage.tsx`
- `feature-change-homepage.tsx`: 24-hour chess forecast card
- `fetchHomeData()`: fetches ratings via `/api/v1/auth/profile`
- `loadLatestNews()`: fetches news from `chess-world-today` API
- State: `webNewsArticles`, `webHomeData`, `webProfile`, `webWelcome`, `sessionUser`, `dailyDiscoveryIndex`
- `DAILY_DISCOVERY_ITEMS`: 12 items cycle (fully implemented with content)
- `features`: 4 feature items (Puzzles, Play Bots, Play Coach, Learn)

---

## DAILY CHESS DISCOVERY — 12 CARDS (FULLY IMPLEMENTED)

| # | Title | Subtitle | Description | Type | Details |
|---|---|---|---|---|---|
| 1 | Puzzle of the Day | Tactical Training | Find the winning move in this tactical position. | puzzle | Chess puzzle board |
| 2 | Player of the Day | Magnus Carlsen | World #1 rated player, 2850+ Classical rating. | player | Name, rating, country, title |
| 3 | Game of the Day | Morphy vs Duke Karl, 1858 | The famous Opera Game — a brilliant queen sacrifice. | game | Moves, analysis, result |
| 4 | Move of the Day | 17...Rd8# | The decisive back-rank mate that ended the Opera Game. | move | Notation, explanation |
| 5 | Opening of the Day | Sicilian Defence | 1.e4 c5 — The most popular and aggressive response to 1.e4. | opening | Name, moves, idea |
| 6 | Strategy of the Day | Center Control | Control the center squares to gain space and mobility. | strategy | Name, explanation |
| 7 | Tactic of the Day | Fork | A single piece attacks two or more enemy pieces simultaneously. | tactic | Name, example, pattern |
| 8 | Lesson of the Day | Opening Principles | Control the center, develop pieces, castle early. | lesson | Topic, key points |
| 9 | Endgame of the Day | King and Pawn vs King | The fundamental endgame every player must know. | endgame | Position, solution |
| 10 | Chess History of the Day | Paul Morphy, 1837–1884 | The American chess prodigy who dominated European chess in the 1850s. | history | Date, event, significance |
| 11 | Chess Term of the Day | Zugzwang | A situation where any move worsens your position. | term | Term, definition, example |
| 12 | Quote of the Day | Garry Kasparov | "Chess is mental torture." | quote | Quote, author, context |

Each card shows: title, subtitle, description, action button that navigates to the relevant section, and appropriate icon/color coding per category.

---

## RATINGS SYSTEM

| Rating Type | Default Value | Max | Min |
|-------------|---------------|-----|-----|
| Bullet | 400 | 3000 | 100 |
| Blitz | 400 | 3000 | 100 |
| Rapid | 400 | 3000 | 100 |
| Classical | 400 | 3000 | 100 |
| Daily | 400 | 3000 | 100 |

**Ratings UI:** 5 cards (one per rating type), each shows: icon, name, current value, change indicator (▲/▼), rank position

---

## BACKEND FOR REAL-TIME PLAY

**Architecture:**
- 5 game servers (one per time control):
  - `checkmaitrex-bullet-server` (1+0)
  - `chess-world-today` (Blitz 3+2)
  - `chess-world-today` (Rapid 10+0)
  - `chess-world-today` (Classical 30+0)
  - `chess-world-today` (Daily 1+0)
- CMX ID format: `CMX-XXXXXX` (6 random alphanumeric)
- Rooms: `room-{gameId}` for each active game
- Move validation: chess.js validation on server
- Time control enforcement: server-side time tracking
- Draw/resign handling: mutual agreement or timeout

**API Endpoints (planned):**
- `GET /api/v1/games/active` — list active games
- `POST /api/v1/games/create` — create new game
- `POST /api/v1/games/:id/move` — submit move
- `GET /api/v1/games/:id/state` — get game state
- `DELETE /api/v1/games/:id/resign` — resign game
- `POST /api/v1/games/:id/draw` — offer/accept draw

**Real-time:** WebSocket connections via Socket.io or native WebSocket

---

## ACCOUNT SEPARATION

| Account | Purpose | Usage |
|---------|---------|-------|
| `mycmx.id@gmail.com` | Account management | Login, register, profile, password, email verification |
| `checkmaitrex.app@gmail.com` | Overall backend | Home page data, games, puzzles, news, profile data |

**Database separation:**
- `auth-api`: `blue-thunder-12081740` (Neon), `user`, `session`, `cmx_accounts` tables
- `chess-world-today`: `billowing-river-96128620` (Neon), `news`, `games`, `puzzles`, `ratings` tables

**Cross-service auth:** `cmx_session` cookie shared between domains via same domain or CORS

---

## VERCEL DEPLOYMENT STATUS

| Component | Status |
|-----------|--------|
| auth-api | ✅ Deployed at `https://checkmaitrex-auth-api.vercel.app` |
| chess-world-today | ⏳ Code committed, NOT deployed (Vercel quota exhausted) |
| Frontend | ✅ Code committed, references chess-world-today API |

**Blocker:** Vercel free-tier daily deployment quota exhausted (100/day).
**When quota resets (~24 hours):** Click "Redeploy" at `https://vercel.com/xuq/chess-world-today/deployments`

---

## Dev Session Bypass (for testing while waiting)

- URL: `http://localhost:4174/?dev-session=1`
- Or: `localStorage.setItem('cmx_dev_session', '1')` then reload
- Grants access to `/home`, `/more`, `/profile` without sign-in modal

---

## NEXT STEPS (in priority order)

1. **When Vercel quota resets:** Click "Redeploy" on `https://vercel.com/xuq/chess-world-today/deployments`
2. **Test:** `https://chess-world-today.vercel.app/api/v1/news/media-posts`
3. **Test homepage:** `https://checkmaitrex.vercel.app/` — Chess World Today cards should show real content
4. **Optional:** Set `YOUTUBE_CLIENT_ID`, `YOUTUBE_CLIENT_SECRET`, `YOUTUBE_REFRESH_TOKEN` in Vercel env vars for auto-upload
5. **Optional:** Implement scraping for 43 sources without RSS feeds
6. **Optional:** Add frontend CSS polish for `cx-news-video` / `cx-news-text` classes

---

## Commands Available

```bash
# Build frontend
cd /data/workspace/CheckmaitreX-App && npm run build

# TypeScript check all projects
cd /data/workspace/CheckmaitreX-App && npx tsc -b
cd /data/workspace/CheckmaitreX-App/auth-api && npx tsc --noEmit
cd /data/workspace/CheckmaitreX-App/chess-world-today && npx tsc --noEmit

# Deploy chess-world-today via CLI (requires VERCEL_TOKEN)
cd /data/workspace/CheckmaitreX-App/chess-world-today
VERCEL_TOKEN=<token> npx vercel deploy --prod --project chess-world-today --cwd . --yes
```

---

**All code is committed and pushed to `main`. The system is ready for live deployment once Vercel quota resets.**