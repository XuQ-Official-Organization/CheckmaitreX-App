# RELEASE_HISTORY.md

## Verified Production Releases

### Release: Vercel Production Deployment
- **Commit:** `2dab00b404bd1816fc804b38529ca1840ba7ca70`
- **Branch:** `main`
- **Date:** 2026-12-28
- **Author:** elianssotero
- **Message:** "Remove GitHub Pages workflow and dev-changes branch (Vercel-only deployment)"
- **Changes:**
  - Removed `.github/workflows/deploy-pages.yml` (38 lines deleted)
  - Finalized Vercel-only deployment strategy
  - Git deployment disabled (`deploymentEnabled: false` in vercel.json)
- **Production URL:** https://checkmaitrex.vercel.app
- **Status:** Current production deployment (verified commit `2dab00b4`).
- **Verification:** Commit exists in GitHub repository `https://github.com/XuQ-Official-Organization/CheckmaitreX-App.git` on branch `main`.

### Preview Deployments
- **Branch:** `feat/next-generation-chess-frontend` (e4d9787c)
- **Message:** "chore: trigger fresh vercel preview deployment"
- **Status:** Preview deployment triggered on feature branch.
- **Note:** Preview deployments are separate from production; do not merge PRs automatically.

### Discontinued Releases
- **GitHub Pages Deployment** (formerly):
  - Workflow: `.github/workflows/deploy-pages.yml`
  - Removed in commit `2dab00b4` ("Remove GitHub Pages workflow and dev-changes branch (Vercel-only deployment)")
  - Status: Discontinued, workflow file deleted.
  - Previous commits adding GitHub Pages workflow: `389f62cf` ("Add GitHub Pages deployment workflow"), `c519ce39` ("Deploy approved Vercel build to GitHub Pages").

### Important Deployment Findings
- **Vercel Project Configuration:**
  - Project ID: `prj_46JNVSXkdF7fjS0MrypSpP38ixuu`
  - Organization: `team_jnNPHCnbvExmswkNIZym5WMx`
  - Framework: Vite
  - Build command: `npm run build`
  - Output directory: `dist`
  - Node version: `26.x`
  - Git deployment: Disabled
  - Rewrites configured for SPA routing and asset serving.

- **Build Process:**
  - `npm install --no-audit --no-fund`
  - `npm run build` which runs: `validate:chess-corner && audit:daily-quotes && test:chess-corner && tsc -b && vite build`
  - Output: `dist/` directory with static assets.
  - `vercel.json` rewrites: `/assets/:path*` -> `/assets/:path*`, `/.` -> `/`

- **Branch Deployment Strategy:**
  - Production on `main` branch only.
  - Feature branches trigger preview deployments (not production).
  - No merges to production without explicit approval (per IMPLEMENTATION-COVERAGE.md s.5, 6).
  - `feat/home-dynamic-welcome` branch has CI workflow (`ci.yml`) that validates on PR/push.

- **Historical Branches:**
  - `feat/learn-watch-more-overhaul` with commit `1c49df02` - HISTORICAL only, not current production.
  - Previous feature branches and their commits are part of git history but not deployed to production.
  - All old branches preserved in git history for reference; none affect current production.