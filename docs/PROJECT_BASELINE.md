# PROJECT_BASELINE.md

## Current Production URL
- **URL:** https://checkmaitrex.vercel.app

## Verified Production Branch
- **Branch:** `main`

## Exact Production Commit SHA
- **SHA:** `2dab00b404bd1816fc804b38529ca1840ba7ca70`

## Deployment Reference
- **Vercel Project:** checkmaitrex (prj_46JNVSXkdF7fjS0MrypSpP38ixuu)
- **Framework:** Vite
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Root Directory:** `/`

## Verification Timestamp
- **Date:** 2026-12-29
- **Verified:** Commit `2dab00b404bd1816fc804b38529ca1840ba7ca70` exists in GitHub at `https://github.com/XuQ-Official-Organization/CheckmaitreX-App.git`
- **Source Retrievable:** Yes, the complete source tree can be retrieved from the verified commit

## Production Source Identification
- **Repository:** `/data/workspace/checkmaitrex/`
- **Remote:** `https://github.com/XuQ-Official-Organization/CheckmaitreX-App.git`
- **Branch:** `main`
- **Commit:** `2dab00b404bd1816fc804b38529ca1840ba7ca70`

## Build and Deployment Requirements
- **Framework:** Vite + React 19 + Tailwind CSS 4
- **Build Command:** `npm install && npm run build`
- **Output Directory:** `dist/`
- **Root:** `/` (base: '/')
- **Rewrites:** 
  - `/assets/:path*` -> `/assets/:path*`
  - `/.` -> `/`
- **Git Deployment:** Disabled (`deploymentEnabled: false`)
- **Dependencies:** 
  - `chess.js ^1.4.0`
  - `lucide-react ^0.468.0`
  - `react ^19.0.0`
  - `react-dom ^19.0.0`
  - `react-router-dom ^7.1.1`
  - `three ^0.180.0`
- **DevDependencies:** 
  - `@tailwindcss/vite ^4.1.0`
  - `@types/react ^19.0.0`
  - `@types/react-dom ^19.0.0`
  - `@types/three ^0.180.0`
  - `vite ^6.0.5`
  - `typescript ~5.7.2`
- **TypeScript Build:** `tsc -b`
- **Vite Config:** `base: '/'`, `outDir: 'dist'`, `sourcemap: false`
- **Required Scripts:** 
  - `audit:daily-quotes.mjs`
  - `test:chess-corner-selector.mjs`
  - `validate-chess-corner.mjs`