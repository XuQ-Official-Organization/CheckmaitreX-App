import type { MotionSeed } from './motionTypes.ts'
import {
  EASE_CINEMA,
  EASE_IN_OUT,
  EASE_OUT,
  EASE_SOFT,
} from './motionTypes.ts'
import {
  breathe,
  draw,
  drift,
  drop,
  dropIn,
  expandOut,
  fade,
  flash,
  glowLoop,
  growX,
  growY,
  opt,
  pop,
  pulseTo,
  ringPulse,
  rise,
  seedFactory,
  slideX,
  spin,
  spinLoop,
  spinOut,
  stretchX,
  stretchY,
  sweepX,
  zoomOut,
} from './patterns.ts'

/* ------------------------------------------------------------------ */
/* SHELL — persistent intro HUD                                        */
/* ------------------------------------------------------------------ */

const shell = seedFactory('intro-shell', 'Shell · HUD & scene progress')

const shellSeeds: MotionSeed[] = [
  shell('intro-grain', 'enter', 'Environmental', 'Grain veil settle', 'The vignette grain fades in over the black stage', fade(0, 1), opt(1100, 0, EASE_OUT)),
  shell('intro-hud', 'enter', 'Navigation transition', 'HUD descend', 'The top HUD drops in from above the frame', drop(18, 2), opt(760, 80, EASE_CINEMA)),
  shell('intro-brand', 'enter', 'Logo & branding', 'Brand slide-in', 'The CheckmaîtréX App brand glides in from the left', slideX(-26, 2, -1.2), opt(780, 140, EASE_CINEMA)),
  shell('intro-brand-mark', 'enter', 'Logo & branding', 'Mark spin-in', 'The circular brand mark turns into place', pop(0.55, -36, 3), opt(860, 200, EASE_CINEMA)),
  shell('intro-count', 'enter', 'Navigation transition', 'Scene counter enter', 'The scene counter slides in from the right', slideX(24, 0, 1), opt(720, 180, EASE_OUT)),
  shell('intro-count-dot', 'enter', 'Lighting', 'Live dot ignite', 'The live indicator pops in with a bright core', pop(0.2, 0, 0), opt(600, 320, EASE_OUT)),
  shell('intro-rule', 'enter', 'Environmental', 'Rule line expand', 'The hairline under the HUD stretches across the frame', stretchX(0.15), opt(940, 220, EASE_CINEMA)),
  shell('intro-progress', 'enter', 'Navigation transition', 'Progress rail rise', 'The scene progress rail lifts into view', rise(10), opt(660, 280, EASE_OUT)),
  shell('intro-progress-glow', 'enter', 'Lighting', 'Active pip flare', 'The active scene pip blooms in', pop(0.35, 0, 3), opt(520, 340, EASE_OUT)),
  shell('intro-count-dot', 'loop', 'Lighting', 'Live dot breathe', 'The live indicator dot pulses softly', glowLoop(0.35, 1), opt(1500, 0, EASE_SOFT)),
  shell('intro-rule', 'loop', 'Lighting', 'Rule light travel', 'A slow brightness wave crosses the HUD hairline', glowLoop(0.35, 0.9), opt(2800, 0, EASE_SOFT)),
  shell('intro-grain', 'loop', 'Environmental', 'Grain drift', 'The vignette grain breathes at a barely visible scale', breathe(1.025, 0.86, 1), opt(7200, 0, EASE_SOFT)),
]

/* ------------------------------------------------------------------ */
/* SCENE 01 — THE OPENING                                              */
/* ------------------------------------------------------------------ */

const opening = seedFactory('intro-opening', 'Scene 01 · The Opening')

const openingSeeds: MotionSeed[] = [
  opening('opening-hall', 'enter', 'Environmental', 'Hall rise from black', 'The dark ceremonial hall fades up behind the beam', fade(0, 1), opt(1150, 0, EASE_CINEMA)),
  opening('opening-beam', 'enter', 'Lighting', 'Primary beam descend', 'The main gold light shaft pours down from the top', drop(72, 6), opt(1250, 60, EASE_CINEMA)),
  opening('opening-beam-alt', 'enter', 'Lighting', 'Counter beam descend', 'The secondary shaft drifts down at a slower pace', drop(96, 4), opt(1380, 150, EASE_CINEMA)),
  opening('opening-floor-glow', 'enter', 'Lighting', 'Floor pool bloom', 'The pool of light on the floor widens into view', fade(0, 1), opt(1250, 170, EASE_OUT)),
  opening('opening-floor', 'enter', 'Depth & perspective', 'Floor plane rise', 'The perspective floor slides up to meet the board', rise(48), opt(1120, 120, EASE_CINEMA)),
  opening('opening-vignette', 'enter', 'Environmental', 'Vignette deepen', 'The frame vignette closes in around the stage', fade(0.3, 1), opt(1450, 0, EASE_SOFT)),
  opening('opening-stage', 'enter', 'Camera movement', 'Stage push-in', 'The whole stage eases forward from below', rise(30), opt(920, 80, EASE_CINEMA)),
  opening('opening-kicker', 'enter', 'Typography', 'Kicker slide', 'The kicker slides in from the left edge', slideX(-36, 4, 0), opt(740, 180, EASE_OUT)),
  opening('opening-title', 'enter', 'Typography', 'Title rise', 'The headline rises with a soft focus pull', rise(38, 10), opt(1000, 240, EASE_CINEMA)),
  opening('opening-body', 'enter', 'Typography', 'Body copy fade-up', 'The opening paragraph follows the title upward', rise(22, 4), opt(840, 380, EASE_OUT)),
  opening('opening-welcome', 'enter', 'Typography', 'Welcome line stamp', 'The welcome line rises last in the copy column', rise(16), opt(720, 500, EASE_OUT)),
  opening('opening-board', 'enter', 'Chessboard transformation', 'Board tilt reveal', 'The perspective board scales and rotates into the hall', pop(0.7, -15, 6), opt(1180, 220, EASE_CINEMA)),
  opening('opening-board-glow', 'enter', 'Lighting', 'Board aura bloom', 'The golden aura behind the board expands', pop(0.45), opt(1120, 300, EASE_OUT)),
  opening('opening-crest-halo', 'enter', 'Interactive affordance', 'Crest halo open', 'The outer halo of the royal crest rotates open', pop(0.3, 70), opt(920, 440, EASE_CINEMA)),
  opening('opening-crest-halo-two', 'enter', 'Interactive affordance', 'Crest halo counter-open', 'The second halo turns the other way into place', pop(0.42, -50), opt(1000, 540, EASE_CINEMA)),
  opening('opening-crest-core', 'enter', 'Logo & branding', 'Emblem focus-in', 'The CheckmaîtréX App emblem settles into crisp focus', pop(0.5, 22, 4), opt(880, 480, EASE_CINEMA)),
  opening('opening-target', 'enter', 'Tap-triggered', 'Opening target invite', 'The royal crest target scales up as the invitation to tap', pop(0.8), opt(780, 580, EASE_CINEMA)),
  opening('opening-hint', 'enter', 'Interactive affordance', 'Tap hint rise', 'The tap hint appears below the crest', rise(12), opt(720, 700, EASE_OUT)),
  opening('opening-tiles', 'enter', 'Chessboard transformation', 'Board tiles ripple in', 'The sixty-four squares pop in across the board in a diagonal ripple', pop(0.55), opt(720, 260, EASE_OUT, 9)),
  opening('opening-beam', 'loop', 'Lighting', 'Beam warm pulse', 'The primary light shaft breathes warmer and brighter', glowLoop(0.55, 0.95), opt(3300, 0, EASE_SOFT)),
  opening('opening-beam-alt', 'loop', 'Lighting', 'Counter beam shimmer', 'The second shaft shimmers at its own slower rhythm', glowLoop(0.3, 0.78), opt(4100, 0, EASE_SOFT)),
  opening('opening-board-glow', 'loop', 'Lighting', 'Board aura breathe', 'The board aura expands and contracts behind the pieces', breathe(1.14, 0.5, 0.95), opt(3500, 0, EASE_SOFT)),
  opening('opening-crest-halo', 'loop', 'Tap-triggered', 'Crest halo invitation', 'The crest halo pulses outward to signal that it can be tapped', breathe(1.16, 0.35, 0.85), opt(2600, 0, EASE_SOFT)),
  opening('opening-sheen', 'loop', 'Chessboard transformation', 'Board sheen sweep', 'A diagonal light sheen travels across the board face', sweepX(90, 0.85), opt(3600, 0, EASE_SOFT)),
  opening('opening-board', 'action', 'Camera movement', 'Board acknowledgement', 'On tap, the board tilts and lifts slightly toward the viewer', pulseTo(1.05, 2.6), opt(900, 0, EASE_CINEMA)),
  opening('opening-crest-core', 'action', 'Logo & branding', 'Emblem ignition', 'On tap, the emblem swells with a bright accent', pulseTo(1.24, 0), opt(720, 0, EASE_CINEMA)),
  opening('opening-welcome', 'action', 'Typography', 'Welcome glint', 'On tap, the welcome line lifts and brightens', [{ opacity: 0.65, translate: '0 5px' }, { opacity: 1, translate: '0 -2px' }], opt(780, 0, EASE_OUT)),
  opening('opening-stage', 'exit', 'Cinematic exit', 'Stage lift-off', 'The stage recedes upward and dims as the scene leaves', zoomOut(0.94, -34), opt(560, 0, EASE_CINEMA)),
  opening('opening-hall', 'exit', 'Cinematic exit', 'Hall fade-out', 'The hall fades back into black behind the next scene', fade(1, 0), opt(600, 0, EASE_IN_OUT)),
  opening('opening-crest-core', 'exit', 'Cinematic exit', 'Emblem close-down', 'The emblem scales down and turns away on exit', spinOut(-26, 0.5), opt(520, 0, EASE_CINEMA)),
]

/* ------------------------------------------------------------------ */
/* SCENE 02 — THE CHESS WORLD                                          */
/* ------------------------------------------------------------------ */

const world = seedFactory('intro-world', 'Scene 02 · The Chess World')

const worldSeeds: MotionSeed[] = [
  world('world-haze', 'enter', 'Environmental', 'Board haze wash', 'The atmospheric haze behind the board fades in', fade(0, 1), opt(1300, 0, EASE_OUT)),
  world('world-orbit', 'enter', 'Particle', 'Orbit ring turn-in', 'The orbital guide ring turns into view', spin(46, 0.8), opt(1420, 80, EASE_CINEMA)),
  world('world-spot', 'enter', 'Lighting', 'Spotlight drop', 'The overhead spotlight descends onto the board', fade(0, 1), opt(1120, 120, EASE_OUT)),
  world('world-rim', 'enter', 'Lighting', 'Rim light rise', 'The warm rim light behind the stage grows', fade(0.2, 1), opt(1220, 180, EASE_OUT)),
  world('world-stage', 'enter', 'Camera movement', 'Stage glide', 'The stage glides forward into position', rise(28), opt(940, 60, EASE_CINEMA)),
  world('world-kicker', 'enter', 'Typography', 'Kicker slide', 'The kicker slides in from the left', slideX(-30, 4, 0), opt(720, 160, EASE_OUT)),
  world('world-title', 'enter', 'Typography', 'Title rise', 'The headline rises with a focus pull', rise(36, 10), opt(980, 220, EASE_CINEMA)),
  world('world-body', 'enter', 'Typography', 'Body fade-up', 'The body copy follows the headline', rise(20, 3), opt(820, 340, EASE_OUT)),
  world('world-board', 'enter', 'Chessboard transformation', 'Board settle', 'The board scales and rotates gently into place', pop(0.78, -8, 5), opt(1120, 180, EASE_CINEMA)),
  world('world-pieces', 'enter', 'Chess-piece movement', 'Pieces step out', 'The pieces arrive one after another with a short hop', rise(18), opt(820, 420, EASE_OUT, 70)),
  world('world-trace', 'enter', 'Product demonstration', 'Trace line reveal', 'The move trace fades in across the board', fade(0, 1), opt(920, 500, EASE_OUT)),
  world('world-knight-glow', 'enter', 'Lighting', 'Knight aura bloom', 'The aura under the highlighted knight blooms outward', pop(0.4), opt(920, 480, EASE_OUT)),
  world('world-target-ring', 'enter', 'Tap-triggered', 'Target ring open', 'The tap ring around the knight turns open', pop(0.5, 100), opt(880, 520, EASE_CINEMA)),
  world('world-runes', 'enter', 'Environmental', 'Rune inscription', 'The edge runes fade up around the board', fade(0, 0.9), opt(1400, 240, EASE_SOFT)),
  world('world-notation', 'enter', 'Product demonstration', 'Notation tag rise', 'The move notation tag lifts in beside the board', rise(10), opt(660, 620, EASE_OUT)),
  world('world-hint', 'enter', 'Interactive affordance', 'Tap hint rise', 'The tap hint appears under the board', rise(12), opt(700, 680, EASE_OUT)),
  world('world-target', 'enter', 'Tap-triggered', 'Knight target invite', 'The knight target scales up as the next tap point', pop(0.8), opt(760, 540, EASE_CINEMA)),
  world('world-orbit', 'loop', 'Environmental', 'Orbit slow rotation', 'The orbital ring turns in a slow continuous circle', spinLoop(360), opt(32000, 0, 'linear')),
  world('world-haze', 'loop', 'Environmental', 'Haze drift', 'The background haze drifts sideways and back', drift(20, -12, 0.95), opt(6800, 0, EASE_SOFT)),
  world('world-spot', 'loop', 'Lighting', 'Spotlight shimmer', 'The overhead spotlight gently swells', glowLoop(0.6, 1), opt(3700, 0, EASE_SOFT)),
  world('world-rim', 'loop', 'Lighting', 'Rim light breathe', 'The rim light pulses behind the stage', glowLoop(0.35, 0.85), opt(3000, 0, EASE_SOFT)),
  world('world-knight-glow', 'loop', 'Tap-triggered', 'Knight aura pulse', 'The knight aura breathes to keep attention on the tap point', breathe(1.2, 0.4, 0.9), opt(2300, 0, EASE_SOFT)),
  world('world-target-ring', 'loop', 'Tap-triggered', 'Target ring ripple', 'The tap ring sends out a repeating ripple', ringPulse(1.5, 0.85), opt(2100, 0, EASE_OUT)),
  world('world-trace', 'action', 'Chess-piece movement', 'Move trace draw', 'On tap, the knight move trace draws along its path', draw(1, 0), opt(720, 100, EASE_OUT)),
  world('world-notation', 'action', 'Product demonstration', 'Notation stamp', 'On tap, the notation tag pops to confirm the move', pulseTo(1.16, -2), opt(640, 0, EASE_CINEMA)),
  world('world-board', 'action', 'Camera movement', 'Board push-in', 'On tap, the board eases closer to the viewer', pulseTo(1.035, -1.2), opt(880, 0, EASE_CINEMA)),
  world('world-pieces', 'action', 'Chess-piece movement', 'Piece ripple', 'On tap, the pieces ripple outward from the moved knight', pulseTo(1.06, 2), opt(760, 0, EASE_CINEMA, 45)),
  world('world-stage', 'exit', 'Cinematic exit', 'Stage recede', 'The stage drifts up and dims as the scene exits', zoomOut(0.93, -36), opt(580, 0, EASE_CINEMA)),
  world('world-haze', 'exit', 'Cinematic exit', 'Haze fade-out', 'The haze dissolves to black on scene exit', fade(1, 0), opt(640, 0, EASE_CINEMA)),
]

/* ------------------------------------------------------------------ */
/* SCENE 03 — PLAY                                                     */
/* ------------------------------------------------------------------ */

const play = seedFactory('intro-play', 'Scene 04 · Play')

const playSeeds: MotionSeed[] = [
  play('play-bg-glow', 'enter', 'Lighting', 'Arena glow rise', 'The warm arena glow fades up behind the layout', fade(0.1, 1), opt(1200, 0, EASE_OUT)),
  play('play-bg-rings', 'enter', 'Environmental', 'Arena rings turn-in', 'The concentric arena rings rotate into view', spin(-24, 0.82), opt(1420, 60, EASE_CINEMA)),
  play('play-stage', 'enter', 'Camera movement', 'Stage glide', 'The play stage glides forward', rise(30), opt(920, 50, EASE_CINEMA)),
  play('play-kicker', 'enter', 'Typography', 'Kicker slide', 'The arena kicker slides in from the left', slideX(-28, 4, 0), opt(700, 140, EASE_OUT)),
  play('play-title', 'enter', 'Typography', 'Title rise', 'The play headline rises into place', rise(36, 9), opt(950, 200, EASE_CINEMA)),
  play('play-body', 'enter', 'Typography', 'Body fade-up', 'The play paragraph follows the headline', rise(20, 3), opt(800, 320, EASE_OUT)),
  play('play-arena', 'enter', 'Glass surface', 'Arena frame enter', 'The glass arena frame scales up around the board', pop(0.8, 0, 6), opt(1050, 160, EASE_CINEMA)),
  play('play-arena-glow', 'enter', 'Lighting', 'Arena glow bloom', 'The glow inside the arena blooms behind the board', pop(0.5), opt(1000, 260, EASE_OUT)),
  play('play-board', 'enter', 'Chessboard transformation', 'Board tilt-in', 'The play board tilts and scales into the arena', pop(0.76, 3, 4), opt(1100, 240, EASE_CINEMA)),
  play('play-target-ring', 'enter', 'Tap-triggered', 'Pawn ring turn-in', 'The pawn target ring spins into place', spin(120, 0.6), opt(900, 520, EASE_CINEMA)),
  play('play-card', 'enter', 'Glass surface', 'Clock card slide', 'The clock and mode card slides in from the right', slideX(46, 6, 2), opt(960, 320, EASE_CINEMA)),
  play('play-clock-a', 'enter', 'Product demonstration', 'Player clock fade-in', 'The player clock arc fades into view', fade(0, 1), opt(800, 480, EASE_OUT)),
  play('play-score', 'enter', 'Product demonstration', 'Evaluation pop', 'The evaluation chip pops into the middle', pop(0.6, -8), opt(760, 500, EASE_OUT)),
  play('play-clock-b', 'enter', 'Product demonstration', 'Opponent clock fade-in', 'The opponent clock arc fades in after the player clock', fade(0, 1), opt(860, 560, EASE_OUT)),
  play('play-modes', 'enter', 'Product demonstration', 'Mode chips rise', 'The play mode chips rise in sequence', rise(14), opt(760, 560, EASE_OUT, 70)),
  play('play-trophy', 'enter', 'Product demonstration', 'Trophy tile pop', 'The tournament tile pops in below the card', pop(0.7, 6), opt(820, 600, EASE_OUT)),
  play('play-bars', 'enter', 'Product demonstration', 'Rating bars grow', 'The rating preview bars extend from left to right', stretchX(0.15), opt(900, 620, EASE_CINEMA, 90)),
  play('play-hint', 'enter', 'Interactive affordance', 'Tap hint rise', 'The tap hint lifts into view below the arena', rise(12), opt(700, 720, EASE_OUT)),
  play('play-note', 'enter', 'Typography', 'Preview note fade', 'The preview disclaimer fades in at the bottom', fade(0, 1), opt(900, 760, EASE_OUT)),
  play('play-target', 'enter', 'Tap-triggered', 'Pawn target invite', 'The pawn target scales up as the next tap point', pop(0.8), opt(740, 540, EASE_CINEMA)),
  play('play-bg-rings', 'loop', 'Environmental', 'Arena rings rotation', 'The background arena rings turn slowly', spinLoop(360, 0.9), opt(44000, 0, 'linear')),
  play('play-bg-glow', 'loop', 'Lighting', 'Arena glow breathe', 'The backdrop glow swells and relaxes', breathe(1.08, 0.55, 0.95), opt(5400, 0, EASE_SOFT)),
  play('play-arena-glow', 'loop', 'Lighting', 'Arena inner glow pulse', 'The glow inside the arena pulses under the board', breathe(1.1, 0.4, 0.9), opt(3200, 0, EASE_SOFT)),
  play('play-target-ring', 'loop', 'Tap-triggered', 'Pawn ring ripple', 'The pawn tap ring ripples outward continuously', ringPulse(1.42, 0.9), opt(1900, 0, EASE_OUT)),
  play('play-clock-b', 'loop', 'Product demonstration', 'Opponent clock sweep', 'The opponent clock hand sweeps in a slow circle', spinLoop(-360), opt(17000, 0, 'linear')),
  play('play-move-chip', 'action', 'Chess-piece movement', 'e4 move chip drop', 'On tap, the e4 chip drops onto the destination square', dropIn(22, -6), opt(520, 0, EASE_CINEMA)),
  play('play-clock-a', 'action', 'Product demonstration', 'Player clock drain', 'On tap, the player clock arc draws down toward a third', draw(1, 0.35), opt(900, 0, EASE_IN_OUT)),
  play('play-bars', 'action', 'Product demonstration', 'Rating bars extend', 'On tap, the rating bars fill outward together', growX(0.15, 1), opt(840, 40, EASE_CINEMA, 90)),
  play('play-score', 'action', 'Product demonstration', 'Evaluation swell', 'On tap, the evaluation chip swells and tilts with the move', pulseTo(1.22, -4), opt(560, 0, EASE_CINEMA)),
  play('play-modes', 'action', 'Product demonstration', 'Mode chips respond', 'On tap, the mode chips ripple to acknowledge the move', pulseTo(1.08, 0), opt(540, 0, EASE_CINEMA, 60)),
  play('play-board', 'action', 'Camera movement', 'Board nudge', 'On tap, the board tilts a fraction toward the player', pulseTo(1.04, 1.5), opt(860, 0, EASE_CINEMA)),
  play('play-stage', 'exit', 'Cinematic exit', 'Stage recede', 'The play stage lifts away on exit', zoomOut(0.94, -32), opt(580, 0, EASE_CINEMA)),
  play('play-arena', 'exit', 'Cinematic exit', 'Arena flash-out', 'The arena frame expands and fades as the scene closes', expandOut(1.1), opt(560, 0, EASE_IN_OUT)),
]

/* ------------------------------------------------------------------ */
/* SCENE 04 — LEARN                                                    */
/* ------------------------------------------------------------------ */

const learn = seedFactory('intro-learn', 'Scene 05 · Learn')

const learnSeeds: MotionSeed[] = [
  learn('learn-bg-glow', 'enter', 'Lighting', 'Study glow rise', 'The warm study glow fades up behind the academy', fade(0.15, 1), opt(1220, 0, EASE_OUT)),
  learn('learn-bg-rings', 'enter', 'Environmental', 'Study rings turn-in', 'The background study rings rotate into place', spin(22, 0.84), opt(1420, 60, EASE_CINEMA)),
  learn('learn-stage', 'enter', 'Camera movement', 'Stage glide', 'The learning stage glides into position', rise(28), opt(900, 50, EASE_CINEMA)),
  learn('learn-kicker', 'enter', 'Typography', 'Kicker slide', 'The academy kicker slides in from the left', slideX(-34, 5, -1), opt(680, 130, EASE_OUT)),
  learn('learn-title', 'enter', 'Typography', 'Title rise', 'The learning headline rises into place', rise(38, 11), opt(980, 210, EASE_CINEMA)),
  learn('learn-body', 'enter', 'Typography', 'Body fade-up', 'The learning paragraph follows the headline', rise(21, 4), opt(790, 330, EASE_OUT)),
  learn('learn-book', 'enter', 'Product demonstration', 'Lesson book open', 'The open lesson book scales and tilts into view', pop(0.78, -5, 5), opt(1050, 170, EASE_CINEMA)),
  learn('learn-page-glow', 'enter', 'Lighting', 'Page glow bloom', 'The glow on the open page fades up', fade(0, 1), opt(1000, 300, EASE_OUT)),
  learn('learn-book-left', 'enter', 'Product demonstration', 'Left page unfold', 'The left page swings out from the spine', slideX(-44, 4, -3), opt(960, 260, EASE_CINEMA)),
  learn('learn-opening-chip', 'enter', 'Typography', 'Opening chip drop', 'The opening study chip lands above the book', drop(18, 4), opt(760, 400, EASE_OUT)),
  learn('learn-spine', 'enter', 'Product demonstration', 'Book spine stretch', 'The spine extends to bind the two pages', stretchY(0.2), opt(860, 360, EASE_CINEMA)),
  learn('learn-book-right', 'enter', 'Product demonstration', 'Right page unfold', 'The right page swings out to complete the book', slideX(44, 4, 3), opt(960, 420, EASE_CINEMA)),
  learn('learn-puzzle-chip', 'enter', 'Typography', 'Puzzle chip drop', 'The puzzle chip lands above the right page', drop(18, 4), opt(800, 520, EASE_OUT)),
  learn('learn-node-pulse', 'enter', 'Product demonstration', 'Lesson node glow-in', 'The lit lesson node pulses into view', pop(0.3), opt(820, 560, EASE_OUT)),
  learn('learn-ring-orbit', 'enter', 'Environmental', 'Ring orbit spin-in', 'The outer ring of the learning path turns in', spin(-64, 0.7), opt(1200, 420, EASE_CINEMA)),
  learn('learn-path-node', 'enter', 'Product demonstration', 'Path nodes appear', 'The path nodes pop in one after another', pop(0.4), opt(700, 560, EASE_OUT, 90)),
  learn('learn-ring', 'enter', 'Product demonstration', 'Progress ring swing-in', 'The progress ring swings into view', pop(0.6, -30), opt(900, 420, EASE_CINEMA)),
  learn('learn-ring-arc', 'enter', 'Product demonstration', 'Ring arc fade-in', 'The progress arc fades onto the ring', fade(0, 1), opt(880, 480, EASE_CINEMA)),
  learn('learn-tiles', 'enter', 'Chessboard transformation', 'Study tiles ripple in', 'The study board squares pop in across the grid', pop(0.55), opt(680, 300, EASE_OUT, 11)),
  learn('learn-lock', 'enter', 'Product demonstration', 'Lock badge settle', 'The locked-lesson badge tilts into place', pop(0.9, -10), opt(640, 620, EASE_OUT)),
  learn('learn-hint', 'enter', 'Interactive affordance', 'Tap hint rise', 'The tap hint lifts into view below the book', rise(12), opt(700, 700, EASE_OUT)),
  learn('learn-target', 'enter', 'Tap-triggered', 'Lesson target invite', 'The lesson target scales up as the next tap point', pop(0.8), opt(740, 560, EASE_CINEMA)),
  learn('learn-bg-rings', 'loop', 'Environmental', 'Study rings rotation', 'The background study rings keep turning slowly', spinLoop(360, 0.92), opt(48000, 0, 'linear')),
  learn('learn-bg-glow', 'loop', 'Lighting', 'Study glow breathe', 'The study backdrop glow swells and relaxes', breathe(1.09, 0.5, 0.95), opt(5600, 0, EASE_SOFT)),
  learn('learn-page-glow', 'loop', 'Lighting', 'Page glow shimmer', 'The glow over the open page shimmers', glowLoop(0.45, 0.95), opt(2500, 0, EASE_SOFT)),
  learn('learn-node-pulse', 'loop', 'Tap-triggered', 'Lesson node invitation', 'The lit lesson node pulses to draw the tap', breathe(1.22, 0.45, 0.95), opt(2000, 0, EASE_SOFT)),
  learn('learn-ring-orbit', 'loop', 'Environmental', 'Ring orbit rotation', 'The outer orbit ring turns around the lesson path', spinLoop(360), opt(13000, 0, 'linear')),
  learn('learn-ring', 'loop', 'Product demonstration', 'Progress ring pulse', 'The progress ring breathes around the arc', ringPulse(1.34, 0.8), opt(2400, 0, EASE_OUT)),
  learn('learn-path', 'loop', 'Product demonstration', 'Learning path glow', 'The dotted learning path glows and relaxes', glowLoop(0.55, 1), opt(2300, 0, EASE_SOFT)),
  learn('learn-path', 'action', 'Product demonstration', 'Learning path brighten', 'On tap, the learning path lights up from end to end', flash(0.4, 1), opt(760, 0, EASE_OUT)),
  learn('learn-path-node', 'action', 'Product demonstration', 'Path nodes ripple', 'On tap, the path nodes bounce in sequence', pulseTo(1.45, 0), opt(620, 0, EASE_CINEMA, 80)),
  learn('learn-spine', 'action', 'Product demonstration', 'Book spine flex', 'On tap, the spine flexes as if the page is pressed', growY(1, 1.12, 0.7), opt(640, 0, EASE_OUT)),
  learn('learn-ring-arc', 'action', 'Product demonstration', 'Progress arc complete', 'On tap, the progress arc draws to a full circle', draw(0.68, 0), opt(900, 0, EASE_IN_OUT)),
  learn('learn-target', 'action', 'Tap-triggered', 'Lesson target pulse', 'On tap, the lesson target pulses under the finger', pulseTo(1.1, 0), opt(540, 0, EASE_OUT)),
  learn('learn-stage', 'exit', 'Cinematic exit', 'Stage recede', 'The learning stage lifts away on exit', zoomOut(0.94, -34), opt(580, 0, EASE_CINEMA)),
  learn('learn-book', 'exit', 'Cinematic exit', 'Book close-down', 'The book turns and shrinks away on exit', spinOut(-8, 0.86), opt(540, 0, EASE_CINEMA)),
]

export const INTRO_MOTION_SEEDS_A: MotionSeed[] = [
  ...shellSeeds,
  ...openingSeeds,
  ...worldSeeds,
]

export const INTRO_MOTION_SEEDS_A2: MotionSeed[] = [
  ...playSeeds,
  ...learnSeeds,
]
