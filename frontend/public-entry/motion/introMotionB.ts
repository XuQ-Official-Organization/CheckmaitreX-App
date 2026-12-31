import type { MotionSeed } from './motionTypes.ts'
import {
  EASE_CINEMA,
  EASE_IN_OUT,
  EASE_OUT,
  EASE_SOFT,
} from './motionTypes.ts'
import {
  breathe,
  drift,
  drop,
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
  sweepY,
  zoomOut,
} from './patterns.ts'

/* ------------------------------------------------------------------ */
/* SCENE 05 — WATCH                                                    */
/* ------------------------------------------------------------------ */

const watch = seedFactory('intro-watch', 'Scene 06 · Watch')

const watchSeeds: MotionSeed[] = [
  watch('watch-bg-glow', 'enter', 'Lighting', 'Broadcast glow rise', 'The warm broadcast glow fades up behind the stage', fade(0.12, 1), opt(1240, 20, EASE_OUT)),
  watch('watch-scan', 'enter', 'Lighting', 'Scan line ignite', 'The horizontal scan line appears across the frame', fade(0, 0.9), opt(900, 200, EASE_OUT)),
  watch('watch-beam', 'enter', 'Lighting', 'Projector beam descend', 'The projector beam pours down from above', drop(84, 6), opt(1320, 80, EASE_CINEMA)),
  watch('watch-stage', 'enter', 'Camera movement', 'Stage glide', 'The broadcast stage glides forward', rise(28), opt(920, 50, EASE_CINEMA)),
  watch('watch-kicker', 'enter', 'Typography', 'Kicker slide', 'The broadcast kicker slides in from the left', slideX(-30, 4, 0), opt(700, 140, EASE_OUT)),
  watch('watch-title', 'enter', 'Typography', 'Title rise', 'The watch headline rises with a focus pull', rise(36, 10), opt(960, 200, EASE_CINEMA)),
  watch('watch-body', 'enter', 'Typography', 'Body fade-up', 'The watch paragraph follows the headline', rise(22, 4), opt(780, 340, EASE_OUT)),
  watch('watch-frame-back', 'enter', 'Media preview', 'Back frame swing', 'The rear video frame swings in from the left', pop(0.72, -8, 6), opt(1100, 160, EASE_CINEMA)),
  watch('watch-frame-mid', 'enter', 'Media preview', 'Middle frame swing', 'The middle frame swings in from the right', pop(0.78, 4, 5), opt(1150, 240, EASE_CINEMA)),
  watch('watch-frame-front', 'enter', 'Media preview', 'Front frame settle', 'The front frame settles toward the viewer', pop(0.84, -2, 4), opt(1200, 320, EASE_CINEMA)),
  watch('watch-lens-halo', 'enter', 'Lighting', 'Lens halo bloom', 'The lens halo around the aperture blooms outward', pop(0.4), opt(1000, 420, EASE_OUT)),
  watch('watch-rings', 'enter', 'Media preview', 'Lens rings turn in', 'The concentric lens rings rotate in one after another', spin(80, 0.6), opt(1100, 460, EASE_CINEMA, 120)),
  watch('watch-aperture', 'enter', 'Tap-triggered', 'Aperture spin-in', 'The aperture blades turn open as the tap target appears', spin(-100, 0.5), opt(900, 540, EASE_CINEMA)),
  watch('watch-eq', 'enter', 'Media preview', 'Equalizer rise', 'The equalizer bars rise from the baseline', rise(18), opt(760, 520, EASE_OUT)),
  watch('watch-caption', 'enter', 'Media preview', 'Caption slide', 'The featured caption slides in under the lens', slideX(-32, 4, 0), opt(760, 600, EASE_OUT)),
  watch('watch-ticker', 'enter', 'Media preview', 'Ticker rise', 'The event ticker lifts in at the bottom', rise(10), opt(740, 640, EASE_OUT)),
  watch('watch-hint', 'enter', 'Interactive affordance', 'Tap hint rise', 'The tap hint appears below the broadcast lens', rise(13), opt(680, 690, EASE_CINEMA)),
  watch('watch-note', 'enter', 'Typography', 'Preview note fade', 'The concept disclaimer fades in', fade(0, 1), opt(880, 770, EASE_OUT)),
  watch('watch-target', 'enter', 'Tap-triggered', 'Lens target invite', 'The broadcast lens target scales up as the next tap point', pop(0.82, -6), opt(760, 550, EASE_CINEMA)),
  watch('watch-scan', 'loop', 'Lighting', 'Scan line sweep', 'The scan line travels up and down the frame', sweepY(80, 0.85), opt(3400, 0, EASE_SOFT)),
  watch('watch-beam', 'loop', 'Lighting', 'Beam warm pulse', 'The projector beam swells in brightness', glowLoop(0.5, 0.92), opt(3700, 0, EASE_SOFT)),
  watch('watch-bg-glow', 'loop', 'Lighting', 'Broadcast glow breathe', 'The backdrop broadcast glow breathes', breathe(1.1, 0.5, 0.95), opt(5200, 0, EASE_SOFT)),
  watch('watch-lens-halo', 'loop', 'Lighting', 'Lens halo pulse', 'The lens halo breathes around the aperture', breathe(1.15, 0.4, 0.9), opt(2700, 0, EASE_SOFT)),
  watch('watch-rings', 'loop', 'Media preview', 'Lens rings orbit', 'The dashed lens rings orbit slowly', spinLoop(360), opt(19000, 0, 'linear')),
  watch('watch-eq', 'loop', 'Media preview', 'Equalizer bounce', 'The equalizer pulses as if audio is playing', glowLoop(0.55, 1), opt(1500, 0, EASE_SOFT)),
  watch('watch-ticker', 'loop', 'Media preview', 'Ticker drift', 'The event ticker drifts gently side to side', drift(-12, 0, 0.95, 0.6), opt(3200, 0, EASE_SOFT)),
  watch('watch-aperture', 'action', 'Media preview', 'Aperture open', 'On tap, the aperture spins further open', pulseTo(1.3, 34), opt(820, 0, EASE_CINEMA)),
  watch('watch-frame-front', 'action', 'Media preview', 'Frame push-in', 'On tap, the front frame eases toward the viewer', pulseTo(1.06, 0), opt(760, 0, EASE_CINEMA)),
  watch('watch-caption', 'action', 'Media preview', 'Caption emphasis', 'On tap, the caption lifts and scales slightly', pulseTo(1.05, -1), opt(620, 0, EASE_CINEMA)),
  watch('watch-eq', 'action', 'Media preview', 'Equalizer level-up', 'On tap, the equalizer bars surge upward', growY(0.4, 1, 0.5), opt(640, 0, EASE_OUT)),
  watch('watch-stage', 'exit', 'Cinematic exit', 'Stage recede', 'The watch stage lifts away on exit', zoomOut(0.93, -34), opt(580, 0, EASE_CINEMA)),
  watch('watch-frame-front', 'exit', 'Cinematic exit', 'Frame flash-out', 'The front frame expands and fades as the scene closes', expandOut(1.12), opt(560, 0, EASE_IN_OUT)),
]

/* ------------------------------------------------------------------ */
/* SCENE 06 — PLAYER IDENTITY                                          */
/* ------------------------------------------------------------------ */

const identity = seedFactory('intro-identity', 'Scene 07 · Player Identity')

const identitySeeds: MotionSeed[] = [
  identity('identity-bg-glow', 'enter', 'Lighting', 'Crest glow rise', 'The warm crest glow fades up behind the profile', fade(0.14, 1), opt(1260, 0, EASE_OUT)),
  identity('identity-bg-grid', 'enter', 'Environmental', 'Grid weave-in', 'The background grid fades in across the stage', fade(0, 0.85), opt(1300, 60, EASE_OUT)),
  identity('identity-stage', 'enter', 'Camera movement', 'Stage glide', 'The identity stage glides into position', rise(30), opt(920, 40, EASE_CINEMA)),
  identity('identity-kicker', 'enter', 'Typography', 'Kicker slide', 'The identity kicker slides in from the left', slideX(-32, 4, -1), opt(720, 130, EASE_OUT)),
  identity('identity-title', 'enter', 'Typography', 'Title rise', 'The identity headline rises into place', rise(38, 11), opt(975, 205, EASE_CINEMA)),
  identity('identity-body', 'enter', 'Typography', 'Body fade-up', 'The identity paragraph follows the headline', rise(22, 4), opt(790, 335, EASE_OUT)),
  identity('identity-card', 'enter', 'Profile & achievement', 'Profile card enter', 'The glass profile card scales and lifts into view', pop(0.8, -4, 6), opt(1100, 160, EASE_CINEMA)),
  identity('identity-ribbon', 'enter', 'Profile & achievement', 'Cover ribbon unroll', 'The cover ribbon unrolls across the top of the card', stretchX(0.25), opt(900, 260, EASE_CINEMA)),
  identity('identity-scan', 'enter', 'Lighting', 'Card scan fade', 'The slow scanning light on the card fades in', fade(0, 0.8), opt(900, 360, EASE_OUT)),
  identity('identity-halo', 'enter', 'Profile & achievement', 'Crest halo spin-in', 'The halo around the player crest turns open', spin(70, 0.55), opt(1000, 420, EASE_CINEMA)),
  identity('identity-crest-core', 'enter', 'Logo & branding', 'Crest emblem settle', 'The emblem inside the player crest settles into place', pop(0.45, -30, 4), opt(880, 500, EASE_CINEMA)),
  identity('identity-tier', 'enter', 'Profile & achievement', 'Tier badge drop', 'The rank badge drops onto the profile header', drop(14, 3), opt(760, 560, EASE_OUT)),
  identity('identity-medals', 'enter', 'Profile & achievement', 'Achievement row reveal', 'The achievement row fades in with a lift', rise(18), opt(780, 620, EASE_OUT)),
  identity('identity-history-row', 'enter', 'Profile & achievement', 'History rows slide', 'The recent game rows slide in one by one', slideX(-26, 4, 0), opt(760, 560, EASE_OUT, 80)),
  identity('identity-ratings', 'enter', 'Profile & achievement', 'Ratings group fade', 'The ratings group fades into the card', fade(0, 1), opt(820, 520, EASE_OUT)),
  identity('identity-rating-fill', 'enter', 'Profile & achievement', 'Rating bars extend', 'The rating bars grow out from the left', stretchX(0.1), opt(900, 640, EASE_CINEMA, 80)),
  identity('identity-progress', 'enter', 'Profile & achievement', 'Progress ring enter', 'The progress ring module lifts into view', rise(16), opt(800, 600, EASE_OUT)),
  identity('identity-progress-glow', 'enter', 'Lighting', 'Progress glint spin', 'The glint on the progress ring spins into place', spin(110, 0.4), opt(900, 660, EASE_CINEMA)),
  identity('identity-achievements', 'enter', 'Profile & achievement', 'Achievements chip pop', 'The achievements chip pops in at the bottom of the card', pop(0.85, 5), opt(780, 600, EASE_OUT)),
  identity('identity-hint', 'enter', 'Interactive affordance', 'Tap hint rise', 'The tap hint appears below the crest', rise(14), opt(690, 710, EASE_OUT)),
  identity('identity-note', 'enter', 'Typography', 'Preview note fade', 'The sample-data disclaimer fades in', fade(0, 1), opt(890, 765, EASE_OUT)),
  identity('identity-target', 'enter', 'Tap-triggered', 'Crest target invite', 'The player crest target scales up as the next tap point', pop(0.84, 6), opt(750, 570, EASE_CINEMA)),
  identity('identity-bg-glow', 'loop', 'Lighting', 'Crest glow breathe', 'The backdrop crest glow swells and relaxes', breathe(1.08, 0.5, 0.95), opt(5800, 0, EASE_SOFT)),
  identity('identity-scan', 'loop', 'Lighting', 'Card scan travel', 'The scan light travels down and back across the card', sweepY(130, 0.75), opt(4400, 0, EASE_SOFT)),
  identity('identity-halo', 'loop', 'Profile & achievement', 'Crest halo orbit', 'The crest halo keeps turning around the emblem', spinLoop(360), opt(9500, 0, 'linear')),
  identity('identity-progress-glow', 'loop', 'Lighting', 'Progress glint orbit', 'The glint circles the progress ring', spinLoop(360), opt(6200, 0, 'linear')),
  identity('identity-bg-grid', 'loop', 'Environmental', 'Grid drift', 'The background grid drifts upward and back', drift(0, -14, 0.85, 0.5), opt(7200, 0, EASE_SOFT)),
  identity('identity-rating-fill', 'action', 'Profile & achievement', 'Ratings surge', 'On tap, the rating bars surge a little further', growX(0.4, 1.08, 0.5), opt(860, 0, EASE_CINEMA, 70)),
  identity('identity-tier', 'action', 'Profile & achievement', 'Tier badge pop', 'On tap, the tier badge pops and tilts', pulseTo(1.12, -2), opt(600, 0, EASE_CINEMA)),
  identity('identity-crest-core', 'action', 'Logo & branding', 'Emblem blaze', 'On tap, the crest emblem swells with a bright accent', pulseTo(1.18, 4), opt(760, 0, EASE_CINEMA)),
  identity('identity-progress-glow', 'action', 'Lighting', 'Progress glint flare', 'On tap, the progress glint flares and spins forward', pulseTo(1.35, 40), opt(880, 0, EASE_CINEMA)),
  identity('identity-achievements', 'action', 'Profile & achievement', 'Achievement chips ripple', 'On tap, the achievement chips bounce in sequence', pulseTo(1.14, 0), opt(700, 0, EASE_CINEMA, 70)),
  identity('identity-stage', 'exit', 'Cinematic exit', 'Stage recede', 'The identity stage lifts away on exit', zoomOut(0.93, -36), opt(600, 0, EASE_CINEMA)),
  identity('identity-card', 'exit', 'Cinematic exit', 'Card close-down', 'The profile card shrinks and turns away on exit', spinOut(4, 0.9), opt(560, 0, EASE_CINEMA)),
]

/* ------------------------------------------------------------------ */
/* SCENE 07 — COMMUNITY                                                */
/* ------------------------------------------------------------------ */

const community = seedFactory('intro-community', 'Scene 08 · Community')

const communitySeeds: MotionSeed[] = [
  community('community-aurora', 'enter', 'Environmental', 'Aurora rise', 'The community aurora fades up behind the circle', fade(0.1, 1), opt(1300, 0, EASE_OUT)),
  community('community-orbit', 'enter', 'Community visualization', 'Orbit turn-in', 'The orbit ring turns into view around the circle', spin(30, 0.82), opt(1400, 60, EASE_CINEMA)),
  community('community-stage', 'enter', 'Camera movement', 'Stage glide', 'The community stage glides forward', rise(29), opt(910, 45, EASE_CINEMA)),
  community('community-kicker', 'enter', 'Typography', 'Kicker slide', 'The community kicker slides in from the left', slideX(-26, 5, 0), opt(710, 150, EASE_OUT)),
  community('community-title', 'enter', 'Typography', 'Title rise', 'The community headline rises into place', rise(35, 9), opt(940, 190, EASE_CINEMA)),
  community('community-body', 'enter', 'Typography', 'Body fade-up', 'The community paragraph follows the headline', rise(18, 4), opt(810, 310, EASE_OUT)),
  community('community-link', 'enter', 'Community visualization', 'Connection lines draw in', 'The connection lines between members fade in one after another', fade(0, 0.85), opt(1000, 480, EASE_OUT, 90)),
  community('community-node', 'enter', 'Community visualization', 'Member nodes pop', 'The member nodes pop in around the circle', pop(0.4, 0, 4), opt(720, 540, EASE_OUT, 80)),
  community('community-target-halo', 'enter', 'Tap-triggered', 'Sigil halo turn-in', 'The halo around the club sigil rotates open', spin(90, 0.5), opt(900, 620, EASE_CINEMA)),
  community('community-rings', 'enter', 'Community visualization', 'Orbit rings turn-in', 'The inner community rings rotate into place', spin(-40, 0.7), opt(1200, 380, EASE_CINEMA)),
  community('community-bubble-a', 'enter', 'Community visualization', 'Left bubble slide', 'The first conversation bubble slides in from the left', slideX(-24, 4, -2), opt(760, 560, EASE_OUT)),
  community('community-bubble-b', 'enter', 'Community visualization', 'Right bubble slide', 'The second conversation bubble slides in from the right', slideX(24, 4, 2), opt(800, 640, EASE_OUT)),
  community('community-clubs', 'enter', 'Community visualization', 'Club list rise', 'The club cards rise into view one after another', rise(16), opt(760, 600, EASE_OUT, 70)),
  community('community-hint', 'enter', 'Interactive affordance', 'Tap hint rise', 'The tap hint appears under the circle', rise(11), opt(695, 705, EASE_OUT)),
  community('community-note', 'enter', 'Typography', 'Preview note fade', 'The community concept disclaimer fades in', fade(0, 1), opt(870, 775, EASE_OUT)),
  community('community-target', 'enter', 'Tap-triggered', 'Club sigil invite', 'The club sigil target scales up as the next tap point', pop(0.8), opt(740, 600, EASE_CINEMA)),
  community('community-aurora', 'loop', 'Environmental', 'Aurora breathe', 'The aurora swells and relaxes behind the circle', breathe(1.1, 0.5, 0.95), opt(6200, 0, EASE_SOFT)),
  community('community-orbit', 'loop', 'Community visualization', 'Orbit rotation', 'The outer orbit ring turns slowly', spinLoop(360, 0.92), opt(42000, 0, 'linear')),
  community('community-target-halo', 'loop', 'Tap-triggered', 'Sigil halo invitation', 'The sigil halo pulses outward to invite the tap', breathe(1.18, 0.4, 0.9), opt(2500, 0, EASE_SOFT)),
  community('community-rings', 'loop', 'Community visualization', 'Inner rings counter-rotate', 'The inner rings turn the opposite way', spinLoop(-360), opt(28000, 0, 'linear')),
  community('community-node', 'loop', 'Community visualization', 'Member nodes bob', 'The member nodes drift gently to suggest activity', drift(0, -8, 0.95, 0.55), opt(3300, 0, EASE_SOFT)),
  community('community-link', 'action', 'Community visualization', 'Connections light up', 'On tap, every connection line brightens from dim to full', flash(0.25, 1), opt(800, 0, EASE_OUT, 80)),
  community('community-bubble-a', 'action', 'Community visualization', 'Bubble emphasis left', 'On tap, the left conversation bubble pops slightly', pulseTo(1.08, -2), opt(620, 0, EASE_CINEMA)),
  community('community-bubble-b', 'action', 'Community visualization', 'Bubble emphasis right', 'On tap, the right conversation bubble pops slightly', pulseTo(1.08, 2), opt(680, 0, EASE_CINEMA)),
  community('community-clubs', 'action', 'Community visualization', 'Club list pulse', 'On tap, the club cards ripple in sequence', pulseTo(1.1, 0), opt(660, 0, EASE_CINEMA, 70)),
  community('community-target', 'action', 'Tap-triggered', 'Club sigil pulse', 'On tap, the club sigil pulses under the finger', pulseTo(1.12, 0), opt(560, 0, EASE_OUT)),
  community('community-stage', 'exit', 'Cinematic exit', 'Stage recede', 'The community stage lifts away on exit', zoomOut(0.92, -30), opt(590, 0, EASE_CINEMA)),
  community('community-aurora', 'exit', 'Cinematic exit', 'Aurora fade-out', 'The aurora dissolves to black on scene exit', fade(1, 0), opt(620, 0, EASE_IN_OUT)),
]

/* ------------------------------------------------------------------ */
/* SCENE 08 — THE ECOSYSTEM                                            */
/* ------------------------------------------------------------------ */

const ecosystem = seedFactory('intro-ecosystem', 'Scene 09 · The Ecosystem')

const ecosystemSeeds: MotionSeed[] = [
  ecosystem('ecosystem-bg-glow', 'enter', 'Lighting', 'Core glow rise', 'The ecosystem glow fades up behind the constellation', fade(0.15, 1), opt(1240, 0, EASE_OUT)),
  ecosystem('ecosystem-orbit-outer', 'enter', 'Environmental', 'Outer orbit turn-in', 'The outer orbit turns into view', spin(40, 0.8), opt(1400, 60, EASE_CINEMA)),
  ecosystem('ecosystem-orbit-inner', 'enter', 'Environmental', 'Inner orbit counter turn', 'The inner orbit turns the other way into place', spin(-30, 0.85), opt(1300, 120, EASE_CINEMA)),
  ecosystem('ecosystem-stage', 'enter', 'Camera movement', 'Stage glide', 'The ecosystem stage glides forward', rise(27), opt(890, 55, EASE_CINEMA)),
  ecosystem('ecosystem-kicker', 'enter', 'Typography', 'Kicker slide', 'The ecosystem kicker slides in from the left', slideX(-31, 3, 0), opt(690, 135, EASE_OUT)),
  ecosystem('ecosystem-title', 'enter', 'Typography', 'Title rise', 'The ecosystem headline rises into place', rise(37, 11), opt(970, 215, EASE_CINEMA)),
  ecosystem('ecosystem-body', 'enter', 'Typography', 'Body fade-up', 'The ecosystem paragraph follows the headline', rise(20, 4), opt(815, 325, EASE_OUT)),
  ecosystem('ecosystem-chipline', 'enter', 'Typography', 'Module labels rise', 'The module labels rise in around the constellation', rise(14), opt(820, 520, EASE_OUT, 80)),
  ecosystem('ecosystem-ring', 'enter', 'Environmental', 'Module rings pop', 'The module rings pop in around the core', pop(0.5, 40), opt(860, 520, EASE_CINEMA)),
  ecosystem('ecosystem-beam', 'enter', 'Lighting', 'Core beam fade', 'The core beam fades up from the centre', fade(0.1, 0.9), opt(1100, 160, EASE_OUT)),
  ecosystem('ecosystem-node', 'enter', 'Product demonstration', 'Module nodes pop', 'The module nodes pop in around the orbits', pop(0.35, 0, 4), opt(720, 580, EASE_OUT, 70)),
  ecosystem('ecosystem-core-pulse', 'enter', 'Lighting', 'Core pulse bloom', 'The core pulse blooms out of the centre', pop(0.3), opt(860, 440, EASE_OUT)),
  ecosystem('ecosystem-wave', 'enter', 'Lighting', 'Energy wave fade', 'The energy wave fades in across the constellation', fade(0, 0.85), opt(900, 620, EASE_OUT)),
  ecosystem('ecosystem-hint', 'enter', 'Interactive affordance', 'Tap hint rise', 'The tap hint appears below the constellation', rise(12), opt(680, 715, EASE_OUT)),
  ecosystem('ecosystem-target', 'enter', 'Tap-triggered', 'Core target invite', 'The core target scales up as the final tap point', pop(0.8), opt(760, 560, EASE_CINEMA)),
  ecosystem('ecosystem-bg-glow', 'loop', 'Lighting', 'Core glow breathe', 'The backdrop glow swells around the constellation', breathe(1.09, 0.55, 0.95), opt(5800, 0, EASE_SOFT)),
  ecosystem('ecosystem-orbit-outer', 'loop', 'Environmental', 'Outer orbit rotation', 'The outer orbit turns slowly around the core', spinLoop(360), opt(38000, 0, 'linear')),
  ecosystem('ecosystem-orbit-inner', 'loop', 'Environmental', 'Inner orbit counter-rotation', 'The inner orbit turns the other way', spinLoop(-360, 0.95), opt(30000, 0, 'linear')),
  ecosystem('ecosystem-beam', 'loop', 'Lighting', 'Core beam shimmer', 'The core beam shimmers and swells', glowLoop(0.5, 0.95), opt(3500, 0, EASE_SOFT)),
  ecosystem('ecosystem-core-pulse', 'loop', 'Lighting', 'Core pulse breathe', 'The core pulse breathes at the centre', breathe(1.2, 0.45, 0.95), opt(2500, 0, EASE_SOFT)),
  ecosystem('ecosystem-wave', 'loop', 'Lighting', 'Energy wave travel', 'The energy wave travels outward and back', sweepY(46, 0.7), opt(3000, 0, EASE_SOFT)),
  ecosystem('ecosystem-ring', 'loop', 'Product demonstration', 'Module ring ripple', 'The module rings send out a repeating ripple', ringPulse(1.4, 0.8), opt(2700, 0, EASE_OUT)),
  ecosystem('ecosystem-node', 'action', 'Product demonstration', 'Module nodes connect', 'On tap, the module nodes pop in sequence to show the unified system', pulseTo(1.35, 0), opt(640, 0, EASE_CINEMA, 70)),
  ecosystem('ecosystem-wave', 'action', 'Lighting', 'Energy wave swell', 'On tap, the energy wave swells across the stage', pulseTo(1.12, 0), opt(700, 0, EASE_CINEMA)),
  ecosystem('ecosystem-target', 'action', 'Tap-triggered', 'Core target pulse', 'On tap, the core target pulses under the finger', pulseTo(1.1, 0), opt(560, 0, EASE_OUT)),
  ecosystem('ecosystem-chipline', 'action', 'Typography', 'Module labels brighten', 'On tap, the module labels brighten together', flash(0.35, 1), opt(760, 0, EASE_OUT, 80)),
  ecosystem('ecosystem-stage', 'exit', 'Cinematic exit', 'Stage recede', 'The ecosystem stage lifts away on exit', zoomOut(0.95, -38), opt(570, 0, EASE_CINEMA)),
  ecosystem('ecosystem-beam', 'exit', 'Cinematic exit', 'Core beam fade-out', 'The core beam fades out as the scene closes', fade(0.9, 0), opt(560, 0, EASE_IN_OUT)),
]

/* ------------------------------------------------------------------ */
/* SCENE 09 — FINAL REVEAL                                             */
/* ------------------------------------------------------------------ */

const finale = seedFactory('intro-finale', 'Scene 10 · Grand Reveal')

const finaleSeeds: MotionSeed[] = [
  finale('finale-beam', 'enter', 'Lighting', 'Final beam descend', 'The final shaft of gold light pours down', drop(92, 6), opt(1320, 60, EASE_CINEMA)),
  finale('finale-glow', 'enter', 'Lighting', 'Final glow rise', 'The warm final glow fades up behind the emblem', fade(0.1, 1), opt(1300, 80, EASE_OUT)),
  finale('finale-stage', 'enter', 'Camera movement', 'Stage glide', 'The final stage glides forward', rise(26), opt(920, 40, EASE_CINEMA)),
  finale('finale-kicker', 'enter', 'Typography', 'Kicker rise', 'The brand kicker lifts into view', rise(14), opt(760, 160, EASE_OUT)),
  finale('finale-halo', 'enter', 'Environmental', 'Halo turn-in', 'The large halo turns into view behind the title', spin(60, 0.6), opt(1200, 180, EASE_CINEMA)),
  finale('finale-target-halo', 'enter', 'Tap-triggered', 'Emblem halo open', 'The halo around the emblem opens outward', pop(0.4, 80), opt(900, 520, EASE_CINEMA)),
  finale('finale-title', 'enter', 'Typography', 'Title rise', 'The CheckmaîtréX App wordmark rises into the light', rise(34, 8), opt(1000, 260, EASE_CINEMA)),
  finale('finale-letter', 'enter', 'Typography', 'Letter cascade', 'Each letter of the wordmark drops in from above in sequence', drop(26, 6), opt(760, 340, EASE_CINEMA, 42)),
  finale('finale-body', 'enter', 'Typography', 'Tagline fade-up', 'The closing line rises under the wordmark', rise(20, 3), opt(820, 560, EASE_OUT)),
  finale('finale-rule', 'enter', 'Typography', 'Rule line expand', 'The gold rule expands from the centre', stretchX(0.08), opt(900, 620, EASE_CINEMA)),
  finale('finale-tagline', 'enter', 'Typography', 'Signature fade', 'The Calculate · Conquer · Checkmate line fades in', fade(0, 1), opt(900, 700, EASE_OUT)),
  finale('finale-hint', 'enter', 'Interactive affordance', 'Tap hint rise', 'The final tap hint appears under the emblem', rise(12), opt(720, 760, EASE_OUT)),
  finale('finale-target', 'enter', 'Tap-triggered', 'Emblem target invite', 'The final emblem target scales up as the last tap point', pop(0.82, 0), opt(770, 545, EASE_CINEMA)),
  finale('finale-beam', 'loop', 'Lighting', 'Final beam pulse', 'The final beam swells in brightness', glowLoop(0.5, 0.92), opt(3400, 0, EASE_SOFT)),
  finale('finale-glow', 'loop', 'Lighting', 'Final glow breathe', 'The final glow expands and relaxes', breathe(1.08, 0.55, 0.95), opt(4800, 0, EASE_SOFT)),
  finale('finale-bloom', 'loop', 'Lighting', 'Reveal bloom pulse', 'A slow golden bloom pulses behind the emblem before the reveal', glowLoop(0.15, 0.7), opt(3800, 0, EASE_SOFT)),
  finale('finale-halo', 'loop', 'Environmental', 'Halo orbit', 'The large halo keeps turning behind the wordmark', spinLoop(360), opt(18000, 0, 'linear')),
  finale('finale-target-halo', 'loop', 'Tap-triggered', 'Emblem halo invitation', 'The emblem halo ripples outward to invite the final tap', ringPulse(1.45, 0.9), opt(2100, 0, EASE_OUT)),
  finale('finale-letter', 'action', 'Typography', 'Letter wave', 'On tap, the letters ripple upward in a wave', pulseTo(1.14, 0), opt(620, 0, EASE_CINEMA, 36)),
  finale('finale-rule', 'action', 'Typography', 'Rule extension', 'On tap, the gold rule extends outward', growX(0.4, 1, 0.5), opt(760, 0, EASE_CINEMA)),
  finale('finale-title', 'action', 'Typography', 'Wordmark glow', 'On tap, the wordmark swells with light', pulseTo(1.03, 0), opt(900, 0, EASE_CINEMA)),
  finale('finale-target', 'action', 'Tap-triggered', 'Emblem pulse', 'On tap, the emblem pulses to launch the landing page', pulseTo(1.14, 0), opt(560, 0, EASE_OUT)),
  finale('finale-stage', 'exit', 'Final transition', 'Stage open to landing', 'The final stage pushes forward and dissolves into the landing page', zoomOut(1.08, 0), opt(700, 0, EASE_CINEMA)),
]

export const INTRO_MOTION_SEEDS_B: MotionSeed[] = [
  ...watchSeeds,
  ...identitySeeds,
  ...communitySeeds,
  ...ecosystemSeeds,
  ...finaleSeeds,
]
