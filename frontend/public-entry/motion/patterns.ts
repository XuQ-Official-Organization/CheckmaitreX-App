import type {
  MotionOptions,
  MotionSeed,
  MotionTrigger,
} from './motionTypes.ts'
import { EASE_CINEMA } from './motionTypes.ts'

/**
 * Keyframe builders shared by the intro and landing catalogs.
 *
 * Enter / viewport rules use the individual CSS transform properties
 * (`translate`, `scale`, `rotate`). Those compose with any base `transform`
 * an element already has in the stylesheet, so a centred node or tilted board
 * does not jump when the animation is cancelled and the resting style shows.
 */
export type KF = Keyframe[]

const px = (value: number): string => `${value}px`
const deg = (value: number): string => `${value}deg`
const n = (value: number): string => `${value}`

export function opt(
  duration: number,
  delay = 0,
  easing: string = EASE_CINEMA,
  stagger?: number,
): MotionOptions {
  return stagger === undefined
    ? { duration, delay, easing }
    : { duration, delay, easing, stagger }
}

export type SeedFactory = (
  target: string,
  trigger: MotionTrigger,
  category: string,
  name: string,
  behavior: string,
  keyframes: KF,
  options: MotionOptions,
  reduced?: string,
) => MotionSeed

export function seedFactory(scope: string, section: string): SeedFactory {
  return (target, trigger, category, name, behavior, keyframes, options, reduced) => {
    const seed: MotionSeed = {
      scope,
      section,
      target,
      trigger,
      category,
      name,
      behavior,
      keyframes,
      options,
    }
    if (reduced) seed.reduced = reduced
    return seed
  }
}

/* ------------------------------------------------------------------ */
/* Entrances                                                           */
/* ------------------------------------------------------------------ */

/** Fade and rise into place from below. */
export const rise = (y: number, blur = 0, from = 0): KF => [
  { opacity: from, translate: `0 ${px(y)}`, filter: `blur(${px(blur)})` },
  { opacity: 1, translate: '0 0px', filter: 'blur(0px)' },
]

/** Fade and descend from above. */
export const drop = (y: number, blur = 0): KF => [
  { opacity: 0, translate: `0 -${px(y)}`, filter: `blur(${px(blur)})` },
  { opacity: 1, translate: '0 0px', filter: 'blur(0px)' },
]

/** Slide in horizontally with an optional tilt. */
export const slideX = (x: number, blur = 0, tilt = 0, from = 0): KF => [
  { opacity: from, translate: `${px(x)} 0px`, rotate: deg(tilt), filter: `blur(${px(blur)})` },
  { opacity: 1, translate: '0 0px', rotate: '0deg', filter: 'blur(0px)' },
]

/** Scale up from a smaller (or larger) size. */
export const pop = (scale: number, tilt = 0, blur = 0, from = 0): KF => [
  { opacity: from, scale: n(scale), rotate: deg(tilt), filter: `blur(${px(blur)})` },
  { opacity: 1, scale: '1', rotate: '0deg', filter: 'blur(0px)' },
]

/** Unroll horizontally from a compressed state. */
export const stretchX = (sx: number, from = 0): KF => [
  { opacity: from, scale: `${n(sx)} 1` },
  { opacity: 1, scale: '1 1' },
]

/** Unroll vertically from a compressed state. */
export const stretchY = (sy: number, from = 0): KF => [
  { opacity: from, scale: `1 ${n(sy)}` },
  { opacity: 1, scale: '1 1' },
]

/** Pure opacity entrance. */
export const fade = (from = 0, to = 1): KF => [
  { opacity: from },
  { opacity: to },
]

/** Rotate into place while scaling up. */
export const spin = (angle: number, scale = 1, from = 0): KF => [
  { opacity: from, rotate: deg(angle), scale: n(scale) },
  { opacity: 1, rotate: '0deg', scale: '1' },
]

/** Swing in on a pivot with vertical travel. */
export const swing = (angle: number, y = 0, from = 0): KF => [
  { opacity: from, rotate: deg(angle), translate: `0 ${px(y)}` },
  { opacity: 1, rotate: '0deg', translate: '0 0px' },
]

/** Soft focus pull-in: blur clears while the element settles. */
export const blurIn = (blur: number, scale = 1): KF => [
  { opacity: 0, filter: `blur(${px(blur)})`, scale: n(scale) },
  { opacity: 1, filter: 'blur(0px)', scale: '1' },
]

/* ------------------------------------------------------------------ */
/* Persistent loops                                                    */
/* ------------------------------------------------------------------ */

export const glowLoop = (min: number, max: number): KF => [
  { opacity: min },
  { opacity: max },
  { opacity: min },
]

export const breathe = (scale: number, min: number, max: number): KF => [
  { opacity: min, scale: '1' },
  { opacity: max, scale: n(scale) },
  { opacity: min, scale: '1' },
]

export const drift = (x: number, y: number, max: number, min = 0.25): KF => [
  { opacity: min, translate: '0 0px' },
  { opacity: max, translate: `${px(x)} ${px(y)}` },
  { opacity: min, translate: '0 0px' },
]

export const sweepX = (dist: number, peak: number): KF => [
  { translate: `-${px(dist)} 0px`, opacity: 0 },
  { translate: '0px 0px', opacity: peak },
  { translate: `${px(dist)} 0px`, opacity: 0 },
]

export const sweepY = (dist: number, peak: number): KF => [
  { translate: `0 -${px(dist)}`, opacity: 0 },
  { translate: '0px 0px', opacity: peak },
  { translate: `0 ${px(dist)}`, opacity: 0 },
]

export const spinLoop = (angle: number, scale = 1): KF => [
  { rotate: '0deg', scale: '1' },
  { rotate: deg(angle), scale: n(scale) },
]

export const wobble = (angle: number, scale = 1): KF => [
  { rotate: deg(-angle), scale: '1' },
  { rotate: deg(angle), scale: n(scale) },
  { rotate: deg(-angle), scale: '1' },
]

export const pulseScale = (sx: number, sy: number): KF => [
  { scale: '1 1' },
  { scale: `${n(sx)} ${n(sy)}` },
  { scale: '1 1' },
]

export const march = (from: number, to: number): KF => [
  { strokeDashoffset: from },
  { strokeDashoffset: to },
]

/** Expanding ring: starts small and bright, grows and fades, then resets. */
export const ringPulse = (scale: number, peak = 0.85): KF => [
  { scale: '0.72', opacity: peak },
  { scale: n(scale), opacity: 0 },
  { scale: '0.72', opacity: peak },
]

export const floatLoop = (x: number, y: number, tilt = 0, scale = 1): KF => [
  { translate: '0 0px', rotate: '0deg', scale: '1' },
  { translate: `${px(x)} ${px(y)}`, rotate: deg(tilt), scale: n(scale) },
  { translate: '0 0px', rotate: '0deg', scale: '1' },
]

/* ------------------------------------------------------------------ */
/* Action / persistent state changes                                   */
/* ------------------------------------------------------------------ */

export const growX = (from: number, to = 1, fromOpacity = 0.4): KF => [
  { scale: `${n(from)} 1`, opacity: fromOpacity },
  { scale: `${n(to)} 1`, opacity: 1 },
]

export const growY = (from: number, to = 1, fromOpacity = 0.4): KF => [
  { scale: `1 ${n(from)}`, opacity: fromOpacity },
  { scale: `1 ${n(to)}`, opacity: 1 },
]

/** Draw an SVG stroke using pathLength=1 and a dash offset. */
export const draw = (from: number, to = 0): KF => [
  { strokeDashoffset: from },
  { strokeDashoffset: to },
]

export const dropIn = (y: number, tilt = 0): KF => [
  { opacity: 0, translate: `0 -${px(y)}`, rotate: deg(tilt) },
  { opacity: 1, translate: '0 0px', rotate: '0deg' },
]

export const pulseTo = (scale: number, tilt = 0): KF => [
  { scale: '1', rotate: '0deg' },
  { scale: n(scale), rotate: deg(tilt) },
]

export const flare = (scale: number, peak = 0.9): KF => [
  { opacity: 0.25, scale: '0.85' },
  { opacity: peak, scale: n(scale) },
  { opacity: 0, scale: n(scale * 1.08) },
]

export const dim = (level: number): KF => [
  { opacity: 1 },
  { opacity: level },
]

export const flash = (from: number, to = 1): KF => [
  { opacity: from },
  { opacity: to },
]

/* ------------------------------------------------------------------ */
/* Exits                                                               */
/* ------------------------------------------------------------------ */

export const zoomOut = (scale: number, y = 0): KF => [
  { opacity: 1, scale: '1', translate: '0 0px' },
  { opacity: 0, scale: n(scale), translate: `0 ${px(y)}` },
]

export const expandOut = (scale: number): KF => [
  { opacity: 1, scale: '1' },
  { opacity: 0, scale: n(scale) },
]

export const spinOut = (angle: number, scale: number): KF => [
  { opacity: 1, rotate: '0deg', scale: '1' },
  { opacity: 0, rotate: deg(angle), scale: n(scale) },
]

/* ------------------------------------------------------------------ */
/* Hover / focus                                                       */
/* ------------------------------------------------------------------ */

export const lift = (y: number, scale = 1, tilt = 0): KF => [
  { translate: '0 0px', scale: '1', rotate: '0deg' },
  { translate: `0 -${px(y)}`, scale: n(scale), rotate: deg(tilt) },
]

export const press = (scale: number): KF => [
  { scale: '1' },
  { scale: n(scale) },
]

export const grow = (scale: number): KF => [
  { scale: '1' },
  { scale: n(scale) },
]

export const tilt = (angle: number, y = 0, scale = 1): KF => [
  { rotate: '0deg', translate: '0 0px', scale: '1' },
  { rotate: deg(angle), translate: `0 -${px(y)}`, scale: n(scale) },
]

export const glideX = (x: number): KF => [
  { translate: '0 0px' },
  { translate: `${px(x)} 0px` },
]

/** Metallic highlight: brightens and lifts a gold glow around the element. */
export const gleam = (blur: number, alpha: number, brightness = 1.2): KF => [
  { filter: 'brightness(1) drop-shadow(0 0 0px rgba(240, 212, 138, 0))' },
  {
    filter: `brightness(${n(brightness)}) drop-shadow(0 0 ${px(blur)} rgba(240, 212, 138, ${n(alpha)}))`,
  },
]

export const focusGlow = (scale: number, blur: number, alpha: number): KF => [
  { scale: '1', filter: 'brightness(1) drop-shadow(0 0 0px rgba(240, 212, 138, 0))' },
  {
    scale: n(scale),
    filter: `brightness(1.14) drop-shadow(0 0 ${px(blur)} rgba(240, 212, 138, ${n(alpha)}))`,
  },
]

/* ------------------------------------------------------------------ */
/* Secondary reveal layers (clip, type metrics, 3D axis, rings)        */
/* ------------------------------------------------------------------ */

/** Reveal by unclipping from the top edge (curtain drop). */
export const clipDrop = (): KF => [
  { clipPath: 'inset(0 0 100% 0)' },
  { clipPath: 'inset(0 0 0% 0)' },
]

/** Reveal by unclipping from the bottom edge (curtain rise). */
export const clipRise = (): KF => [
  { clipPath: 'inset(100% 0 0 0)' },
  { clipPath: 'inset(0% 0 0 0)' },
]

/** Reveal by sliding a hard mask from left to right. */
export const maskSlide = (): KF => [
  { clipPath: 'inset(0 100% 0 0)' },
  { clipPath: 'inset(0 0% 0 0)' },
]

/** Circular iris reveal anchored to a point. */
export const irisIn = (at = '32% 50%'): KF => [
  { clipPath: `circle(0% at ${at})` },
  { clipPath: `circle(150% at ${at})` },
]

/** Track type in by tightening letter spacing. */
export const trackIn = (from = '0.2em', to = '0em'): KF => [
  { letterSpacing: from },
  { letterSpacing: to },
]

/** Overshooting spring pop with three settling stops. */
export const springPop = (scale: number): KF => [
  { scale: String(scale) },
  { scale: '1.03' },
  { scale: '0.99' },
  { scale: '1' },
]

/** Skew correction entrance. */
export const skewIn = (angle: number): KF => [
  { skewX: deg(angle) },
  { skewX: '0deg' },
]

/** Rotate in around the horizontal axis (card flip-in). */
export const flipInX = (angle: number): KF => [
  { rotate: `x ${deg(angle)}` },
  { rotate: 'x 0deg' },
]

/** Rotate in around the vertical axis. */
export const tiltInY = (angle: number): KF => [
  { rotate: `y ${deg(angle)}` },
  { rotate: 'y 0deg' },
]

/** Gold ring that draws itself inside an element on hover. */
export const ringHover = (alpha = 0.55): KF => [
  { boxShadow: 'inset 0 0 0 0px rgba(240, 212, 138, 0)' },
  { boxShadow: `inset 0 0 0 1.5px rgba(240, 212, 138, ${n(alpha)})` },
]

/** Soft drop-shadow breathing for marks and sigils. */
export const shadowBreathe = (min: number, max: number, peak: number): KF => [
  { filter: `drop-shadow(0 0 ${px(min)} rgba(240, 212, 138, 0.2))` },
  { filter: `drop-shadow(0 0 ${px(max)} rgba(240, 212, 138, ${n(peak)}))` },
  { filter: `drop-shadow(0 0 ${px(min)} rgba(240, 212, 138, 0.2))` },
]
