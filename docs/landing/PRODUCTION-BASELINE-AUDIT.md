# Production Baseline Audit — CheckmaîtréX App Public Entry

Date of audit: 2026-12-30. No deploy or release was performed.

## 1. Production site (reference only)

- URL: https://checkmaitrex.vercel.app
- Result: HTTP 200, 11,477 bytes HTML.
- HTML title: `CheckmaîtréX | Official Web App Platform` (older than required `CheckmaîtréX App`).
- Meta description: `The official CheckmaîtréX App chess platform.`.
- Main script: `/assets/index-Dio8ZuyH.js` (325,216 bytes).
- Main stylesheet: `/assets/index-DKhBkpjw.css` (41,712 bytes).
- No login/auth UI in the HTML. The production bundle is smaller than the local app build because it does not include the new public entry.

## 2. Local build baseline before this work (per prior report)

- Single JavaScript bundle: 4,869 kB (gzip 634.84 kB).
- CSS bundle: 553.41 kB (gzip 84.38 kB).
- No route-level code splitting. `three` was imported at startup.

## 3. Git baseline

- Current branch: `freebuff/5ea1f2b235cdbd91e5ee72ec`.
- HEAD: `4b23a63`.
- Comparison base: `origin/main` (`2dab00b`).
- Merge base: none (fresh branch).
- Tracked files modified versus `origin/main` (10): `index.html`, `frontend/app/App.tsx`, `frontend/app/main.tsx`, `frontend/app/routing/AppRoutes.tsx`, `frontend/learn/frontend/pages/LearnPage.tsx`, `frontend/play/frontend/pages/PlayPage.tsx`, `frontend/shared/components/navigation/Sidebar.tsx`, `frontend/shared/features/assistant/frontend/pages/MaitronXPage.tsx`, `package.json`, `vite.config.ts`.
- New paths: `frontend/public-entry/` (53 files), `scripts/audit-chess-presentation.mjs`, `scripts/build-animation-registry.mjs`, `scripts/test-public-entry.mjs`, `public/favicon.png`, and the docs under `docs/landing/` including evidence.
- No commits, stages, merges, pushes, or deploys were made.
- Three root-level JPEG files pre-existed and are not part of this change.

## 4. Integration note

All work remains in the worktree. To integrate later, apply the worktree diff onto a fresh branch from `origin/main`, preserving origin/main history. Do not merge the detached branch history.
