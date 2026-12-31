import type { MotionSeed } from './motionTypes.ts'
import { EASE_CINEMA, EASE_OUT, EASE_SOFT } from './motionTypes.ts'
import {
  breathe,
  drift,
  drop,
  fade,
  floatLoop,
  focusGlow,
  glideX,
  gleam,
  glowLoop,
  grow,
  lift,
  opt,
  pop,
  rise,
  seedFactory,
  slideX,
  spin,
  spinLoop,
  stretchX,
  stretchY,
  sweepX,
  tilt,
  wobble,
} from './patterns.ts'

/* ------------------------------------------------------------------ */
/* NAVIGATION                                                          */
/* ------------------------------------------------------------------ */

const nav = seedFactory('landing-nav', 'Navigation')

const navSeeds: MotionSeed[] = [
  nav('nav-shell', 'viewport', 'Navigation transition', 'Nav shell descend', 'The glass navigation bar drops in from above the viewport', drop(22, 6), opt(820, 120, EASE_CINEMA)),
  nav('nav-brand', 'viewport', 'Logo & branding', 'Brand glide-in', 'The brand lock-up glides in from the left with a slight tilt', slideX(-22, 2, -1.5), opt(760, 200, EASE_CINEMA)),
  nav('nav-mark', 'viewport', 'Logo & branding', 'Mark spin-in', 'The circular brand mark turns into place', pop(0.4, -40, 3), opt(840, 260, EASE_CINEMA)),
  nav('nav-link', 'viewport', 'Navigation transition', 'Nav links rise', 'The section links rise in one after another', rise(12), opt(640, 300, EASE_OUT, 50)),
  nav('nav-signin', 'viewport', 'Navigation transition', 'Sign-in link rise', 'The sign-in link rises in after the section links', rise(10), opt(620, 380, EASE_OUT)),
  nav('nav-cta', 'viewport', 'Micro-interaction', 'Register button pop', 'The register button pops in at the end of the bar', pop(0.8, 0, 4), opt(720, 420, EASE_CINEMA)),
  nav('nav-toggle', 'viewport', 'Navigation transition', 'Menu toggle pop', 'The mobile menu toggle scales in on small screens', pop(0.6, 20), opt(660, 420, EASE_CINEMA)),
  nav('nav-mark', 'loop', 'Logo & branding', 'Mark glow breathe', 'The glow behind the brand mark pulses gently', glowLoop(0.82, 1), opt(3700, 0, EASE_SOFT)),
  nav('nav-brand', 'hover', 'Hover', 'Brand lift', 'Hovering the brand lifts it a fraction', lift(2, 1.02), opt(320, 0, EASE_OUT)),
  nav('nav-signin', 'hover', 'Hover', 'Sign-in lift', 'Hovering the sign-in link lifts it slightly', lift(2, 1.03), opt(300, 0, EASE_OUT)),
  nav('nav-cta', 'hover', 'Hover', 'Register button hover lift', 'Hovering the register button lifts and enlarges it', lift(2, 1.045), opt(320, 0, EASE_OUT)),
  nav('nav-toggle', 'hover', 'Hover', 'Menu toggle tilt', 'Hovering the menu toggle tilts it playfully', tilt(8, 0, 1.06), opt(300, 0, EASE_OUT)),
  nav('nav-link', 'hover', 'Hover', 'Nav link lift', 'Hovering a section link lifts it quickly', lift(2, 1.02), opt(260, 0, EASE_OUT)),
  nav('nav-brand', 'focus', 'Focus', 'Brand focus glow', 'Keyboard focus adds a soft gold glow to the brand', focusGlow(1.02, 8, 0.35), opt(320, 0, EASE_OUT)),
  nav('nav-signin', 'focus', 'Focus', 'Sign-in focus glow', 'Keyboard focus lights the sign-in link', focusGlow(1.03, 10, 0.4), opt(300, 0, EASE_OUT)),
  nav('nav-cta', 'focus', 'Focus', 'Register focus glow', 'Keyboard focus brightens the register button', focusGlow(1.045, 14, 0.5), opt(320, 0, EASE_OUT)),
  nav('nav-toggle', 'focus', 'Focus', 'Menu toggle focus glow', 'Keyboard focus lights the menu toggle', focusGlow(1.06, 8, 0.35), opt(280, 0, EASE_OUT)),
  nav('nav-link', 'focus', 'Focus', 'Nav link focus glow', 'Keyboard focus adds a short gold glow to the link', focusGlow(1.02, 6, 0.3), opt(260, 0, EASE_OUT)),
]

/* ------------------------------------------------------------------ */
/* MOBILE NAVIGATION SHEET                                             */
/* ------------------------------------------------------------------ */

const sheet = seedFactory('landing-nav-sheet', 'Navigation · Mobile sheet')

const sheetSeeds: MotionSeed[] = [
  sheet('sheet-link', 'viewport', 'Navigation transition', 'Sheet links slide', 'Mobile menu links slide in from the left one after another', slideX(-20, 3, 0), opt(520, 80, EASE_OUT, 45)),
  sheet('sheet-action', 'viewport', 'Navigation transition', 'Sheet actions pop', 'The mobile sign-in and register buttons pop in', pop(0.86, 0, 3), opt(560, 200, EASE_CINEMA, 60)),
  sheet('sheet-note', 'viewport', 'Typography', 'Sheet note fade', 'The preview note at the bottom of the sheet fades in', fade(0, 1), opt(640, 320, EASE_OUT)),
  sheet('sheet-link', 'hover', 'Hover', 'Sheet link nudge', 'Hovering a sheet link nudges it to the right', glideX(4), opt(240, 0, EASE_OUT)),
  sheet('sheet-action', 'hover', 'Hover', 'Sheet action lift', 'Hovering a sheet action lifts it slightly', lift(2, 1.03), opt(240, 0, EASE_OUT)),
  sheet('sheet-link', 'focus', 'Focus', 'Sheet link focus glow', 'Keyboard focus adds a gold glow to the sheet link', focusGlow(1.02, 8, 0.35), opt(240, 0, EASE_OUT)),
  sheet('sheet-action', 'focus', 'Focus', 'Sheet action focus glow', 'Keyboard focus lights the sheet action button', focusGlow(1.04, 12, 0.45), opt(240, 0, EASE_OUT)),
]

/* ------------------------------------------------------------------ */
/* HERO                                                                */
/* ------------------------------------------------------------------ */

const hero = seedFactory('landing-hero', 'Section 01 · Hero')

const heroSeeds: MotionSeed[] = [
  hero('hero-aurora', 'viewport', 'Lighting', 'Aurora opening wash', 'The hero aurora fades up behind the headline and board', fade(0, 1), opt(1500, 0, EASE_OUT)),
  hero('hero-beam-a', 'viewport', 'Lighting', 'Main beam extend', 'The main light beam extends down from above the fold', stretchY(0.7), opt(1300, 80, EASE_CINEMA)),
  hero('hero-beam-b', 'viewport', 'Lighting', 'Counter beam extend', 'The second beam extends more slowly beside it', stretchY(0.6), opt(1450, 180, EASE_CINEMA)),
  hero('hero-eyebrow', 'viewport', 'Typography', 'Eyebrow slide-in', 'The hero eyebrow line slides in from the left', slideX(-22, 3, 0), opt(660, 260, EASE_OUT)),
  hero('hero-eyebrow-line', 'viewport', 'Typography', 'Eyebrow rule extend', 'The short gold rule beside the eyebrow stretches out', stretchX(0.1), opt(700, 320, EASE_OUT)),
  hero('hero-title-line-1', 'viewport', 'Typography', 'Headline line one rise', 'The first headline line rises with a strong focus pull', rise(42, 12), opt(980, 300, EASE_CINEMA)),
  hero('hero-title-line-2', 'viewport', 'Typography', 'Gold line rise', 'The gold italic line rises after the first with a deeper pull', rise(48, 14), opt(1040, 380, EASE_CINEMA)),
  hero('hero-lead', 'viewport', 'Typography', 'Lead paragraph rise', 'The lead paragraph follows the headline', rise(22, 4), opt(840, 520, EASE_OUT)),
  hero('hero-actions', 'viewport', 'Section reveal', 'Action row rise', 'The call-to-action row lifts into view', rise(18), opt(760, 620, EASE_OUT)),
  hero('hero-cta-register', 'viewport', 'Micro-interaction', 'Register CTA pop', 'The register button pops in with a soft blur', pop(0.86, 0, 4), opt(640, 700, EASE_CINEMA)),
  hero('hero-cta-signin', 'viewport', 'Micro-interaction', 'Sign-in CTA pop', 'The sign-in button pops in just after the register button', pop(0.86, 0, 4), opt(680, 780, EASE_CINEMA)),
  hero('hero-note', 'viewport', 'Typography', 'Preview note fade', 'The frontend-preview note fades in below the buttons', fade(0, 1), opt(800, 860, EASE_OUT)),
  hero('hero-chip', 'viewport', 'Glass surface', 'Preview chips rise', 'The three preview highlight chips rise in sequence', rise(16), opt(640, 900, EASE_OUT, 90)),
  hero('hero-halo', 'viewport', 'Lighting', 'Board halo bloom', 'The halo behind the hero board blooms outward', pop(0.55), opt(1300, 200, EASE_OUT)),
  hero('hero-board', 'viewport', 'Chessboard transformation', 'Hero board tilt reveal', 'The perspective hero board scales and rotates into place', pop(0.66, -10, 8), opt(1250, 260, EASE_CINEMA)),
  hero('hero-sheen', 'viewport', 'Lighting', 'Board sheen fade', 'The diagonal sheen fades onto the board face', fade(0, 0.6), opt(1000, 900, EASE_OUT)),
  hero('hero-knight', 'viewport', 'Chess-piece movement', 'Knight arrival', 'The floating knight slides in from the left', slideX(-40, 4, -8), opt(880, 640, EASE_CINEMA)),
  hero('hero-queen', 'viewport', 'Chess-piece movement', 'Queen arrival', 'The floating queen slides in from the right', slideX(44, 4, 10), opt(920, 740, EASE_CINEMA)),
  hero('hero-king', 'viewport', 'Chess-piece movement', 'King arrival', 'The floating king drops in below the board', drop(30, 4), opt(860, 820, EASE_CINEMA)),
  hero('hero-pawn', 'viewport', 'Chess-piece movement', 'Pawn arrival', 'The floating pawn rises in at the lower left', rise(26, 3), opt(800, 900, EASE_CINEMA)),
  hero('hero-pulse', 'viewport', 'Lighting', 'Floor pulse fade', 'The light pulse under the board fades in', fade(0, 0.85), opt(1100, 1000, EASE_OUT)),
  hero('hero-scroll', 'viewport', 'Interactive affordance', 'Scroll cue rise', 'The discover cue rises in at the bottom of the hero', rise(12), opt(700, 1100, EASE_OUT)),
  hero('hero-tiles', 'viewport', 'Chessboard transformation', 'Hero tiles ripple', 'The hero board squares pop in across the grid in a diagonal ripple', pop(0.6), opt(700, 480, EASE_OUT, 7)),
  hero('hero-aurora', 'loop', 'Lighting', 'Aurora drift', 'The aurora drifts slowly up and to the side', drift(16, -8, 0.95, 0.6), opt(7200, 0, EASE_SOFT)),
  hero('hero-beam-a', 'loop', 'Lighting', 'Main beam sway', 'The main light beam sways gently', wobble(2.2, 1.03), opt(6400, 0, EASE_SOFT)),
  hero('hero-beam-b', 'loop', 'Lighting', 'Counter beam sway', 'The second beam sways in the opposite direction', wobble(-2.6, 1.04), opt(7600, 0, EASE_SOFT)),
  hero('hero-halo', 'loop', 'Lighting', 'Halo breathe', 'The halo behind the board breathes', breathe(1.12, 0.6, 1), opt(4800, 0, EASE_SOFT)),
  hero('hero-sheen', 'loop', 'Glass surface', 'Sheen sweep', 'A light sheen sweeps slowly across the hero board', sweepX(240, 0.9), opt(4600, 0, EASE_SOFT)),
  hero('hero-pulse', 'loop', 'Lighting', 'Floor pulse breathe', 'The floor pulse under the board pulses', breathe(1.08, 0.5, 0.95), opt(3200, 0, EASE_SOFT)),
  hero('hero-knight', 'loop', 'Chess-piece movement', 'Knight float', 'The floating knight bobs gently in place', floatLoop(6, -12, 5, 1.04), opt(5200, 0, EASE_SOFT)),
  hero('hero-queen', 'loop', 'Chess-piece movement', 'Queen float', 'The floating queen bobs on its own rhythm', floatLoop(-6, -14, -4, 1.03), opt(5800, 0, EASE_SOFT)),
  hero('hero-king', 'loop', 'Chess-piece movement', 'King float', 'The floating king bobs slowly', floatLoop(4, -10, 3, 1.02), opt(6400, 0, EASE_SOFT)),
  hero('hero-pawn', 'loop', 'Chess-piece movement', 'Pawn float', 'The floating pawn bobs quickly beside the board', floatLoop(-5, -8, -6, 1.05), opt(5000, 0, EASE_SOFT)),
  hero('hero-cta-register', 'hover', 'Hover', 'Register CTA hover lift', 'Hovering the register button lifts it with a slight scale', lift(3, 1.04), opt(300, 0, EASE_OUT)),
  hero('hero-cta-signin', 'hover', 'Hover', 'Sign-in CTA hover lift', 'Hovering the sign-in button lifts it with its own scale', lift(3, 1.045), opt(300, 0, EASE_OUT)),
  hero('hero-chip', 'hover', 'Hover', 'Preview chip hover', 'Hovering a preview chip lifts it and scales it slightly', lift(4, 1.04), opt(280, 0, EASE_OUT)),
  hero('hero-board', 'hover', 'Hover', 'Hero board hover tilt', 'Hovering the hero board tilts it a fraction toward the pointer', tilt(-2, 4, 1.02), opt(600, 0, EASE_CINEMA)),
  hero('hero-scroll', 'hover', 'Hover', 'Scroll cue nudge', 'Hovering the discover cue nudges it downward', lift(-3, 1.02), opt(260, 0, EASE_OUT)),
  hero('hero-eyebrow', 'hover', 'Hover', 'Eyebrow gleam', 'Hovering the eyebrow adds a soft gold gleam', gleam(10, 0.35, 1.15), opt(360, 0, EASE_OUT)),
  hero('hero-title-line-1', 'hover', 'Hover', 'Headline line gleam', 'Hovering the first headline line brightens it', gleam(14, 0.4, 1.12), opt(420, 0, EASE_OUT)),
  hero('hero-title-line-2', 'hover', 'Hover', 'Gold line shimmer', 'Hovering the gold line adds a stronger warm shimmer', gleam(16, 0.5, 1.18), opt(460, 0, EASE_OUT)),
  hero('hero-cta-register', 'focus', 'Focus', 'Register CTA focus glow', 'Keyboard focus adds a gold halo around the register button', focusGlow(1.04, 16, 0.5), opt(320, 0, EASE_OUT)),
  hero('hero-cta-signin', 'focus', 'Focus', 'Sign-in CTA focus glow', 'Keyboard focus adds a softer halo around the sign-in button', focusGlow(1.045, 14, 0.45), opt(320, 0, EASE_OUT)),
  hero('hero-scroll', 'focus', 'Focus', 'Scroll cue focus glow', 'Keyboard focus highlights the discover cue', focusGlow(1.03, 10, 0.4), opt(280, 0, EASE_OUT)),
]

/* ------------------------------------------------------------------ */
/* PLATFORM INTRODUCTION                                               */
/* ------------------------------------------------------------------ */

const platform = seedFactory('landing-platform', 'Section 02 · Platform')

const platformSeeds: MotionSeed[] = [
  platform('platform-overline', 'viewport', 'Typography', 'Platform overline slide', 'The platform overline slides in from the left', slideX(-18, 3, 0), opt(600, 80, EASE_OUT)),
  platform('platform-title', 'viewport', 'Typography', 'Platform title rise', 'The platform headline rises with a focus pull', rise(34, 10), opt(880, 140, EASE_CINEMA)),
  platform('platform-lead', 'viewport', 'Typography', 'Platform lead rise', 'The platform lead paragraph rises after the headline', rise(20, 3), opt(760, 240, EASE_OUT)),
  platform('platform-ring-outer', 'viewport', 'Environmental', 'Outer orbit turn-in', 'The dashed outer orbit turns into place', spin(50, 0.7), opt(1200, 180, EASE_CINEMA)),
  platform('platform-ring-inner', 'viewport', 'Environmental', 'Inner orbit counter turn', 'The inner orbit turns the other way into place', spin(-40, 0.75), opt(1150, 260, EASE_CINEMA)),
  platform('platform-link', 'viewport', 'Product demonstration', 'Connection lines draw in', 'The golden spokes between core and modules fade in one after another', fade(0, 0.9), opt(900, 380, EASE_OUT, 70)),
  platform('platform-core', 'viewport', 'Logo & branding', 'Core emblem turn-in', 'The central emblem scales and rotates into the orbit', pop(0.3, -60, 4), opt(900, 420, EASE_CINEMA)),
  platform('platform-node', 'viewport', 'Product demonstration', 'Module nodes pop', 'The six module nodes pop in around the orbit', pop(0.35, 0, 3), opt(680, 520, EASE_OUT, 90)),
  platform('platform-pillar', 'viewport', 'Glass surface', 'Pillar cards slide in', 'The three platform pillars slide in from the right in sequence', slideX(34, 4, 1.5), opt(760, 300, EASE_CINEMA, 110)),
  platform('platform-stat', 'viewport', 'Glass surface', 'Stat chips rise', 'The preview stat chips rise in along the bottom', rise(18), opt(680, 760, EASE_OUT, 90)),
  platform('platform-ring-outer', 'loop', 'Environmental', 'Outer orbit rotation', 'The dashed outer orbit turns slowly', spinLoop(360), opt(54000, 0, 'linear')),
  platform('platform-ring-inner', 'loop', 'Environmental', 'Inner orbit rotation', 'The inner orbit turns the opposite way', spinLoop(-360), opt(39000, 0, 'linear')),
  platform('platform-core', 'loop', 'Lighting', 'Core emblem breathe', 'The central emblem breathes with a soft glow', breathe(1.1, 0.6, 1), opt(4100, 0, EASE_SOFT)),
  platform('platform-link', 'loop', 'Product demonstration', 'Spoke pulse', 'The spokes pulse together to show live connections', glowLoop(0.45, 0.95), opt(2700, 0, EASE_SOFT)),
  platform('platform-pillar', 'hover', 'Hover', 'Pillar hover lift', 'Hovering a pillar card lifts it slightly', lift(3, 1.015), opt(300, 0, EASE_OUT)),
  platform('platform-node', 'hover', 'Hover', 'Node hover growth', 'Hovering a module node enlarges it', grow(1.14), opt(280, 0, EASE_OUT)),
  platform('platform-core', 'hover', 'Hover', 'Core hover growth', 'Hovering the core emblem enlarges it', grow(1.08), opt(320, 0, EASE_OUT)),
  platform('platform-stat', 'hover', 'Hover', 'Stat hover lift', 'Hovering a stat chip lifts it', lift(2, 1.03), opt(260, 0, EASE_OUT)),
]

/* ------------------------------------------------------------------ */
/* PLAY                                                                */
/* ------------------------------------------------------------------ */

const play = seedFactory('landing-play', 'Section 03 · Play')

const playSeeds: MotionSeed[] = [
  play('play-overline', 'viewport', 'Typography', 'Play overline slide', 'The play overline slides in from the left', slideX(-18, 3, 0), opt(600, 60, EASE_OUT)),
  play('play-title', 'viewport', 'Typography', 'Play title rise', 'The play headline rises into place', rise(34, 10), opt(880, 120, EASE_CINEMA)),
  play('play-lead', 'viewport', 'Typography', 'Play lead rise', 'The play lead paragraph rises after the headline', rise(20, 3), opt(760, 220, EASE_OUT)),
  play('play-demo', 'viewport', 'Glass surface', 'Demo panel settle', 'The interactive demo glass panel scales into place', pop(0.92, 0, 6), opt(950, 260, EASE_CINEMA)),
  play('play-demo-glow', 'viewport', 'Lighting', 'Demo glow fade', 'The warm corner glow fades onto the demo panel', fade(0, 1), opt(1100, 200, EASE_OUT)),
  play('play-demo-scan', 'viewport', 'Lighting', 'Demo scan fade', 'The vertical scan band fades into the demo panel', fade(0, 0.7), opt(900, 360, EASE_OUT)),
  play('play-demo-label', 'viewport', 'Typography', 'Demo label slide', 'The demo label slides in at the top of the panel', slideX(-20, 3, 0), opt(640, 400, EASE_OUT)),
  play('play-demo-badge', 'viewport', 'Micro-interaction', 'Demo badge pop', 'The frontend-demo badge pops in beside the label', pop(0.7, 8), opt(620, 460, EASE_CINEMA)),
  play('play-demo-board', 'viewport', 'Chessboard transformation', 'Demo board tilt-in', 'The demo board scales and tilts into the panel', pop(0.8, -4, 5), opt(1000, 360, EASE_CINEMA)),
  play('play-demo-notation', 'viewport', 'Product demonstration', 'Notation rise', 'The move notation readout rises into place', rise(14), opt(660, 560, EASE_OUT)),
  play('play-demo-eval', 'viewport', 'Typography', 'Eval label fade', 'The step counter fades in beside the notation', fade(0, 1), opt(700, 620, EASE_OUT)),
  play('play-demo-button', 'viewport', 'Micro-interaction', 'Play-next button pop', 'The play-next-move button pops in under the readout', pop(0.86, 0, 3), opt(640, 600, EASE_CINEMA)),
  play('play-demo-sheen', 'viewport', 'Lighting', 'Button sheen fade', 'The moving sheen on the button fades in', fade(0, 0.4), opt(700, 700, EASE_OUT)),
  play('play-demo-reset', 'viewport', 'Micro-interaction', 'Reset button rise', 'The reset button rises in beside the play button', rise(10), opt(600, 680, EASE_OUT)),
  play('play-mode', 'viewport', 'Product demonstration', 'Mode pills rise', 'The mode preview pills rise in sequence', rise(12), opt(560, 640, EASE_OUT, 60)),
  play('play-demo-note', 'viewport', 'Typography', 'Demo note fade', 'The demo disclaimer fades in at the bottom of the panel', fade(0, 1), opt(820, 760, EASE_OUT)),
  play('play-feature', 'viewport', 'Glass surface', 'Feature cards slide in', 'The four play feature cards slide in from the right one by one', slideX(32, 4, 1), opt(720, 360, EASE_CINEMA, 100)),
  play('play-ladder', 'viewport', 'Glass surface', 'Rating ladder rise', 'The rating ladder card rises into place', rise(20), opt(760, 520, EASE_OUT)),
  play('play-ladder-bar', 'viewport', 'Product demonstration', 'Ladder bars extend', 'The sample rating bars extend from the left in sequence', stretchX(0.12), opt(880, 640, EASE_CINEMA, 80)),
  play('play-tournament', 'viewport', 'Glass surface', 'Tournament cards slide in', 'The tournament preview cards slide in one after another', slideX(28, 3, 1), opt(700, 600, EASE_CINEMA, 90)),
  play('play-preview-note', 'viewport', 'Typography', 'Section note fade', 'The section preview note fades in below the grid', fade(0, 1), opt(860, 820, EASE_OUT)),
  play('play-demo-tiles', 'viewport', 'Chessboard transformation', 'Demo tiles ripple', 'The demo board squares pop in across the grid', pop(0.6), opt(660, 420, EASE_OUT, 6)),
  play('play-demo-glow', 'loop', 'Lighting', 'Demo glow breathe', 'The corner glow on the demo panel swells', breathe(1.1, 0.55, 0.95), opt(5200, 0, EASE_SOFT)),
  play('play-demo-scan', 'loop', 'Lighting', 'Demo scan travel', 'The scan band travels across the demo panel', sweepX(320, 0.8), opt(4200, 0, EASE_SOFT)),
  play('play-demo-sheen', 'loop', 'Glass surface', 'Button sheen sweep', 'A light sheen sweeps across the play-next button', sweepX(160, 0.8), opt(3400, 0, EASE_SOFT)),
  play('play-ladder-bar', 'loop', 'Product demonstration', 'Ladder bar shimmer', 'The rating bars shimmer as if the ladder is live', glowLoop(0.65, 1), opt(2500, 0, EASE_SOFT)),
  play('play-demo-notation', 'loop', 'Product demonstration', 'Notation readout pulse', 'The move notation readout flickers gently like a live scoreboard', glowLoop(0.72, 1), opt(2700, 0, EASE_SOFT)),
  play('play-demo-button', 'hover', 'Hover', 'Play-next hover lift', 'Hovering the play-next button lifts it slightly', lift(2, 1.04), opt(280, 0, EASE_OUT)),
  play('play-demo-reset', 'hover', 'Hover', 'Reset hover lift', 'Hovering the reset button lifts it slightly', lift(2, 1.035), opt(260, 0, EASE_OUT)),
  play('play-mode', 'hover', 'Hover', 'Mode pill hover lift', 'Hovering a mode preview pill lifts and enlarges it', lift(2, 1.06), opt(260, 0, EASE_OUT)),
  play('play-feature', 'hover', 'Hover', 'Feature card hover lift', 'Hovering a play feature card lifts it', lift(3, 1.018), opt(300, 0, EASE_OUT)),
  play('play-tournament', 'hover', 'Hover', 'Tournament card hover lift', 'Hovering a tournament card lifts it', lift(3, 1.02), opt(300, 0, EASE_OUT)),
  play('play-ladder', 'hover', 'Hover', 'Ladder hover lift', 'Hovering the rating ladder lifts it slightly', lift(2, 1.01), opt(280, 0, EASE_OUT)),
  play('play-demo-board', 'hover', 'Hover', 'Demo board hover tilt', 'Hovering the demo board tilts it toward the pointer', tilt(-1.5, 3, 1.015), opt(520, 0, EASE_CINEMA)),
  play('play-demo-button', 'focus', 'Focus', 'Play-next focus glow', 'Keyboard focus adds a gold halo around the play-next button', focusGlow(1.04, 14, 0.5), opt(300, 0, EASE_OUT)),
  play('play-demo-reset', 'focus', 'Focus', 'Reset focus glow', 'Keyboard focus adds a softer halo around the reset button', focusGlow(1.035, 10, 0.4), opt(280, 0, EASE_OUT)),
]

export const LANDING_MOTION_SEEDS_A: MotionSeed[] = [
  ...navSeeds,
  ...sheetSeeds,
  ...heroSeeds,
  ...platformSeeds,
  ...playSeeds,
]
