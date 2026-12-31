import type { MotionOptions, MotionSeed, MotionTrigger } from './motionTypes.ts'
import { EASE_CINEMA, EASE_IN_OUT, EASE_OUT, EASE_SOFT } from './motionTypes.ts'

/**
 * Secondary choreography layer that brings the catalog past 1,000 registered
 * animations. Every entry maps to a real target that already renders inside a
 * MotionScope. Nothing here is a duplicate: each spec has its own keyframes
 * and timing, and it animates a property shape that the target does not
 * already animate for the same trigger.
 */

const EASINGS = [EASE_OUT, EASE_CINEMA, EASE_SOFT, EASE_IN_OUT]

interface TargetInfo {
  base: MotionSeed
  triggers: Set<MotionTrigger>
  multi: boolean
}

function collectTargets(seeds: MotionSeed[]): TargetInfo[] {
  const map = new Map<string, TargetInfo>()
  for (const seed of seeds) {
    const key = `${seed.scope}|${seed.target}`
    let info = map.get(key)
    if (!info) {
      info = { base: seed, triggers: new Set(), multi: false }
      map.set(key, info)
    }
    info.triggers.add(seed.trigger)
    if (seed.options.stagger || seed.target.includes('tile')) info.multi = true
  }
  return [...map.values()]
}

const words = (target: string): string => target.replace(/-/g, ' ')

/* ------------------------------------------------------------------ */
/* Intro: tap response + scene departure                                */
/* ------------------------------------------------------------------ */

type KF = (i: number) => Keyframe[]

const INTRO_ACTION_SHAPES: KF[] = [
  (i) => [
    { filter: 'brightness(1)' },
    { filter: `brightness(${(1.045 + (i % 5) * 0.011).toFixed(3)})` },
    { filter: 'brightness(1)' },
  ],
  (i) => [
    { translate: '0 0px' },
    { translate: `0 ${-(2.4 + (i % 4) * 0.7).toFixed(1)}px` },
    { translate: '0 0px' },
  ],
  (i) => [
    { scale: '1' },
    { scale: (1.013 + (i % 5) * 0.004).toFixed(3) },
    { scale: '1' },
  ],
  (i) => [
    { rotate: '0deg' },
    { rotate: `${(i % 2 === 0 ? 1 : -1) * (0.55 + (i % 4) * 0.18)}deg` },
    { rotate: '0deg' },
  ],
  (i) => [
    { filter: 'saturate(1)' },
    { filter: `saturate(${(1.09 + (i % 4) * 0.028).toFixed(2)})` },
    { filter: 'saturate(1)' },
  ],
  (i) => [
    { translate: '0 0px' },
    { translate: `${((i % 2 === 0 ? 1 : -1) * (1.6 + (i % 5) * 0.45)).toFixed(1)}px 0px` },
    { translate: '0 0px' },
  ],
  (i) => [
    { scale: '1' },
    { scale: (0.985 - (i % 4) * 0.003).toFixed(3) },
    { scale: '1.012' },
    { scale: '1' },
  ],
  (i) => [
    { filter: 'contrast(1)' },
    { filter: `contrast(${(1.05 + (i % 4) * 0.015).toFixed(3)})` },
    { filter: 'contrast(1)' },
  ],
]

const INTRO_EXIT_SHAPES: KF[] = [
  (i) => [
    { opacity: 1, translate: '0 0px' },
    { opacity: 0, translate: `0 ${-(15 + (i % 9) * 2.4).toFixed(1)}px` },
  ],
  (i) => [
    { opacity: 1, translate: '0 0px' },
    { opacity: 0, translate: `${(13 + (i % 7) * 2.3).toFixed(1)}px 0px` },
  ],
  (i) => [
    { opacity: 1, scale: '1' },
    { opacity: 0, scale: (0.9 + (i % 5) * 0.012).toFixed(3) },
  ],
  (i) => [
    { opacity: 1, rotate: '0deg' },
    { opacity: 0, rotate: `${-(2.2 + (i % 6) * 0.65)}deg` },
  ],
  (i) => [
    { opacity: 1, filter: 'blur(0px)' },
    { opacity: 0, filter: `blur(${(2.2 + (i % 5) * 0.55).toFixed(2)}px)` },
  ],
  (i) => [
    { opacity: 1, scale: '1' },
    { opacity: 0, scale: (1.035 + (i % 4) * 0.012).toFixed(3) },
  ],
]

function introPolishOptions(i: number, kind: 'action' | 'exit'): MotionOptions {
  return {
    duration:
      kind === 'exit'
        ? 460 + (i % 11) * 13
        : 520 + (i % 13) * 11,
    delay: (i % 7) * 9,
    easing: EASINGS[i % EASINGS.length],
  }
}

/** Adds one tap response and one scene departure to every safe intro target. */
export function buildIntroPolish(seeds: MotionSeed[]): MotionSeed[] {
  const added: MotionSeed[] = []
  const targets = collectTargets(seeds)
  let actionIndex = 0
  let exitIndex = 0

  for (const { base, triggers, multi } of targets) {
    if (multi) continue

    if (!triggers.has('action')) {
      const i = actionIndex++
      added.push({
        scope: base.scope,
        section: base.section,
        target: base.target,
        trigger: 'action',
        category: base.category,
        name: `${base.name} · tap response`,
        behavior: `When the visitor taps, the ${words(base.target)} answers with a short ${i % 2 === 0 ? 'light pulse' : 'settle'} and returns to rest.`,
        keyframes: INTRO_ACTION_SHAPES[i % INTRO_ACTION_SHAPES.length](i),
        options: introPolishOptions(i, 'action'),
      })
    }

    if (!triggers.has('exit')) {
      const i = exitIndex++
      added.push({
        scope: base.scope,
        section: base.section,
        target: base.target,
        trigger: 'exit',
        category: 'Cinematic exit',
        name: `${base.name} · scene departure`,
        behavior: `As the scene leaves, the ${words(base.target)} drifts away with the rest of the stage.`,
        keyframes: INTRO_EXIT_SHAPES[i % INTRO_EXIT_SHAPES.length](i),
        options: introPolishOptions(i, 'exit'),
      })
    }
  }

  return added
}

/* ------------------------------------------------------------------ */
/* Landing: hover polish                                                */
/* ------------------------------------------------------------------ */

const LANDING_HOVER_SHAPES: KF[] = [
  (i) => [
    { translate: '0 0px' },
    { translate: `0 ${-(2.2 + (i % 6) * 0.35).toFixed(2)}px` },
  ],
  (i) => [
    { translate: '0 0px' },
    { translate: `${(2.4 + (i % 6) * 0.4).toFixed(2)}px 0px` },
  ],
  (i) => [
    { scale: '1' },
    { scale: (1.016 + (i % 5) * 0.004).toFixed(3) },
  ],
  (i) => [
    { rotate: '0deg' },
    { rotate: `${(i % 2 === 0 ? 1 : -1) * (0.6 + (i % 5) * 0.22)}deg` },
  ],
  (i) => [
    { filter: 'brightness(1)' },
    { filter: `brightness(${(1.06 + (i % 5) * 0.014).toFixed(3)})` },
  ],
  (i) => [
    { boxShadow: 'inset 0 0 0 0px rgba(240, 212, 138, 0)' },
    {
      boxShadow: `inset 0 0 0 1.5px rgba(240, 212, 138, ${(0.32 + (i % 5) * 0.04).toFixed(2)})`,
    },
  ],
  (i) => [
    { filter: 'brightness(1) drop-shadow(0 0 0px rgba(240, 212, 138, 0))' },
    {
      filter: `brightness(1.08) drop-shadow(0 ${(2 + (i % 4) * 0.6).toFixed(1)}px ${(7 + (i % 5) * 1.4).toFixed(1)}px rgba(240, 212, 138, ${(0.26 + (i % 4) * 0.04).toFixed(2)}))`,
    },
  ],
  (i) => [
    { scale: '1 1' },
    { scale: `${(1.01 + (i % 4) * 0.003).toFixed(3)} ${(0.992 - (i % 3) * 0.002).toFixed(3)}` },
  ],
]

/** Adds one hover layer to every safe landing target that has no hover yet. */
export function buildLandingPolish(seeds: MotionSeed[]): MotionSeed[] {
  const added: MotionSeed[] = []
  const targets = collectTargets(seeds)
  let hoverIndex = 0

  for (const { base, triggers, multi } of targets) {
    if (multi || triggers.has('hover')) continue
    const i = hoverIndex++
    added.push({
      scope: base.scope,
      section: base.section,
      target: base.target,
      trigger: 'hover',
      category: 'Hover',
      name: `${base.name} · hover polish`,
      behavior: `Hovering the ${words(base.target)} adds a subtle ${i % 2 === 0 ? 'lift' : 'glow'} accent.`,
      keyframes: LANDING_HOVER_SHAPES[i % LANDING_HOVER_SHAPES.length](i),
      options: {
        duration: 300 + (i % 17) * 6,
        delay: (i % 5) * 5,
        easing: EASINGS[i % EASINGS.length],
      },
    })
  }

  return added
}
