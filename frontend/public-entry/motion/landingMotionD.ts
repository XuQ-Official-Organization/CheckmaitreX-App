import type { MotionSeed } from './motionTypes.ts'
import { EASE_CINEMA, EASE_OUT, EASE_SOFT } from './motionTypes.ts'
import {
  clipDrop,
  clipRise,
  flipInX,
  irisIn,
  maskSlide,
  opt,
  ringHover,
  seedFactory,
  shadowBreathe,
  skewIn,
  springPop,
  tiltInY,
  trackIn,
} from './patterns.ts'

/**
 * Secondary reveal layers for the landing page.
 *
 * These run beside the primary entrance of the same element and animate a
 * different property group (clip-path, type tracking, axis rotation, inner
 * ring, shadow). They add depth without repeating the primary motion shape.
 */

const nav2 = seedFactory('landing-nav', 'Navigation · Secondary layers')
const nav2Seeds: MotionSeed[] = [
  nav2('nav-shell', 'viewport', 'Navigation transition', 'Nav curtain drop', 'The navigation bar unclips from the top edge as it drops in', clipDrop(), opt(840, 160, EASE_CINEMA)),
  nav2('nav-mark', 'loop', 'Logo & branding', 'Mark shadow breathe', 'A soft gold drop-shadow breathes around the brand mark', shadowBreathe(5, 14, 0.46), opt(4100, 0, EASE_SOFT)),
]

const hero2 = seedFactory('landing-hero', 'Section 01 · Hero · Secondary layers')
const hero2Seeds: MotionSeed[] = [
  hero2('hero-title-line-1', 'viewport', 'Typography', 'Title curtain rise', 'The first title line unclips upward as it rises', clipRise(), opt(960, 180, EASE_CINEMA)),
  hero2('hero-title-line-2', 'viewport', 'Typography', 'Gold title tracking settle', 'The gold title line tightens its letter spacing into place', trackIn('0.16em', '-0.01em'), opt(1200, 300, EASE_CINEMA)),
  hero2('hero-cta-register', 'hover', 'Hover', 'Register inner ring', 'Hovering the register button draws a thin gold ring inside it', ringHover(0.55), opt(300, 0, EASE_OUT)),
]

const platform2 = seedFactory('landing-platform', 'Section 02 · Platform · Secondary layers')
const platform2Seeds: MotionSeed[] = [
  platform2('platform-title', 'viewport', 'Typography', 'Platform title spring settle', 'The platform headline springs from a slightly smaller size into place', springPop(0.92), opt(1040, 140, EASE_CINEMA)),
  platform2('platform-overline', 'viewport', 'Typography', 'Platform overline track-in', 'The platform overline tightens from wide tracking to its resting spacing', trackIn('0.34em', '0.22em'), opt(900, 80, EASE_OUT)),
  platform2('platform-core', 'loop', 'Logo & branding', 'Core mark shadow breathe', 'A slow gold drop-shadow pulses behind the core brand mark', shadowBreathe(8, 22, 0.55), opt(4600, 0, EASE_SOFT)),
]

const play2 = seedFactory('landing-play', 'Section 03 · Play · Secondary layers')
const play2Seeds: MotionSeed[] = [
  play2('play-title', 'viewport', 'Typography', 'Play title skew settle', 'The play headline settles from a short skew into an upright stance', skewIn(-3.2), opt(920, 130, EASE_CINEMA)),
  play2('play-demo-board', 'viewport', 'Chessboard transformation', 'Demo board iris reveal', 'The play demo board is revealed through a growing circular iris', irisIn('50% 50%'), opt(1100, 330, EASE_CINEMA)),
  play2('play-feature', 'hover', 'Hover', 'Feature card inner ring', 'Hovering a play feature card draws a thin gold ring inside the card', ringHover(0.4), opt(320, 0, EASE_OUT)),
]

const learn2 = seedFactory('landing-learn', 'Section 04 · Learn · Secondary layers')
const learn2Seeds: MotionSeed[] = [
  learn2('learn-title', 'viewport', 'Typography', 'Learn title iris reveal', 'The learn headline opens through a circular iris from its left edge', irisIn('18% 50%'), opt(1000, 150, EASE_CINEMA)),
  learn2('learn-board', 'viewport', 'Chessboard transformation', 'Study board flip-in', 'The opening study board tips in around its horizontal axis', flipInX(28), opt(1040, 380, EASE_CINEMA)),
]

const watch2 = seedFactory('landing-watch', 'Section 05 · Watch · Secondary layers')
const watch2Seeds: MotionSeed[] = [
  watch2('watch-title', 'viewport', 'Typography', 'Watch title flip-in', 'The watch headline tips in around its horizontal axis', flipInX(30), opt(980, 140, EASE_CINEMA)),
  watch2('watch-featured', 'viewport', 'Glass surface', 'Featured card curtain rise', 'The featured story card unclips upward into view', clipRise(), opt(1000, 240, EASE_CINEMA)),
  watch2('watch-featured', 'hover', 'Hover', 'Featured card inner ring', 'Hovering the featured story card draws a thin gold ring inside it', ringHover(0.42), opt(320, 0, EASE_OUT)),
]

const identity2 = seedFactory('landing-identity', 'Section 06 · Player Identity · Secondary layers')
const identity2Seeds: MotionSeed[] = [
  identity2('identity-title', 'viewport', 'Typography', 'Identity title mask slide', 'The identity headline is revealed by a mask sliding from left to right', maskSlide(), opt(1020, 150, EASE_CINEMA)),
  identity2('identity-crest', 'loop', 'Profile & achievement', 'Crest shadow breathe', 'A soft gold drop-shadow breathes around the player crest', shadowBreathe(8, 20, 0.54), opt(4700, 0, EASE_SOFT)),
]

const community2 = seedFactory('landing-community', 'Section 07 · Community · Secondary layers')
const community2Seeds: MotionSeed[] = [
  community2('community-title', 'viewport', 'Typography', 'Community title curtain rise', 'The community headline unclips upward as it rises', clipRise(), opt(980, 140, EASE_CINEMA)),
  community2('community-club', 'hover', 'Hover', 'Club card inner ring', 'Hovering a club card draws a thin gold ring inside the card', ringHover(0.46), opt(340, 0, EASE_OUT)),
]

const maitronx2 = seedFactory('landing-maitronx', 'Section 08 · MaîtronX · Secondary layers')
const maitronx2Seeds: MotionSeed[] = [
  maitronx2('maitronx-title', 'viewport', 'Typography', 'MaîtronX title axis turn', 'The MaîtronX headline turns in around its vertical axis', tiltInY(22), opt(980, 150, EASE_CINEMA)),
  maitronx2('maitronx-sigil-ring', 'loop', 'Lighting', 'Sigil ring shadow pulse', 'A slow gold drop-shadow pulses around the MaîtronX sigil ring', shadowBreathe(5, 15, 0.55), opt(3600, 0, EASE_SOFT)),
]

const final2 = seedFactory('landing-final', 'Section 09 · Final Call to Action · Secondary layers')
const final2Seeds: MotionSeed[] = [
  final2('cta-title', 'viewport', 'Typography', 'Final title curtain rise', 'The final headline unclips upward into the spotlight', clipRise(), opt(980, 160, EASE_CINEMA)),
  final2('cta-halo', 'loop', 'Lighting', 'Final halo shadow breathe', 'A soft gold drop-shadow breathes around the final halo', shadowBreathe(10, 26, 0.5), opt(4800, 0, EASE_SOFT)),
]

const footer2 = seedFactory('landing-footer', 'Section 10 · Footer · Secondary layers')
const footer2Seeds: MotionSeed[] = [
  footer2('footer-tagline', 'viewport', 'Typography', 'Footer tagline tracking settle', 'The footer tagline tightens its letter spacing into place', trackIn('0.16em', '0.02em'), opt(900, 240, EASE_OUT)),
  footer2('footer-mark', 'loop', 'Logo & branding', 'Footer mark shadow breathe', 'A soft gold drop-shadow breathes around the footer mark', shadowBreathe(6, 15, 0.48), opt(4300, 0, EASE_SOFT)),
]

export const LANDING_MOTION_SEEDS_D: MotionSeed[] = [
  ...nav2Seeds,
  ...hero2Seeds,
  ...platform2Seeds,
  ...play2Seeds,
  ...learn2Seeds,
  ...watch2Seeds,
  ...identity2Seeds,
  ...community2Seeds,
  ...maitronx2Seeds,
  ...final2Seeds,
  ...footer2Seeds,
]
