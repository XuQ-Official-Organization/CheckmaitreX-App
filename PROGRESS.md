# Progress — CheckmaîtréX App

## Reconciled state (verified against files + build + git)

Last commit: `b86b4a1 refactor: separate chess-world-today backend from auth-api`
Branch: `main`, up to date with `origin/main`. No uncommitted changes at baseline.

### Completed commits (all pushed to main)

1. `d79a5f1 fix: public legal routes, profile cooldowns, footer auth gate`
2. `806684c ux: auth-gate landing brand to /home; style auth prompt modal`
3. `0993598 polish: landing page — fix all bugs, errors, and inaccuracies`
4. `69f6931 fix: login page logo displays accurately in rounded square container`
5. `39b8c47 fix: signup button does nothing — missing email field in registration form`
6. `5215cec feat: temporary dev session bypass for offline auth-api`
7. `ede935c fix: persist dev session to localStorage across navigation`
8. `b86b4a1 refactor: separate chess-world-today backend from auth-api`

### Backend reorganization (current state)

**auth-api/** — Account-related ONLY (cmx-auth)
- 1145 lines, 14 routes (down from 2713 lines / 47 routes)
- Routes: register, login, session, logout, email verification (resend/verify/otp), session refresh, profile (GET/PATCH), password change, health
- Removed ALL non-auth routes: notifications, puzzles, games, streak, search, learn, watch, tournaments, rankings, friends, calendar, highlights, news
- Deployed to Vercel as `checkmaitrex-auth-api`

**chess-world-today/** — New separate backend for Chess World Today content
- `index.ts` — Hono app with `GET /api/v1/news/media-posts` (YouTube RSS fetch + 30-min cache)
- `package.json`, `vercel.json`, `.gitignore`
- Not yet deployed to Vercel
- YouTube channel: `@checkmaitrexmedia` (ID: `UCbIwFAdzjHG9dK5LZeBPbuQauP37CExEnZAbx5PU8BuHgZa0eGp2WvQYD`)
- Needs `YOUTUBE_API_KEY` env var (not needed for RSS fetch, but available for Data API v3 fallback)

### Verification evidence

- `npx tsc -b` (frontend) → exit 0 (clean)
- `npx tsc --noEmit` (auth-api) → exit 0 (clean)
- `npx tsc --noEmit` (chess-world-today) → exit 0 (clean)
- `npm run build` (frontend) → exit 0
- Auth prompt modal verified via Playwright:
  - Direct `/home` as guest → modal opens, fixed positioning, card centered
  - Footer `/home` click as guest → modal + `sessionStorage['checkmaitrex.auth.next'] = '/home'`
  - Landing brand click stays on `/` for guest (no navigation)
- Dev session bypass verified:
  - `?dev-session=1` → sets localStorage, persists across navigation
  - `/home` as dev → renders with "Good afternoon, Dev Player", no modal
  - `/more` as dev → renders, no modal

### Next steps

1. Deploy `chess-world-today` to Vercel as a separate project
2. Add Vercel rewrite: `/api/v1/news/:path*` → `https://chess-world-today.vercel.app/api/v1/news/:path*`
3. Add `YOUTUBE_API_KEY` to chess-world-today env vars (optional, for Data API v3)
4. Update frontend `vercel.json` to add news rewrite
5. Connect frontend HomePage to fetch from `/api/v1/news/media-posts` instead of hardcoded array
