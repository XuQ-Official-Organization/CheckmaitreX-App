# Progress — CheckmaîtréX App

## Status: RECONCILED — remaining work in progress

Last commit: `86330f6 feat: add Lichess board themes to settings, real puzzle fetching from Lichess API, fix Tactics typo`
Branch: `main`. Working tree clean (verified `git status --short` → empty). `npx tsc -b` → exit 0 (verified).

## Verified state (evidence-based)

- `git log` HEAD = `86330f6`; includes: Lichess board themes in Settings (`frontend/shared/data/lichessThemes.ts`, `frontend/more/frontend/pages/SettingsPage.tsx`), real Lichess puzzle fetching (`frontend/puzzles/frontend/pages/PuzzleSolvePage.tsx`), "Tactics of the Day" typo fix, `chess-world-today/vercel.json` cron set to daily `0 0 * * *`.
- Backends: `auth-api/index.ts` (1145 lines, account-only, 14 routes), `chess-world-today/index.ts` (1119 lines, Hono; news/media-posts, news/refresh, YouTube OAuth authorize/callback/upload).
- Frontend: `frontend/home/frontend/pages/HomePage.tsx` (1653 lines) — Daily Chess Discovery renders 12-card cycle from `DAILY_DISCOVERY_ITEMS` with per-type content; Ratings section (Bullet/Blitz/Rapid/Classical/Daily, default 400); news fetched from `/api/v1/news/media-posts`.

## Remaining work (acceptance criteria not yet met)

1. **Daily Chess Discovery: 1000 entries per category** with loop-back rotation — currently 12 cards. → Agent B (owns `scripts/discovery/`, `frontend/shared/data/discovery/`, `frontend/home/**`).
2. **Ratings: 1000 entries per category** (Bullet/Blitz/Rapid/Classical/Daily, default 400) with loop-back — → Agent B.
3. **Real-time play backend**: games/rooms per time control, CMX ID `CMX-XXXXXX`, move validation, clocks, resign/draw — only planned endpoints exist. → Agent A (owns `chess-world-today/**`).
4. **Puzzle Page polish**: backend-backed real free Lichess puzzles, themes applied — → Agent C (owns `frontend/puzzles/**`, `frontend/shared/components/chess/**`).

## Blockers (user-only actions)

- Vercel free-tier deployment quota exhausted (100/day): `chess-world-today` cannot deploy; old auth-api prod returns 500. Redeploy when quota resets.
- YouTube auto-upload needs user OAuth consent + env vars `YOUTUBE_CLIENT_ID`/`YOUTUBE_CLIENT_SECRET`/`YOUTUBE_REFRESH_TOKEN`.

## Accounts

- `mycmx.id@gmail.com` — auth-api owner (account-only).
- `checkmaitrex.app@gmail.com` — chess-world-today owner (content/media/games/puzzles).
- Neon: auth `blue-thunder-12081740` (branch `br-square-breeze-bm4fe4hd`); content `billowing-river-96128620` (branch `br-late-tree-bs4jrq0w`).

## Dev session bypass

`?dev-session=1` or `localStorage.setItem('cmx_dev_session','1')` for testing while auth-api is quota-blocked.