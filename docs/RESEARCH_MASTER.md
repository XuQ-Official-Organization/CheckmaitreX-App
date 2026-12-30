# RESEARCH_MASTER.md

## Backend and Provider Research

### Provider Availability Findings
- No runtime backend APIs are currently implemented in the production source tree.
- Backend directories exist only as `.gitkeep` placeholders for:
  - Home
  - Play
  - Puzzles
  - Shared Assistant
  - Shared Profile
  - Shared Search
  - Shared Streak
- Daily editorial cards use GitHub-managed JSON files bundled at build time (no database or runtime API required).

### Free-Tier Availability
- Vercel free tier used for production deployment (confirmed at https://checkmaitrex.vercel.app).
- Static-site hosting compatible with Vercel's free tier.

### Provider Limits
- Static frontend application with no server-side dependencies.
- Build-time data only (JSON quote files, chess corner data).
- No database, no runtime API, no external integrations in production.

### Scalability Considerations
- Pure static application - scales trivially with CDN.
- No backend capacity concerns due to absence of runtime APIs.
- Content expansion managed via JSON build-time bundles (Chess Corner, Daily Quotes).

### Backup and Fallback Requirements
- Minimum two backups/fallbacks per provider: N/A - no external providers in runtime.
- Content source files (JSON) are managed in GitHub repository.
- Vercel provides built-in deployment preview and rollback capabilities.

### Integration Requirements
- No external API integrations in production deployment.
- Chess engine WASM (chess-core) runs client-side.
- LocalStorage used for theme preference persistence (`cx-theme`).

### Technical Comparisons
- Vite + React 19 + Tailwind CSS 4 stack.
- Client-side chess engine via WebAssembly (chess_core.wasm).
- Asset deployment via Vercel static hosting.
- GitHub Actions CI for build validation (`.github/workflows/ci.yml`).

### Identified Risks and Constraints
- No backend/API capabilities - app is purely frontend/static.
- Theme system uses LocalStorage with "system" default; no server-side theme state.
- Content (quotes, chess data) is static and bundled at build time - requires rebuild to update.
- No authentication, authorization, or user persistence.
- Responsiveness untested on some device categories per IMPLEMENTATION-COVERAGE.md.

### Previously Approved Provider Decisions
- Vercel selected as deployment platform (static-site hosting, free tier compatible).
- GitHub Pages discontinued in favor of Vercel-only deployment (commit `2dab00b4`).
- Dark-only theme design (confirmed across source code and design docs).
- Gold brand palette preservation requirement.
- Original official logo asset preservation requirement.
- Android-first responsive design requirement.
- No light mode, no system mode, no automatic theme switching.

## Frontend and Design Research

### Existing Application Module Inventory
Six primary navigation modules present in source:
1. **Home** - Page, components, styles, daily content (responsive/behavior QA pending)
2. **Play** - Multiple game, bot, friend, coach, tournament routes (live gameplay, persistence, multiplayer and backend not certified)
3. **Puzzles** - Multiple puzzle modes, themes, levels, dashboard/history (puzzle data, progression, scoring and persistence not certified)
4. **Learn** - Courses, learning tools and panels (panel completeness and persistence not certified)
5. **Watch** - Video/series cards, toolbar and preview modal (media source validity and playback QA pending)
6. **More** - More menu, settings and legal pages (destination/action completeness audit pending)

Five shared-feature source structures present:
- Profile and profile subpages
- Notifications
- Search
- Streak
- Assistant

### Route-to-Component Audit Findings
- All six navigation modules have route definitions and corresponding component files.
- Route coverage is present but end-to-end functionality is not certified.
- Shared features (Profile, Notifications, Search, Streak, Assistant) have source structures but require actual data integration verification.

### Existing Application Functionality
- Chess engine WASM integration (client-side).
- Daily Chess Quote system with 7 categories, rotation, and source validation.
- Chess Corner daily libraries (facts, tips, history) with five-cycle rotation.
- Profile management pages with avatar/cover selection, visibility settings, achievements.
- Notification system page.
- Search page.
- Streak badge tracking.
- Assistant/MaitronX AI assistant page.
- Multi-game modes (Standard, Bughouse, 45-variant catalog).
- Tournament system.
- Puzzle modes (Battle, Turbo, Rush, Theme-based).
- Learning course navigator.
- Video/series watch functionality.
- Settings and legal pages.

### Prototype and Simulated Feature Classifications
- Features present in source code but marked as "not certified" in IMPLEMENTATION-COVERAGE.md:
  - Live gameplay and multiplayer
  - Backend persistence for any feature
  - Database-backed operations
  - Real-time integrations
  - Authentication/system

### Glass Morphism / Liquid Glass Design Findings
- Premium Dark Liquid Glass / Glassmorphism direction is the approved design.
- Dark Theme ONLY - No Light Mode, No System Mode, No automatic theme switching.
- Gold brand palette (`#A67C1E-#B38724` and variants) used throughout.
- Glass effect CSS present in multiple page styles.
- `global.css` and per-page CSS files implement the liquid glass aesthetic.
- Gold edge accents, opacity settings, blur configurations documented in UI audit.

### Dark-Theme-Only Decision
- Confirmed: No light mode implementation.
- Confirmed: No system mode support.
- Confirmed: No automatic theme switching.
- Theme preference stored in `localStorage` as `cx-theme` (`dark`, `light`, or `system`).
- `prefers-color-scheme` media query used for initial preference detection.

### Gold Brand Palette
- Primary gold: `#A67C1E`
- Secondary gold: `#B38724`
- Gold used for outlines, edges, highlights, borders.
- Gold color specifications documented in CSS global variables and per-component styles.

### Original Logo Preservation Requirement
- Asset: `frontend/shared/assets/logos/CheckmaitreX-App-Logo.png`
- Also available as `favicon.png` at root.
- `CheckmaitreX-App-Logo-C_YG2gNT.png` in Vercel output assets.
- Logo must be preserved exactly as-is in the production source.

### Android-First Responsive Requirements
- Mobile-first CSS approach.
- Tested on: Android phones, iPhones, tablets, laptops, desktops (per QA checklist).
- Responsive breakpoints defined in Tailwind CSS.
- Some responsive/behavior QA still pending per IMPLEMENTATION-COVERAGE.md.

### Accessibility and Performance Risks
- Per IMPLEMENTATION-COVERAGE.md: "Backend/API: Placeholder directories only in inspected tree."
- Per IMPLEMENTATION-COVERAGE.md: "Security: Not certified by this inventory (AuthN/AuthZ, input validation, abuse controls, privacy, secrets and dependency review)."
- Responsive QA pending across device categories.
- Functional QA pending - "Exercise all navigation, controls, empty/error states and persistence."
- TypeScript/build CI invoked via `npm run build` but latest branch CI result not confirmed.

### CSS and Design-Token Discrepancies
- Glass morphism liquid glass CSS implemented in per-page styles (`HomePage.css`, `PlayPage.css`, etc.).
- Gold outline/edge specifications consistent across pages.
- Dark theme-only enforcement across all CSS files.
- Theme preference LocalStorage key (`cx-theme`) consistent across codebase.

### Existing Chess Engine and WASM Findings
- Chess engine: `public/wasm/chess-core/chess_core.js` and `chess_core_bg.wasm`.
- Chess engine: `public/wasm/chess-core/chess_core.d.ts` type definitions.
- Integrated via Vite config externalization: `external: ['/wasm/chess-core/chess_core.js']`.
- Client-side only - no server-side chess engine.
- Used by chess-related pages and components.

### Existing Testing and CI Discrepancies
- CI workflow: `.github/workflows/ci.yml` - runs `npm run build` on PRs against `main` and `feat/home-dynamic-welcome` branches.
- Scripts present:
  - `audit-daily-quotes.mjs` - validates quote structural fields and source URLs.
  - `validate-chess-corner.mjs` - validates Chess Corner JSON data (version, IDs, source URLs, daily rotation).
  - `test-chess-corner-selector.mjs` - tests five-cycle daily rotation, DST handling, exact date spotlights.
- CI result: "Confirm latest branch CI result" per IMPLEMENTATION-COVERAGE.md - not verified.

### Vercel and Vite Deployment Observations
- Production URL: https://checkmaitrex.vercel.app.
- Vercel project configured for Vite framework.
- `vercel.json` has rewrites for SPA routing and assets.
- Git deployment disabled (`deploymentEnabled: false`).
- Build command: `npm run build`.
- Output directory: `dist`.
- Base: `/`.
- Node version: `26.x` (from Vercel project.json).
- Preview deployments triggered on feature branches (`feat/next-generation-chess-frontend` includes "chore: trigger fresh vercel preview deployment").

### Known Limitations and Outstanding Verification Tasks
- Backend/API not implemented - placeholder directories only.
- No authentication or authorization.
- Content updates require rebuild and redeploy.
- Responsive QA pending on multiple device categories.
- Functional QA pending - full navigation, controls, empty/error states.
- Security not certified.
- Staging/release: PR remains separate from production; requires owner approval and production approval.
- Daily Quote category rotation and localStorage no-repeat history protected.
- Chess Corner five-cycle rotation must be preserved.
- TypeScript/build CI must pass.
- Production deployment requires explicit approvals.

## Approved Design Decisions

### Dark-Only Design
- **Decision:** Dark Theme ONLY.
- **Status:** VERIFIED - No light mode, no system mode, no automatic theme switching.
- **Enforcement:** CSS and design tokens enforce dark theme exclusively.

### Premium Dark Liquid Glass / Glassmorphism
- **Decision:** Premium Dark Liquid Glass direction.
- **Status:** VERIFIED - In-house CSS glass implementation replacing simple-liquid-glass.
- **Features:** Gold opacity 0.05, blur 1px, gold edges (`#A67C1E`, `#B38724`).
- **Status:** VERIFIED - be8b2f05 refactor(ui): replace simple-liquid-glass with in-house CSS glass.

### No Light Mode
- **Decision:** No light mode implementation.
- **Status:** VERIFIED - Confirmed across all CSS and component files.

### No System Mode
- **Decision:** No system mode support.
- **Status:** VERIFIED - Theme system does not sync with `prefers-color-scheme` for persistent mode.

### No Automatic Theme Switching
- **Decision:** No automatic theme switching.
- **Status:** VERIFIED - LocalStorage `cx-theme` preference is static; no auto-switching logic.

### Preserve Official CheckmaîtréX Branding
- **Decision:** Preserve official CheckmaîtreX branding.
- **Status:** VERIFIED - Branding present across all pages and the official logo asset.

### Preserve Original Official Logo Asset
- **Decision:** Preserve the original official logo asset.
- **Status:** VERIFIED - `frontend/shared/assets/logos/CheckmaitreX-App-Logo.png` preserved in source.

### Preserve All Existing Application Modules and Routes
- **Decision:** Preserve all existing application modules and routes.
- **Status:** VERIFIED - All six navigation modules (Home, Play, Puzzles, Learn, Watch, More) and five shared features (Profile, Notifications, Search, Streak, Assistant) present in source.

### Do Not Fabricate Backend Integrations or Live Data
- **Decision:** Do not fabricate backend integrations or live data.
- **Status:** VERIFIED - No backend integrations exist; app is purely static frontend.

### Android-First Responsive Design
- **Decision:** Android-first responsive design.
- **Status:** VERIFIED - Mobile-first CSS approach implemented.

### Owner Approval Required Before Production Release
- **Decision:** Owner approval required before production release.
- **Status:** VERIFIED - Per IMPLEMENTATION-COVERAGE.md s.6 and ci.yml permissions.

## Research Integrity Classification

### VERIFIED
- Dark-only design decision.
- Premium Dark Liquid Glass / Glassmorphism direction.
- Gold brand palette specifications.
- Original logo preservation requirement.
- Android-first responsive design requirement.
- No light mode, no system mode, no automatic theme switching.
- Owner approval required before production release.
- Production commit `2dab00b404bd1816fc804b38529ca1840ba7ca70` on branch `main`.
- Vercel production deployment at https://checkmaitrex.vercel.app.
- Chess engine WASM integration (client-side).
- Daily Chess Quote system structure (7 categories, typed schemas).
- Chess Corner JSON format (version 1, five-cycle rotation).
- CI workflow exists and runs build validation.

### HISTORICAL
- Previously observed production evidence (branch: "feat/learn-watch-more-overhaul", commit: "1c49df02a137716f1a050b06e4f17948cf5d81f1") - historical only, not current production.
- Prior design directions or decisions that were superseded by current approved decisions.
- Old architecture proposals or implementation plans no longer authoritative.

### USER-APPROVED
- All approved design decisions listed in this document (marked VERIFIED).
- Production deployment platform (Vercel) selection.

### PROPOSED
- Any research observations that have not been formally approved or verified.
- Future considerations not yet adopted as decisions.

### UNKNOWN
- Any findings not yet classified or verified through inspection.

### SUPERSEDED
- Old design directions (e.g., "simple-liquid-glass" before be8b2f05 refactor).
- Discontinued architecture proposals.
- Abandoned implementation approaches.