# CheckmaîtréX public entry — cinematic experience specification

## 1. Objectives

Deliver two sequential public experiences for unauthenticated visitors, then the existing application at `/home`:

1. Full-screen interactive cinematic intro (9 scenes, tap/click a highlighted visual only).
2. Complete dark-liquid-glass landing page with 10 sections.

No player controls, skip, next/previous, scene menu, timeline, or scroll-to-advance in the intro. The landing page is a normal scrolling page. Completion is held in memory only; a reload restarts the intro.

## 2. Lifecycle and routing

| Condition | Result |
|---|---|
| Auth boundary = `authenticated` | Immediate `<Navigate to="/home" replace />`; no intro or landing render. |
| Unauthenticated, intro not complete | `CinematicIntro` at `/`. |
| Unauthenticated, intro complete in this app session | `LandingPage` at `/`. |
| Full browser reload / new visit | React state is recreated → intro plays again. |
| Client navigation Landing → `/sign-in` → `/` | Intro does not replay (state lives in `PublicEntrySessionProvider`). |
| Direct `/home`, `/play`, `/puzzles`, `/learn`, `/watch`, `/more`, `/profile/*`, etc. | Existing app renders inside `AppLayout` as before. |

Auth boundary: `AuthBoundaryContext` defaults to `{ status: 'unauthenticated', source: 'none' }` because this repository has no auth backend or session provider. A future real provider supplies `{ status: 'authenticated', source: 'backend-session' }`. No boolean is stored in browser storage and no fake sign-in exists. `/sign-in` and `/register` are clearly labelled frontend preview screens with a link to enter the app preview at `/home`.

Public CTA targets: Register → `/register`, Sign In → `/sign-in`.

## 3. Cinematic intro

### 3.1 Interaction model

- Each scene presents one large, glowing interactive target (button, min 84×84 px, pointer cursor, pulsing ring, labelled hint such as “Tap the knight to make its move”).
- Activating it (`click`, `Enter`, or `Space`) plays that scene's action choreography (~0.9 s), then the exit choreography (~0.6 s), then the next scene mounts.
- Double-trigger protection: the handler ignores input unless phase is `idle` and a 350 ms post-mount gate elapsed.
- HUD: brand mark + scene counter (`01 / 09`), 9 progress ticks (non-interactive), current act title as plain text, interaction hint (`aria-live`). No transport or navigation controls.
- Keyboard: target is a native button, receives focus on scene change (`preventScroll`), visible gold focus ring.
- Reduced motion: `prefers-reduced-motion: reduce` swaps every catalog animation for a short opacity fade, skips loops/hover/focus motion, and shortens action/exit timers. The full 9-step flow remains.

### 3.2 Scene storyboard

| Scene | Title / narrative | Visual composition | Interactive target and action | Preview notes |
|---|---|---|---|---|
| 01 The Opening | “A universe of sixty-four squares.” | Dark hall, spotlight cone, tilted glass chessboard rising from shadow, royal crest, serif title, gold dust, vignette, top vignette. | Golden royal crest: crest burst, board tiles ripple, light beams sweep, title brightens, welcome line appears. | — |
| 02 The Chess World | “Every piece carries a story.” | Deep 3D-tilted board with gold and obsidian pieces, moving spotlight, notation chips, drifting particles. | Knight on g1: arcs to f3 along a curved path, path trace draws, board camera shifts, notation `Nf3` stamps in. | — |
| 03 Play | “Play your way.” | Glass arena board, two clock arcs, bot sigil, rating bars, tournament trophy ring, mode chips. | Highlighted pawn: steps e2→e4, move highlight trail, clocks and rating bars fill, trophy ring ignites. | Marked “Product preview — live games, multiplayer and rankings are not connected.” |
| 04 Learn | “Master the game, one idea at a time.” | Lesson path of lit nodes, open book/board split, opening line strip, puzzle card, dictionary tiles. | Glowing lesson node: path nodes ignite in sequence, board plays a miniature opening, progress ring fills, pages fan. | — |
| 05 Watch | “Chess is better in motion.” | Broadcast lens, three stacked glass frames, equalizer bars, event ticker, light rings. | Broadcast lens: concentric rings expand, frames fan out, equalizer rises, caption bar draws. | Marked “Concept previews — no live video feed.” |
| 06 Player Identity | “Your chess story, written in moves.” | Crest medallion, rating dials, achievement medals, game-history timeline, tier ribbon. | Player crest: dials sweep and fill, medals light up, timeline rows slide in, ribbon unfurls. | Marked “Preview profile — sample data.” |
| 07 Community | “No good game is played alone.” | Constellation of player and club nodes around a club sigil, orbit rings, discussion bubbles. | Club sigil: links draw outward, player nodes pulse awake, club shields align, orbit rotates. | Marked “Community concept — social services not connected.” |
| 08 The Ecosystem | “One board. Every dimension.” | Central board core with six orbiting module sigils (Play, Learn, Watch, Identity, Community, MaîtronX), connecting beams. | Board core: modules lock into orbit, beams connect, hub compresses and expands, gold shockwave. | — |
| 09 Final Reveal | “CheckmaîtréX — Calculate. Conquer. Checkmate.” | Monumental wordmark, emblem halo, emblem burst, curtain light bloom, final line. | Brand emblem: letters ignite, halo expands, gold bloom opens, then landing mounts. | Landing reveals directly after exit. |

The intro sequence is defined in `frontend/public-entry/intro/introSequence.ts` (9 ids: `opening`, `world`, `play`, `learn`, `watch`, `identity`, `community`, `ecosystem`, `finale`). Pure `advanceIntroScene(index)` returns `{ nextIndex, completed }` and is unit-tested.

### 3.3 Visual language

- Base `#101214`, depth gradients to `#05070a`, gold gradient `#A67C1E → #B38724 → #F0D48A`, text `#F3F1EB`.
- Serif display stack for act titles; uppercase micro-labels with wide tracking; thin gold hairlines; soft vignettes; SVG noise overlay at low opacity; glass panels with gold edge and backdrop blur.
- Ambient canvas: max 36 slow gold embers + 3 hazes, DPR capped at 1.5, paused when hidden, disabled in reduced motion.

## 4. Landing page

| Section | Purpose | Key animated content | Preview labelling |
|---|---|---|---|
| Nav | Persistent glass bar, brand, section links, Sign In / Register, mobile menu | Staggered link fade, underline sweep, logo ring, mobile sheet slide, CTA sheen | — |
| Hero | Brand positioning and CTAs | Board tilt/rise, piece float/drop, canvas particles, word reveals, beams, halo, CTA sheen, scroll cue | Frontend preview note near CTAs |
| Platform | “One board. Every dimension.” ecosystem intro | Hub, orbit nodes, beam draw, narrative panels, metric chips | — |
| Play | Playing experience | Interactive demo board (tap move button / board), bot cards, rating ladder, tournament cards, clocks | “Visual preview” notes |
| Learn | Learning ecosystem | Lesson path, opening mini-board, puzzle reveal button, dictionary tiles, progress ring | — |
| Watch | Chess media discovery | Original gradient/SVG media cards, equalizer, ticker, hover preview lift, broadcast rings | “Concept previews” |
| Player Identity | Profile, ratings, achievements, history | Crest, rating bars, achievement medals, history rows, progress ring, tier chip | “Sample data” |
| Community | Clubs, discussions, shared identity | Constellation network, club shields, discussion cards, node pulses | “Not connected” |
| MaîtronX | Bespoke chess assistant concept | Custom MaîtronX sigil, analysis lines, sample prompt bubbles, board callouts — no generic sparkle/robot imagery | “Concept preview — AI service not connected” |
| Final CTA | Close with Register / Sign In | Monumental wordmark, emblem halo, board pieces, CTA sheen, gold bloom | Frontend preview note |
| Footer | Sitemap, legal, brand, back-to-top | Link stagger, divider draw, emblem fade, tagline underline | — |

All landing section entrances are `viewport`-triggered once via `IntersectionObserver` (first viewport fires immediately to avoid a flash). Loops pause when the section leaves the viewport. Below 860 px the layout collapses to a single column; hero and boards scale with `clamp()`; every interactive control has a ≥ 44 px touch target.

## 5. Motion system

- Native Web Animations API with a typed catalog (`introMotion.ts`, `landingMotion.ts`) and one director component per scene/section (`MotionScope`).
- Every catalog entry has a unique ID (`INTRO-###` / `LANDING-###`), unique keyframe choreography, category, trigger, target (`data-motion` in TSX), behavior, reduced-motion behavior, and implementation reference.
- Triggers: `enter`, `action`, `exit` (intro), `viewport`, `loop` (both), `hover`, `focus` (decorative, mouse/keyboard only; never the only route to information).
- One-shot animations are cancelled on finish (when ending at resting styles) or fill-forward when the action state is meant to persist until the scene exits. Loops are cancelled on unmount and paused off-screen.
- All animations are transform/opacity/filter/clip-path based; no layout-thrashing properties are animated.
- Reduced motion is handled in three places: catalog fallback keyframes, director skips, and a CSS media query for the loader/scroll behavior.

## 6. Accessibility

Semantic landmarks (`header`, `nav`, `main`, `section` with `aria-labelledby`, `footer`), one `h1` per experience, visible `:focus-visible` rings, native `button`/`a` controls, descriptive `aria-label`s, decorative visuals `aria-hidden`, live scene announcement (`aria-live="polite"`), no hover-only content, text contrast ≥ 4.5:1 on dark surfaces, reduced-motion path, skip link on the landing page to `#main-content`.

## 7. Performance strategy

- No new dependencies; reuse React, lucide-react, existing logo.
- WAAPI transform/opacity animations; loops limited to a few elements per section; IO-gated starts and pauses; canvas particle counts capped; DPR capped; timers cleaned up; no scroll listeners for animation; static CSS gradients/SVG instead of large images.
- Loader delay shortened to 0.9 s. Measure build output, route bundles, and browser paint/timings after implementation.

## 8. Out of scope (documented backend dependencies)

Real authentication/session, OAuth providers, profile/account persistence, live games, multiplayer, tournaments/ranking feeds, video hosting, AI assistant service, MCP execution, backend APIs/databases. These remain frontend previews and are labelled as such.
