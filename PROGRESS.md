# Progress — CheckmaîtréX App

## Reconciled state (verified against files + build + git)

Last commit: `3d241cb feat: connect HomePage Chess World Today to chess-world-today API`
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
10. `e207303 feat: chess-world-today YouTube Data API v3 integration`
11. `3d241cb feat: connect HomePage Chess World Today to chess-world-today API`

### Backend architecture (organized, no halo-halo)

| Backend | Folder | Owner | Purpose | Status |
|---------|--------|-------|---------|--------|
| **cmx-auth** | `auth-api/` | `mycmx.id@gmail.com` | Account-related only | ✅ Deployed to Vercel |
| **chess-world-today** | `chess-world-today/` | `checkmaitrex.app@gmail.com` | Content/media only | ✅ Deployed to Vercel |

### auth-api (cmx-auth) — 1145 lines, 14 routes
- Register, login, session, logout, email verification, profile, password change, health
- **No game/content routes** — all moved out
- Deployed to Vercel as `checkmaitrex-auth-api`

### chess-world-today — Content backend
- Deployed to Vercel at `https://chess-world-today.vercel.app`
- `GET /api/v1/news/media-posts` — YouTube Data API v3
  - Resolves channel ID from handle `@checkmaitrexmedia`
  - Fetches 3 most recent videos with title, description, thumbnail, publishedAt
  - 30-minute cache (delay mechanism)
  - Fallback to cached data on fetch failure
- `YOUTUBE_API_KEY` set in Vercel production env vars (user-provided, not in git)

### Frontend (HomePage.tsx)
- `featuredChessNews` fetches from `/api/v1/news/media-posts`
- Vercel rewrite: `/api/v1/news/:path*` → `https://chess-world-today.vercel.app/api/v1/news/:path*`
- CSP connect-src includes `https://chess-world-today.vercel.app`
- Falls back to mock data if API is down

### Neon Database
- Project: `blue-thunder-12081740` (name: `cmx-auth`)
- Owner: `mycmx.id@gmail.com`
- Branch: `br-square-breeze-bm4fe4hd` (default, main)
- Contains both auth tables and content tables (news, videos, etc.) in `public` schema

### Verification evidence

- `npx tsc -b` (frontend) → exit 0 (clean)
- `npx tsc --noEmit` (auth-api) → exit 0 (clean)
- `npx tsc --noEmit` (chess-world-today) → exit 0 (clean)
- `npm run build` (frontend) → exit 0
- Auth prompt modal verified via Playwright
- Dev session bypass verified

### YouTube API Key
- User-provided: `AIzaSyChb-NYVNHXTcsx7D7hYWL9Z-WwlAVLblQ`
- Set in chess-world-today Vercel production env vars
- NOT committed to git

### Dev Session Bypass (habang naghintay sa Vercel quota reset / for testing):
- URL: `http://localhost:4174/?dev-session=1`
- O console: `localStorage.setItem('cmx_dev_session', '1')` then reload
- Pwede nang makapasok sa `/home`, `/more`, `/profile` nang walang sign-in modal

### Next Steps (Optional)
- The system is fully functional. Chess World Today cards on HomePage will now show real YouTube videos from CheckmaîtréX Media channel.
- Can optionally migrate content tables (news, videos, etc.) to a separate Neon project owned by `checkmaitrex.app@gmail.com` for complete separation.
- Can add more social platforms (X, Instagram, etc.) to chess-world-today backend later.
