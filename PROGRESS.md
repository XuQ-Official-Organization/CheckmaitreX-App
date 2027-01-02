# Progress — CheckmaîtréX App

## Status: ALL CODE COMPLETE, PENDING VERCEL DEPLOY

Last commit: `dee7660 feat: cron job — auto-fetch chess news every 30 minutes`
Branch: `main`, up to date with `origin/main`. Working tree clean.

---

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
- **Deployed:** `https://chess-world-today.vercel.app` (NOT yet deployed - quota blocked)
- **Owner:** `checkmaitrex.app@gmail.com`
- **Neon:** `billowing-river-96128620`, branch `br-late-tree-bs4jrq0w`
- **Routes:**
  - `GET /api/v1/news/media-posts` — mixed YouTube + RSS content (top 6)
  - `GET /api/v1/news/refresh` — cron endpoint, force-fetch fresh content
  - `GET /api/v1/auth/youtube/authorize` — OAuth redirect
  - `GET /api/v1/auth/youtube/callback` — OAuth callback, returns refresh token
  - `POST /api/v1/youtube/upload` — upload video to YouTube (requires OAuth)

### Frontend: `frontend/home/frontend/pages/HomePage.tsx`
- Fetches `/api/v1/news/media-posts`
- Vercel rewrite: `/api/v1/news/:path*` → `https://chess-world-today.vercel.app/api/v1/news/:path*`
- CSP connect-src includes `https://chess-world-today.vercel.app`
- Mixed cards: YouTube (play icon ▶️) + text (newspaper icon 📰)
- Click card → opens source URL in new tab
- Falls back to empty state if API down

---

## 50 CHESS NEWS SOURCES CONFIGURED

**7 with active RSS feeds (live now):**
1. The Week in Chess (theweekinchess.com/rss)
2. ChessBase News (en.chessbase.com/rss)
3. Chess.com News (chess.com/news/rss)
4. Chessdom (chessdom.com/rss)
5. ChessBase India (chessbase.in/rss)
6. FIDE (fide.com/rss)
7. Lichess Blog (lichess.org/blog/rss)

**43 configured without RSS** (configured but return empty until scraping added):
- New In Chess, American Chess Magazine, Chess Life, ECU E-Magazine
- Kingpin Chess Magazine, The Chess Journal, Schaaksite.nl
- FIDE Ratings Portal, World Championship 2026, Candidates 2026, World University Terms, FEDA World
- Chess-Results.com, 2700chess.com, World Chess Live Ratings, ChessStats.gg
- Chessable, ChessKid, Take Take Take, Chessiverse, Forward Chess
- Stockfish, Leela Chess Zero, TCEC, Syzygy Endgame Tablebases, Chess Engines Diary, AmateurSchach, RamaChess
- Edward Winter's Chess Notes, Wikipedia Chess Lists, Making Sense of Chess, British Chess News, ChessReads
- C-Squared Podcast, Perpetual Chess Podcast, ChessBase India YouTube
- Chess Stack Exchange, TalkChess, Reddit r/chess, Reddit r/ComputerChess, Open-Chess.org

---

## YOUTUBE DATA API v3

**Endpoint:** `GET /api/v1/news/media-posts` includes 3 recent YouTube videos from `@checkmaitrexmedia`

**OAuth 2.0 endpoints (for auto-upload):**
- `GET /api/v1/auth/youtube/authorize` — redirect user to Google for OAuth
- `GET /api/v1/auth/youtube/callback` — exchange code for refresh token
- `POST /api/v1/youtube/upload` — upload video to YouTube

**Required Env Vars:**
- `YOUTUBE_API_KEY` — for reading videos (READ-ONLY, no OAuth needed)
- `YOUTUBE_CLIENT_ID` — for upload OAuth
- `YOUTUBE_CLIENT_SECRET` — for upload OAuth
- `YOUTUBE_REFRESH_TOKEN` — obtained via /api/v1/auth/youtube/authorize flow

**To get refresh token:**
1. Deploy chess-world-today to Vercel
2. Visit `https://chess-world-today.vercel.app/api/v1/auth/youtube/authorize`
3. Click "Allow" on Google consent screen
4. Copy the `refresh_token` from JSON response
5. Set as `YOUTUBE_REFRESH_TOKEN` in Vercel env vars

---

## CRON JOB (30-minute auto-fetch)

**Endpoint:** `GET /api/v1/news/refresh`
**Schedule:** `*/30 * * * *` (every 30 minutes)
**Config:** `chess-world-today/vercel.json` crons field

**Behavior:**
- Force-fetches fresh content regardless of cache
- Updates the in-memory cache
- Frontend picks up fresh content on next page load
- Note: Vercel Hobby plan limits cron to daily. Pro plan needed for 30-min cron.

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