# CheckmaîtréX public entry — pre-implementation audit

Date: 2026-12-30
Repository: `XuQ-Official-Organization/CheckmaitreX-App`
Production reference: `https://checkmaitrex.vercel.app`

## 1. Git state and baseline

| Item | Finding |
|---|---|
| Workspace branch | `freebuff/5ea1f2b235cdbd91e5ee72ec` |
| Workspace HEAD | `4b23a63 Import cloud project files` (contains only 3 attached JPG images) |
| Real code baseline | `origin/main` at `2dab00b` (225 tracked files) |
| Relationship | The workspace branch and `origin/main` have no merge base. |
| Remote branches | `origin/main`, `origin/feat/learn-watch-more-overhaul` (`e5048f8`), `origin/feat/streak-flame-3d-lab` (`7ec818a`) |
| Working tree action | `origin/main` was materialized into the working tree with `git archive origin/main \| tar -x`. Nothing was staged, committed, pushed, or merged. |

The attached screenshots (`Screenshot_20261229-143520.jpg`, `Screenshot_20261229-143524.jpg`, `1798457367190.jpg`) show the live application: dark/gold Home with sidebar, daily cards, and a mobile Play vs Computer screen. They are reference images only and are not used as interactive assets.

## 2. Actual current implementation

- **Routes** (`frontend/app/routing/AppRoutes.tsx`): one layout route `<Route path="/" element={<AppLayout />}>` with `index` → `HomePage`, plus `play/*`, `puzzles/*`, `learn`, `watch`, `more`, `settings`, `legal`/`terms`/`privacy` etc., `profile/*`, `notifications`, `streak`, `search`, `maitronx`, `invite/:inviteCode`, and a `corporate` redirect.
- **Public entry:** There is **no** landing page, **no** cinematic intro, and **no** `/home` route. `/` renders `HomePage` directly.
- **Authentication:** There is **no** auth provider, session state, login/register route, OAuth integration or user backend. Backend directories contain only `.gitkeep`. `HomePage` reads optional `cx-profile-preview` preview data from `localStorage` for display only. There is no real authenticated state to consume.
- **Design system** (`frontend/shared/styles/global.css`): dark surfaces (`--cx-bg: #0b0b0d`, `--cx-sidebar: #101013`), gold accent (`#d9b45b`, light `#f0d48a`), text `#f3f1eb`, Inter font stack. The live screenshots use a darker `#101214` base with `#A67C1E` / `#B38724` gold, which matches the requested public-entry palette.
- **Brand assets:** One logo, `frontend/shared/assets/logos/CheckmaitreX-App-Logo.png` (2048×2048, 251 KB), a gold geometric X/king emblem. No other image, video, or font assets exist. There are no chevron/audio/video assets to reuse.
- **Dependencies:** `react@19`, `react-dom@19`, `react-router-dom@7`, `lucide-react`, `chess.js`, `three@0.180` (used only by the loader animation in `frontend/app/main.tsx`), Tailwind 4 + Vite 6. No animation library (no Framer Motion, no GSAP).
- **Loader** (`index.html` + `frontend/app/main.tsx`): full-screen `#app-loader` with a Three.js gold king and a skeleton placeholder. It stays visible for 1–10 seconds, growing on each revisit through `localStorage` (`checkmaitrex-loading-attempt`).
- **Build entry defect:** `index.html` ends with `<script type="module" crossorigin src="/assets/index-DqHT4hpk.js"></script>` and `<link rel="stylesheet" href="/assets/index-Dkhx5h5j.css">`. These point to a **stale prebuilt bundle** committed under `assets/`, not to `frontend/app/main.tsx`. `vite build` therefore transforms only 5 modules and re-emits the old bundle (4.67 MB) instead of the current source. Commit `c47ee16` claims to have fixed this, but the current `origin/main` `index.html` still contains the old tags. This must be corrected or no source change would reach a build.
- **Tests / scripts:** `scripts/validate-chess-corner.mjs`, `scripts/audit-daily-quotes.mjs`, `scripts/test-chess-corner-selector.mjs` run as part of `npm run build`. No unit-test framework is installed. Node is v24.22.1, which can import `.ts` files directly (type stripping), so new tests can use the built-in `node:test` runner without new dependencies.

## 3. Reusable components and assets

| Item | Reuse decision |
|---|---|
| `CheckmaitreX-App-Logo.png` | Reused in public nav, intro crest, auth and footer. |
| `public-entry` visual primitives (new) | Custom SVG chess pieces, board, canvas particles, motion engine. Built from scratch with no new dependencies. |
| Existing pages/layout/sidebar | Preserved untouched, except route-path updates from `/` to `/home` for the Home links and three back-navigation calls. |
| `global.css` | Not modified; all public styles are namespaced under `.cxp-` and bundled separately. |
| Three.js | Not added to public entry; the loader keeps its existing usage. |

## 4. Conflicts and risks

1. **Root route conflict:** `/` is currently the authenticated Home. The new flow needs `/` for the public intro/landing and `/home` for Home. Existing internal links to `/` exist in `Sidebar.tsx`, `LearnPage.tsx:121`, `MaitronXPage.tsx:348`, and `PlayPage.tsx:146`; these must point to `/home`.
2. **No auth state exists:** A fabricated frontend boolean must not be used as authentication. The implementation will add an explicit `AuthBoundaryContext` whose default is `unauthenticated` (source `none`), so the documented future provider can flip the entry to a direct `/home` redirect with no public flash. The missing backend/session dependency is documented, not simulated.
3. **Stale build entry:** see section 2. Fixing `index.html` to load `/frontend/app/main.tsx` is required for any source change to build. This will bundle the real source for the first time in this snapshot and may reveal source issues hidden by the stale bundle.
4. **Artificial loader delay:** up to 10 seconds before the app appears would delay the intro. The loading attempt counter will be replaced by a short fixed loader duration (still shown, still dismissible by the existing safety net).
5. **Bundle size:** the app has 85 TSX files and ~27k lines of existing CSS. Public entry code and CSS are large; the real source bundle must be measured after the build entry fix.
6. **Direct route loading:** Vercel rewrites all routes to `/`; React Router handles deep links. New public routes are siblings of the pathless `AppLayout` route so `/play`, `/puzzles`, etc. keep working directly.
7. **Light theme:** `index.html` has an existing theme preference script for the app. Public entry styles use fixed dark tokens scoped under `.cxp-public`/`.cxp-landing`/`.cxp-intro` so existing theme state cannot produce a light public experience.

## 5. Proposed architecture

```
frontend/public-entry/
  lifecycle/
    entryResolution.ts        pure auth + intro view resolution
    authBoundary.ts           AuthBoundaryContext (default unauthenticated, documented backend gap)
    PublicEntrySession.tsx    in-memory intro completion state (React context only)
  motion/
    motionTypes.ts            motion spec contract
    motionDsl.ts              spec factory + reduced-motion defaults
    MotionScope.tsx           Web Animations API director (enter/action/exit/viewport/loop/hover/focus)
    introMotion.ts            intro animation catalog (>= 200 specs)
    landingMotion.ts          landing animation catalog (>= 300 specs)
    catalog.ts                lookup index
  visuals/
    ChessPiece.tsx            custom SVG piece set
    ChessBoard.tsx            reusable board renderer
    AmbientCanvas.tsx         lightweight ember/particle canvas
  intro/
    CinematicIntro.tsx        scene state machine, interaction gating, HUD
    introSequence.ts          scene metadata + pure advance logic
    intro.css
    scenes/Scene01..Scene09   one component per scene
  landing/
    LandingPage.tsx
    landing.css
    sections/Hero, Platform, Play, Learn, Watch, Identity, Community, MaitronX, FinalCta, Footer
  auth/PublicAuthPage.tsx     honest frontend preview for /sign-in and /register
  PublicEntryPage.tsx         resolveEntryView() switch
  public-entry.css            shared tokens, buttons, glass, reduced-motion
```

Motion technology: native Web Animations API for choreographed entrances/actions/exits/loops/hover states (transform/opacity/filter/clip-path, all cancelable and reduced-motion aware), CSS for layout/visual design and focus outlines, one small canvas for ambient particles. No new dependency is added.

## 6. Files planned for modification

| File | Change |
|---|---|
| `frontend/app/App.tsx` | Wrap routes in the in-memory `PublicEntrySessionProvider`. |
| `frontend/app/routing/AppRoutes.tsx` | Add public `/`, `/sign-in`, `/register` routes; make `AppLayout` pathless; move Home to `/home`; keep every existing app route. |
| `frontend/shared/components/navigation/Sidebar.tsx` | Home links `/` → `/home`. |
| `frontend/learn/frontend/pages/LearnPage.tsx` | Back navigation `/` → `/home`. |
| `frontend/shared/features/assistant/frontend/pages/MaitronXPage.tsx` | Back navigation `/` → `/home`. |
| `frontend/play/frontend/pages/PlayPage.tsx` | Back navigation `/` → `/home`. |
| `index.html` | Load `/frontend/app/main.tsx` as the Vite module entry instead of the stale prebuilt bundle; favicon via `/favicon.png`. |
| `frontend/app/main.tsx` | Fixed short loader duration instead of the growing 1–10 s delay. |
| `package.json` | Add non-build test/registry scripts (`test:public-entry`, `build:animation-registry`). No dependency changes. |

New files are listed in section 5 plus `docs/landing/*`, `scripts/build-animation-registry.mjs`, `scripts/test-public-entry.mjs`.

## 7. Existing tests baseline

`npm install` completed. `npm run build` passed at baseline (`validate:chess-corner`, `audit:daily-quotes`, selector tests, `tsc -b`, `vite build`), but the build was of the stale prebuilt bundle described above. The existing content and selector scripts are preserved and must keep passing.
