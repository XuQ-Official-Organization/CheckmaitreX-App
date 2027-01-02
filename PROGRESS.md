# Progress — CheckmaîtréX App

## Reconciled state (verified against files + build + git)

Last commit: `f0066c0 refactor: auth-api is account-related only (cmx-auth)`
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
9. `f0066c0 refactor: auth-api is account-related only (cmx-auth)`

### Backend architecture (organized, no halo-halo)

**auth-api (cmx-auth)** — Account-related only
- Owner: `mycmx.id@gmail.com`
- Neon project: `blue-thunder-12081740` (database `neondb`, branch `br-square-breeze-bm4fe4hd`)
- 1145 lines, 14 routes: register, login, session, logout, email verification, profile, password change, health
- Deployed to Vercel as `checkmaitrex-auth-api`

**chess-world-today** — Content/media only (Chess World Today)
- Owner: `checkmaitrex.app@gmail.com` (Overall Backend)
- Not yet deployed to Vercel
- `index.ts` — Hono app with `GET /api/v1/news/media-posts`
  - YouTube Data API v3 integration
  - Resolves channel ID from handle `@checkmaitrexmedia`
  - Fetches 3 most recent videos
  - 30-minute cache (delay mechanism)
  - Fallback to cached data on fetch failure
  - YouTube API key passed via `YOUTUBE_API_KEY` env var (NOT hardcoded)
- `package.json`, `vercel.json`, `.gitignore`

### Organization inside Overall Backend

Content tables stay in Neon `neondb` under `public` schema:
- `news` table exists with `idx_news_featured`, `idx_news_category`, `idx_news_published_at`
- `videos` table exists
- auth-api does NOT touch content tables
- chess-world-today will use its own Neon project when deployed

### Verification evidence

- `npx tsc -b` (frontend) → exit 0 (clean)
- `npx tsc --noEmit` (auth-api) → exit 0 (clean)
- `npx tsc --noEmit` (chess-world-today) → exit 0 (clean)
- `npm run build` (frontend) → exit 0
- Auth prompt modal verified via Playwright
- Dev session bypass verified

### YouTube API Key

User provided: `AIzaSyChb-NYVNHXTcsx7D7hYWL9Z-WwlAVLblQ`
- NOT committed to git
- Must be set as `YOUTUBE_API_KEY` env var in chess-world-today Vercel project
- Never log or print this key

### Next steps

1. Set `YOUTUBE_API_KEY` in chess-world-today Vercel env vars
2. Deploy `chess-world-today` to Vercel as separate project
3. Add Vercel rewrite: `/api/v1/news/:path*` → `https://chess-world-today.vercel.app/api/v1/news/:path*`
4. Connect frontend HomePage to fetch from `/api/v1/news/media-posts` instead of hardcoded array
