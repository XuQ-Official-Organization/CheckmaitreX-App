import type { MotionSeed } from './motionTypes.ts'
import { EASE_CINEMA, EASE_OUT, EASE_SOFT } from './motionTypes.ts'
import {
  breathe,
  drift,
  fade,
  flash,
  focusGlow,
  glowLoop,
  grow,
  lift,
  opt,
  pop,
  pulseScale,
  rise,
  seedFactory,
  slideX,
  spin,
  spinLoop,
  stretchX,
  stretchY,
  sweepY,
  tilt,
} from './patterns.ts'

/* ------------------------------------------------------------------ */
/* LEARN                                                               */
/* ------------------------------------------------------------------ */

const learn = seedFactory('landing-learn', 'Section 04 · Learn')

const learnSeeds: MotionSeed[] = [
  learn('learn-overline', 'viewport', 'Typography', 'Learn overline slide', 'The learn overline slides in from the left', slideX(-20, 3, 0), opt(620, 55, EASE_OUT)),
  learn('learn-title', 'viewport', 'Typography', 'Learn title rise', 'The learn headline rises into place', rise(36, 10), opt(900, 130, EASE_CINEMA)),
  learn('learn-lead', 'viewport', 'Typography', 'Learn lead rise', 'The learn lead paragraph rises after the headline', rise(21, 3), opt(770, 230, EASE_OUT)),
  learn('learn-path', 'viewport', 'Product demonstration', 'Learning path draw-in', 'The learning path segments fade in from top to bottom', fade(0, 0.9), opt(900, 520, EASE_OUT, 70)),
  learn('learn-step', 'viewport', 'Glass surface', 'Learning steps slide in', 'The three learning steps slide in from the left in sequence', slideX(-26, 3, 0), opt(700, 320, EASE_OUT, 90)),
  learn('learn-progress-ring', 'viewport', 'Product demonstration', 'Progress ring swing-in', 'The lesson progress ring swings into place', pop(0.55, -30, 4), opt(860, 620, EASE_CINEMA)),
  learn('learn-dict', 'viewport', 'Glass surface', 'Dictionary block rise', 'The chess dictionary block rises into place', rise(18), opt(720, 700, EASE_OUT)),
  learn('learn-dict-tile', 'viewport', 'Product demonstration', 'Dictionary tiles pop', 'The dictionary term tiles pop in one after another', pop(0.6, 0, 3), opt(620, 760, EASE_OUT, 70)),
  learn('learn-board-panel', 'viewport', 'Glass surface', 'Lesson board panel slide', 'The interactive lesson panel slides in from the right', slideX(34, 5, 1.5), opt(860, 240, EASE_CINEMA)),
  learn('learn-board-glow', 'viewport', 'Lighting', 'Lesson board glow fade', 'The glow behind the lesson board fades in', fade(0, 1), opt(1000, 340, EASE_OUT)),
  learn('learn-tab', 'viewport', 'Product demonstration', 'Opening tabs rise', 'The opening tab buttons rise in sequence', rise(12), opt(560, 420, EASE_OUT, 50)),
  learn('learn-board', 'viewport', 'Chessboard transformation', 'Lesson board tilt-in', 'The lesson board scales and tilts into place', pop(0.78, 4, 6), opt(1000, 400, EASE_CINEMA)),
  learn('learn-opening-name', 'viewport', 'Typography', 'Opening name rise', 'The opening name rises beside the board', rise(16, 3), opt(720, 560, EASE_OUT)),
  learn('learn-moves', 'viewport', 'Product demonstration', 'Move chips pop', 'The opening move chips pop in one after another', pop(0.7, -6, 2), opt(640, 620, EASE_OUT, 60)),
  learn('learn-idea', 'viewport', 'Typography', 'Idea note rise', 'The key-idea note rises under the moves', rise(12, 2), opt(700, 680, EASE_OUT)),
  learn('learn-puzzle', 'viewport', 'Glass surface', 'Puzzle card rise', 'The daily puzzle card lifts into view', rise(22, 4), opt(800, 720, EASE_OUT)),
  learn('learn-puzzle-glow', 'viewport', 'Lighting', 'Puzzle glow fade', 'The warm glow on the puzzle card fades in', fade(0, 1), opt(900, 780, EASE_OUT)),
  learn('learn-puzzle-button', 'viewport', 'Micro-interaction', 'Reveal button pop', 'The reveal-answer button pops in at the end of the card', pop(0.85, 0, 3), opt(640, 800, EASE_CINEMA)),
  learn('learn-note', 'viewport', 'Typography', 'Learn note fade', 'The section preview note fades in at the bottom', fade(0, 1), opt(860, 860, EASE_OUT)),
  learn('learn-board-glow', 'loop', 'Lighting', 'Lesson board glow breathe', 'The glow behind the lesson board swells and relaxes', breathe(1.1, 0.5, 0.95), opt(4800, 0, EASE_SOFT)),
  learn('learn-progress-ring', 'loop', 'Product demonstration', 'Progress ring pulse', 'The progress ring pulses softly to mark steady progress', glowLoop(0.8, 1), opt(2600, 0, EASE_SOFT)),
  learn('learn-puzzle-glow', 'loop', 'Lighting', 'Puzzle glow shimmer', 'The puzzle glow shimmers around the card', glowLoop(0.4, 0.9), opt(3000, 0, EASE_SOFT)),
  learn('learn-path', 'loop', 'Product demonstration', 'Learning path glow', 'The learning path glows and relaxes along the list', glowLoop(0.5, 1), opt(2400, 0, EASE_SOFT)),
  learn('learn-step', 'hover', 'Hover', 'Step hover lift', 'Hovering a learning step lifts it slightly', lift(2, 1.02), opt(280, 0, EASE_OUT)),
  learn('learn-dict-tile', 'hover', 'Hover', 'Dictionary tile hover', 'Hovering a dictionary tile lifts and enlarges it', lift(2, 1.05), opt(260, 0, EASE_OUT)),
  learn('learn-tab', 'hover', 'Hover', 'Opening tab hover lift', 'Hovering an opening tab lifts it', lift(2, 1.05), opt(240, 0, EASE_OUT)),
  learn('learn-board-panel', 'hover', 'Hover', 'Lesson panel hover tilt', 'Hovering the lesson panel tilts it a fraction', tilt(-1, 3, 1.01), opt(520, 0, EASE_CINEMA)),
  learn('learn-puzzle', 'hover', 'Hover', 'Puzzle card hover lift', 'Hovering the puzzle card lifts it', lift(3, 1.01), opt(300, 0, EASE_OUT)),
  learn('learn-puzzle-button', 'hover', 'Hover', 'Reveal button hover lift', 'Hovering the reveal button lifts it', lift(2, 1.045), opt(300, 0, EASE_OUT)),
  learn('learn-tab', 'focus', 'Focus', 'Opening tab focus glow', 'Keyboard focus adds a gold glow to the opening tab', focusGlow(1.04, 10, 0.45), opt(240, 0, EASE_OUT)),
  learn('learn-puzzle-button', 'focus', 'Focus', 'Reveal button focus glow', 'Keyboard focus adds a gold halo around the reveal button', focusGlow(1.04, 14, 0.5), opt(280, 0, EASE_OUT)),
]

/* ------------------------------------------------------------------ */
/* WATCH                                                               */
/* ------------------------------------------------------------------ */

const watch = seedFactory('landing-watch', 'Section 05 · Watch')

const watchSeeds: MotionSeed[] = [
  watch('watch-overline', 'viewport', 'Typography', 'Watch overline slide', 'The watch overline slides in from the left', slideX(-16, 4, 0), opt(590, 65, EASE_OUT)),
  watch('watch-title', 'viewport', 'Typography', 'Watch title rise', 'The watch headline rises into place', rise(33, 11), opt(870, 125, EASE_CINEMA)),
  watch('watch-lead', 'viewport', 'Typography', 'Watch lead rise', 'The watch lead paragraph rises after the headline', rise(19, 4), opt(750, 215, EASE_OUT)),
  watch('watch-featured', 'viewport', 'Glass surface', 'Featured card settle', 'The featured media card scales into place', pop(0.92, 0, 7), opt(980, 260, EASE_CINEMA)),
  watch('watch-featured-glow', 'viewport', 'Lighting', 'Featured glow fade', 'The warm glow on the featured card fades in', fade(0, 1), opt(1100, 300, EASE_OUT)),
  watch('watch-scan', 'viewport', 'Lighting', 'Featured scan fade', 'The horizontal scan line fades into the featured card', fade(0, 0.8), opt(800, 420, EASE_OUT)),
  watch('watch-featured-pattern', 'viewport', 'Media preview', 'Pattern reveal', 'The geometric pattern behind the featured piece reveals itself', fade(0, 0.9), opt(1000, 360, EASE_OUT)),
  watch('watch-ring', 'viewport', 'Media preview', 'Broadcast rings turn in', 'The two broadcast rings rotate into place in sequence', spin(70, 0.55), opt(1000, 440, EASE_CINEMA, 140)),
  watch('watch-featured-badge', 'viewport', 'Micro-interaction', 'Featured badge pop', 'The featured badge pops in on the card corner', pop(0.7, -10, 3), opt(640, 520, EASE_CINEMA)),
  watch('watch-featured-title', 'viewport', 'Typography', 'Featured title rise', 'The featured title rises into the card copy block', rise(22, 5), opt(760, 560, EASE_OUT)),
  watch('watch-featured-blurb', 'viewport', 'Typography', 'Featured blurb rise', 'The featured blurb follows the title', rise(16, 3), opt(700, 640, EASE_OUT)),
  watch('watch-featured-meta', 'viewport', 'Typography', 'Featured meta fade', 'The featured meta line fades in below the blurb', fade(0, 1), opt(700, 700, EASE_OUT)),
  watch('watch-tab', 'viewport', 'Product demonstration', 'Media tabs rise', 'The media tab buttons rise in sequence', rise(12), opt(560, 660, EASE_OUT, 60)),
  watch('watch-card', 'viewport', 'Glass surface', 'Media cards slide in', 'The media preview cards slide in from the right one by one', slideX(28, 3, 1), opt(680, 600, EASE_CINEMA, 90)),
  watch('watch-ticker', 'viewport', 'Media preview', 'Ticker rise', 'The live ticker rises in under the cards', rise(10), opt(740, 760, EASE_OUT)),
  watch('watch-eq-bar', 'viewport', 'Media preview', 'Equalizer bars grow', 'The equalizer bars grow up from the baseline in sequence', stretchY(0.15), opt(640, 740, EASE_CINEMA, 70)),
  watch('watch-note', 'viewport', 'Typography', 'Watch note fade', 'The section preview note fades in at the bottom', fade(0, 1), opt(860, 840, EASE_OUT)),
  watch('watch-featured-glow', 'loop', 'Lighting', 'Featured glow breathe', 'The glow on the featured card swells and relaxes', breathe(1.12, 0.55, 0.95), opt(5000, 0, EASE_SOFT)),
  watch('watch-scan', 'loop', 'Lighting', 'Featured scan travel', 'The scan line travels down and back across the featured art', sweepY(150, 0.8), opt(4200, 0, EASE_SOFT)),
  watch('watch-featured-pattern', 'loop', 'Media preview', 'Pattern rotation', 'The geometric pattern turns in a very slow circle', spinLoop(360), opt(64000, 0, 'linear')),
  watch('watch-ring', 'loop', 'Media preview', 'Broadcast rings orbit', 'The broadcast rings orbit the central piece', spinLoop(360), opt(22000, 0, 'linear')),
  watch('watch-eq-bar', 'loop', 'Media preview', 'Equalizer pulse', 'The equalizer bars bounce as if audio is playing', pulseScale(1, 1.45), opt(1300, 0, EASE_SOFT, 90)),
  watch('watch-ticker', 'loop', 'Media preview', 'Ticker drift', 'The live ticker drifts gently side to side', drift(-14, 0, 0.95, 0.5), opt(3200, 0, EASE_SOFT)),
  watch('watch-featured-badge', 'loop', 'Micro-interaction', 'Badge glow pulse', 'The featured badge glows and relaxes', glowLoop(0.7, 1), opt(2600, 0, EASE_SOFT)),
  watch('watch-card', 'hover', 'Hover', 'Media card hover lift', 'Hovering a media preview card lifts it', lift(3, 1.022), opt(300, 0, EASE_OUT)),
  watch('watch-tab', 'hover', 'Hover', 'Media tab hover lift', 'Hovering a media tab lifts it', lift(2, 1.055), opt(240, 0, EASE_OUT)),
  watch('watch-featured', 'hover', 'Hover', 'Featured card hover tilt', 'Hovering the featured card tilts it very slightly', tilt(-0.8, 2, 1.01), opt(520, 0, EASE_CINEMA)),
  watch('watch-featured-badge', 'hover', 'Hover', 'Featured badge gleam', 'Hovering the featured badge makes it gleam', flash(0.78, 1), opt(320, 0, EASE_OUT)),
  watch('watch-ticker', 'hover', 'Hover', 'Ticker hover shift', 'Hovering the live ticker nudges it sideways', lift(1, 1.01), opt(280, 0, EASE_OUT)),
  watch('watch-tab', 'focus', 'Focus', 'Media tab focus glow', 'Keyboard focus adds a gold glow to the media tab', focusGlow(1.04, 11, 0.45), opt(250, 0, EASE_OUT)),
]

/* ------------------------------------------------------------------ */
/* PLAYER IDENTITY                                                     */
/* ------------------------------------------------------------------ */

const identity = seedFactory('landing-identity', 'Section 06 · Player Identity')

const identitySeeds: MotionSeed[] = [
  identity('identity-overline', 'viewport', 'Typography', 'Identity overline slide', 'The identity overline slides in from the left', slideX(-19, 3, 0), opt(610, 58, EASE_OUT)),
  identity('identity-title', 'viewport', 'Typography', 'Identity title rise', 'The identity headline rises into place', rise(35, 9), opt(885, 118, EASE_CINEMA)),
  identity('identity-lead', 'viewport', 'Typography', 'Identity lead rise', 'The identity lead paragraph rises after the headline', rise(20, 4), opt(765, 225, EASE_OUT)),
  identity('identity-glow', 'viewport', 'Lighting', 'Identity glow fade', 'The warm glow behind the profile fades in', fade(0, 1), opt(1200, 160, EASE_OUT)),
  identity('identity-card', 'viewport', 'Glass surface', 'Profile card settle', 'The sample profile card scales into place', pop(0.94, 0, 7), opt(960, 260, EASE_CINEMA)),
  identity('identity-scan', 'viewport', 'Lighting', 'Card scan fade', 'The slow scanning light on the profile card fades in', fade(0, 0.8), opt(900, 380, EASE_OUT)),
  identity('identity-crest', 'viewport', 'Logo & branding', 'Crest emblem swing-in', 'The profile crest swings into place', pop(0.35, -50, 4), opt(900, 420, EASE_CINEMA)),
  identity('identity-halo', 'viewport', 'Profile & achievement', 'Crest halo turn-in', 'The halo around the crest turns open', spin(80, 0.5), opt(1000, 480, EASE_CINEMA)),
  identity('identity-name', 'viewport', 'Typography', 'Player name rise', 'The sample player name rises beside the crest', rise(16, 3), opt(680, 520, EASE_OUT)),
  identity('identity-tier', 'viewport', 'Profile & achievement', 'Tier badge pop', 'The tier badge pops in under the name', pop(0.7, 8), opt(620, 580, EASE_CINEMA)),
  identity('identity-rating-bar', 'viewport', 'Profile & achievement', 'Rating bars extend', 'The rating bars extend from the left in sequence', stretchX(0.1), opt(880, 620, EASE_CINEMA, 90)),
  identity('identity-medal', 'viewport', 'Profile & achievement', 'Medal row pop', 'The achievement medals pop in one after another', pop(0.55, 0, 3), opt(640, 640, EASE_OUT, 80)),
  identity('identity-history', 'viewport', 'Profile & achievement', 'History rows slide', 'The recent game rows slide in from the left', slideX(-22, 3, 0), opt(700, 600, EASE_OUT, 100)),
  identity('identity-ring', 'viewport', 'Profile & achievement', 'Progress ring swing-in', 'The progress ring swings into place', pop(0.55, -30, 3), opt(840, 660, EASE_CINEMA)),
  identity('identity-progress-glow', 'viewport', 'Lighting', 'Progress glint spin', 'The glint on the progress ring spins into place', spin(100, 0.4), opt(860, 720, EASE_CINEMA)),
  identity('identity-badge', 'viewport', 'Profile & achievement', 'Stat badges pop', 'The side stat badges pop in sequence', pop(0.6, -8), opt(620, 720, EASE_OUT, 80)),
  identity('identity-note', 'viewport', 'Typography', 'Identity note fade', 'The sample-data note fades in at the bottom', fade(0, 1), opt(860, 800, EASE_OUT)),
  identity('identity-glow', 'loop', 'Lighting', 'Identity glow breathe', 'The backdrop glow swells and relaxes', breathe(1.1, 0.55, 0.95), opt(5400, 0, EASE_SOFT)),
  identity('identity-scan', 'loop', 'Lighting', 'Card scan travel', 'The scan light travels down and back across the profile card', sweepY(180, 0.7), opt(4600, 0, EASE_SOFT)),
  identity('identity-halo', 'loop', 'Profile & achievement', 'Crest halo orbit', 'The crest halo keeps turning around the emblem', spinLoop(360), opt(8800, 0, 'linear')),
  identity('identity-ring', 'loop', 'Profile & achievement', 'Progress ring pulse', 'The progress ring breathes around the completion arc', glowLoop(0.86, 1), opt(2800, 0, EASE_SOFT)),
  identity('identity-progress-glow', 'loop', 'Lighting', 'Progress glint orbit', 'The progress glint circles the ring', spinLoop(360), opt(6000, 0, 'linear')),
  identity('identity-badge', 'loop', 'Profile & achievement', 'Stat badge glow', 'The stat badges glow softly in alternating sequence', glowLoop(0.75, 1), opt(2400, 0, EASE_SOFT, 120)),
  identity('identity-card', 'hover', 'Hover', 'Profile card hover tilt', 'Hovering the profile card tilts it a fraction', tilt(-0.8, 3, 1.006), opt(560, 0, EASE_CINEMA)),
  identity('identity-medal', 'hover', 'Hover', 'Medal hover lift', 'Hovering a medal lifts and enlarges it', lift(3, 1.08), opt(260, 0, EASE_OUT)),
  identity('identity-rating-bar', 'hover', 'Hover', 'Rating bar hover growth', 'Hovering a rating bar lets it grow slightly', grow(1.04), opt(260, 0, EASE_OUT)),
  identity('identity-badge', 'hover', 'Hover', 'Stat badge hover lift', 'Hovering a stat badge lifts it', lift(2, 1.06), opt(240, 0, EASE_OUT)),
  identity('identity-crest', 'hover', 'Hover', 'Crest hover growth', 'Hovering the crest enlarges the emblem', grow(1.06), opt(320, 0, EASE_OUT)),
  identity('identity-history', 'hover', 'Hover', 'History row hover lift', 'Hovering a game history row lifts it', lift(2, 1.015), opt(280, 0, EASE_OUT)),
]

/* ------------------------------------------------------------------ */
/* COMMUNITY                                                           */
/* ------------------------------------------------------------------ */

const community = seedFactory('landing-community', 'Section 07 · Community')

const communitySeeds: MotionSeed[] = [
  community('community-overline', 'viewport', 'Typography', 'Community overline slide', 'The community overline slides in from the left', slideX(-17, 3, 0), opt(605, 62, EASE_OUT)),
  community('community-title', 'viewport', 'Typography', 'Community title rise', 'The community headline rises into place', rise(34, 9), opt(890, 122, EASE_CINEMA)),
  community('community-lead', 'viewport', 'Typography', 'Community lead rise', 'The community lead paragraph rises after the headline', rise(22, 3), opt(760, 220, EASE_OUT)),
  community('community-center', 'viewport', 'Community visualization', 'Circle centre swing-in', 'The central community emblem swings into the constellation', pop(0.3, 60, 4), opt(900, 300, EASE_CINEMA)),
  community('community-ring-a', 'viewport', 'Environmental', 'Inner ring turn-in', 'The inner community ring turns into place', spin(60, 0.65), opt(1200, 260, EASE_CINEMA)),
  community('community-ring-b', 'viewport', 'Environmental', 'Outer ring counter turn', 'The dashed outer ring turns the other way into place', spin(-50, 0.7), opt(1300, 340, EASE_CINEMA)),
  community('community-link', 'viewport', 'Community visualization', 'Connections draw in', 'The spokes between centre and member nodes fade in one after another', fade(0, 0.85), opt(950, 460, EASE_OUT, 80)),
  community('community-node', 'viewport', 'Community visualization', 'Member nodes pop', 'The seven member nodes pop in around the constellation', pop(0.35, 0, 3), opt(680, 540, EASE_OUT, 80)),
  community('community-halo', 'viewport', 'Community visualization', 'Centre halo turn-in', 'The halo around the centre turns open', spin(90, 0.5), opt(1000, 420, EASE_CINEMA)),
  community('community-chip', 'viewport', 'Glass surface', 'Interest chips rise', 'The shared-interest chips rise in under the constellation', rise(14), opt(620, 660, EASE_OUT, 70)),
  community('community-club', 'viewport', 'Glass surface', 'Club cards slide in', 'The club preview cards slide in from the right', slideX(26, 3, 1), opt(700, 600, EASE_OUT, 90)),
  community('community-discussion', 'viewport', 'Glass surface', 'Discussion cards slide in', 'The discussion preview cards slide in below the clubs', slideX(24, 3, 1), opt(700, 680, EASE_OUT, 90)),
  community('community-note', 'viewport', 'Typography', 'Community note fade', 'The community concept note fades in at the bottom', fade(0, 1), opt(880, 850, EASE_OUT)),
  community('community-center', 'loop', 'Community visualization', 'Centre breathe', 'The central emblem breathes inside the constellation', breathe(1.08, 0.65, 1), opt(3800, 0, EASE_SOFT)),
  community('community-ring-a', 'loop', 'Environmental', 'Inner ring rotation', 'The inner community ring turns slowly', spinLoop(360), opt(44000, 0, 'linear')),
  community('community-ring-b', 'loop', 'Environmental', 'Outer ring counter-rotation', 'The dashed outer ring turns the opposite way', spinLoop(-360), opt(58000, 0, 'linear')),
  community('community-halo', 'loop', 'Community visualization', 'Centre halo orbit', 'The centre halo circles the emblem', spinLoop(360), opt(8200, 0, 'linear')),
  community('community-node', 'loop', 'Community visualization', 'Member nodes drift', 'The member nodes drift gently to suggest conversation', drift(0, -7, 0.98, 0.55), opt(3300, 0, EASE_SOFT)),
  community('community-link', 'loop', 'Community visualization', 'Spoke pulse', 'The spokes pulse together to show live connections', glowLoop(0.42, 0.9), opt(2800, 0, EASE_SOFT)),
  community('community-node', 'hover', 'Hover', 'Member node hover growth', 'Hovering a member node enlarges it', grow(1.16), opt(260, 0, EASE_OUT)),
  community('community-chip', 'hover', 'Hover', 'Interest chip hover lift', 'Hovering an interest chip lifts and enlarges it', lift(3, 1.06), opt(260, 0, EASE_OUT)),
  community('community-club', 'hover', 'Hover', 'Club card hover lift', 'Hovering a club card lifts it', lift(3, 1.019), opt(310, 0, EASE_OUT)),
  community('community-discussion', 'hover', 'Hover', 'Discussion hover lift', 'Hovering a discussion card lifts it', lift(2, 1.018), opt(280, 0, EASE_OUT)),
  community('community-center', 'hover', 'Hover', 'Centre hover growth', 'Hovering the centre emblem enlarges it', grow(1.09), opt(320, 0, EASE_OUT)),
  community('community-link', 'hover', 'Hover', 'Spoke hover brighten', 'Hovering a spoke brightens it', flash(0.6, 1), opt(300, 0, EASE_OUT)),
]

export const LANDING_MOTION_SEEDS_B: MotionSeed[] = [
  ...learnSeeds,
  ...watchSeeds,
  ...identitySeeds,
  ...communitySeeds,
]
