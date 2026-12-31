import type { MotionSeed } from './motionTypes.ts'
import {
  EASE_CINEMA,
  EASE_IN_OUT,
  EASE_OUT,
  EASE_SOFT,
} from './motionTypes.ts'
import {
  breathe,
  drop,
  dropIn,
  expandOut,
  fade,
  flash,
  glowLoop,
  growX,
  opt,
  pop,
  pulseTo,
  ringPulse,
  rise,
  seedFactory,
  slideX,
  spin,
  spinLoop,
  zoomOut,
} from './patterns.ts'

/* ------------------------------------------------------------------ */
/* SCENE 03 — THE FIRST MOVE                                           */
/* ------------------------------------------------------------------ */

const first = seedFactory('intro-first', 'Scene 03 · The First Move')

const firstSeeds: MotionSeed[] = [
  first('first-bg-glow', 'enter', 'Lighting', 'Centre glow rise', 'The warm centre glow fades up behind the opening position', fade(0.12, 1), opt(1180, 0, EASE_OUT)),
  first('first-bg-rings', 'enter', 'Environmental', 'Centre rings turn-in', 'The concentric guide rings rotate into view', spin(-22, 0.84), opt(1380, 60, EASE_CINEMA)),
  first('first-stage', 'enter', 'Camera movement', 'Stage glide', 'The first-move stage glides forward from below', rise(30), opt(930, 50, EASE_CINEMA)),
  first('first-kicker', 'enter', 'Typography', 'Kicker slide', 'The first-move kicker slides in from the left', slideX(-27, 4, 0), opt(710, 130, EASE_OUT)),
  first('first-title', 'enter', 'Typography', 'Title rise', 'The first-move headline rises with a soft focus pull', rise(37, 10), opt(960, 200, EASE_CINEMA)),
  first('first-body', 'enter', 'Typography', 'Body fade-up', 'The explanation follows the headline', rise(21, 3), opt(800, 330, EASE_OUT)),
  first('first-board-glow', 'enter', 'Lighting', 'Board frame glow', 'The glow around the board frame blooms outward', pop(0.55), opt(1000, 230, EASE_OUT)),
  first('first-board', 'enter', 'Chessboard transformation', 'Board settle', 'The starting position scales gently into the frame', pop(0.8, -4, 5), opt(1120, 220, EASE_CINEMA)),
  first('first-tiles', 'enter', 'Chessboard transformation', 'Squares ripple in', 'The sixty-four squares fade in across the board', pop(0.62), opt(660, 300, EASE_OUT, 6)),
  first('first-target-ring', 'enter', 'Tap-triggered', 'Pawn ring turn-in', 'The dashed ring around the e2 pawn spins into place', spin(110, 0.6), opt(900, 480, EASE_CINEMA)),
  first('first-side-card', 'enter', 'Glass surface', 'Move card slide', 'The move card slides in from the right', slideX(44, 6, 2), opt(960, 300, EASE_CINEMA)),
  first('first-side-kicker', 'enter', 'Typography', 'Card kicker fade', 'The move label fades in at the top of the card', fade(0, 1), opt(700, 430, EASE_OUT)),
  first('first-side-title', 'enter', 'Typography', 'Notation stamp', 'The 1. e4 notation lands in the card', drop(18, 4), opt(740, 460, EASE_OUT)),
  first('first-side-note', 'enter', 'Typography', 'Card note fade-up', 'The move explanation rises under the notation', rise(14, 2), opt(760, 540, EASE_OUT)),
  first('first-pip', 'enter', 'Product demonstration', 'Route row reveal', 'The e2 → e4 route row unfolds from the left', growX(0.25, 1, 0.5), opt(800, 610, EASE_OUT)),
  first('first-rule', 'enter', 'Typography', 'Rule line extend', 'The hairline under the card extends to the right', growX(0.1, 1, 0.4), opt(880, 560, EASE_CINEMA)),
  first('first-tip', 'enter', 'Typography', 'Pawn rule tip fade', 'The beginner tip fades in under the rule', fade(0, 1), opt(780, 650, EASE_OUT)),
  first('first-hint', 'enter', 'Interactive affordance', 'Tap hint rise', 'The tap hint lifts into view below the board', rise(12), opt(710, 690, EASE_OUT)),
  first('first-note', 'enter', 'Typography', 'Preview note fade', 'The verified-move note fades in at the bottom', fade(0, 1), opt(880, 750, EASE_OUT)),
  first('first-target', 'enter', 'Tap-triggered', 'Pawn target invite', 'The pawn target scales up as the next tap point', pop(0.82, 4), opt(780, 546, EASE_CINEMA)),
  first('first-bg-rings', 'loop', 'Environmental', 'Centre rings rotation', 'The background guide rings turn slowly', spinLoop(360, 0.92), opt(46000, 0, 'linear')),
  first('first-bg-glow', 'loop', 'Lighting', 'Centre glow breathe', 'The backdrop glow swells and relaxes', breathe(1.09, 0.55, 0.95), opt(5300, 0, EASE_SOFT)),
  first('first-board-glow', 'loop', 'Lighting', 'Board frame glow pulse', 'The board frame glow breathes around the position', glowLoop(0.45, 0.95), opt(3300, 0, EASE_SOFT)),
  first('first-target-ring', 'loop', 'Tap-triggered', 'Pawn ring invitation', 'The ring around the e2 pawn ripples outward to invite the tap', ringPulse(1.44, 0.88), opt(2000, 0, EASE_OUT)),
  first('first-side-title', 'loop', 'Typography', 'Notation glint', 'The 1. e4 notation brightens and settles', glowLoop(0.72, 1), opt(3100, 0, EASE_SOFT)),
  first('first-rule', 'loop', 'Lighting', 'Rule light travel', 'A soft brightness wave crosses the card hairline', glowLoop(0.4, 0.95), opt(2900, 0, EASE_SOFT)),
  first('first-board', 'action', 'Camera movement', 'Board acknowledgement', 'On tap, the board eases toward the player as the pawn moves', pulseTo(1.04, -1.4), opt(900, 0, EASE_CINEMA)),
  first('first-target', 'action', 'Tap-triggered', 'Pawn target press', 'On tap, the pawn target pulses under the finger before it advances', pulseTo(1.12, 0), opt(520, 0, EASE_OUT)),
  first('first-target-ring', 'action', 'Tap-triggered', 'Pawn ring release', 'On tap, the pawn ring expands and fades with the move', expandOut(1.4), opt(560, 120, EASE_IN_OUT)),
  first('first-move-chip', 'action', 'Chess-piece movement', 'e4 move chip drop', 'On tap, the e4 chip drops onto the destination square', dropIn(22, -6), opt(520, 140, EASE_CINEMA)),
  first('first-pip', 'action', 'Product demonstration', 'Route row advance', 'On tap, the route row brightens as e2 reaches e4', flash(0.55, 1), opt(640, 0, EASE_OUT)),
  first('first-side-title', 'action', 'Typography', 'Notation confirm', 'On tap, the 1. e4 notation pops to confirm the move', pulseTo(1.14, -3), opt(620, 0, EASE_CINEMA)),
  first('first-tip', 'action', 'Typography', 'Tip emphasis', 'On tap, the beginner tip lifts and brightens', [{ opacity: 0.65, translate: '0 4px' }, { opacity: 1, translate: '0 -1px' }], opt(680, 0, EASE_OUT)),
  first('first-stage', 'exit', 'Cinematic exit', 'Stage recede', 'The first-move stage lifts away on exit', zoomOut(0.93, -34), opt(590, 0, EASE_CINEMA)),
  first('first-bg-glow', 'exit', 'Cinematic exit', 'Centre glow fade-out', 'The centre glow expands and dissolves as the scene closes', expandOut(1.08), opt(640, 0, EASE_OUT)),
  first('first-side-card', 'exit', 'Cinematic exit', 'Move card close-down', 'The move card spins and shrinks away on exit', spin(-6, 0.86), opt(540, 0, EASE_CINEMA)),
]

export const INTRO_MOTION_SEEDS_FIRST: MotionSeed[] = [...firstSeeds]
