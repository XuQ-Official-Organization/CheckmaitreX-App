import type {
  MotionExperience,
  MotionInit,
  MotionSpec,
  MotionTrigger,
} from './motionTypes.ts'

const FADE_KEYFRAMES: Keyframe[] = [
  { opacity: 0 },
  { opacity: 1 },
]

const STATIC_TRIGGERS: MotionTrigger[] = ['loop', 'hover', 'focus']

/**
 * Creates a catalog entry with consistent reduced-motion fallbacks.
 * Every spec must map to a `data-motion` target rendered inside a
 * MotionScope with the same experience + scope.
 */
export function defineMotion(
  experience: MotionExperience,
  init: MotionInit,
): MotionSpec {
  const fallbackKeyframes =
    init.trigger === 'exit'
      ? [{ opacity: 1 }, { opacity: 0 }]
      : init.trigger === 'action'
        ? [{ opacity: 0.35 }, { opacity: 1 }]
        : FADE_KEYFRAMES
  const reducedKeyframes = init.reducedKeyframes ?? fallbackKeyframes

  const reduced =
    init.reduced ??
    (STATIC_TRIGGERS.includes(init.trigger)
      ? 'Not started in reduced-motion mode; the element keeps its resting state.'
      : 'Short opacity fade (140 ms) with no transform, filter, or loop.')

  return {
    ...init,
    experience,
    reduced,
    reducedKeyframes,
    options: {
      ...init.options,
      fill: init.options.fill ?? 'both',
    },
  }
}

/** Small helper for two- or three-stop choreography. */
export function motionKeyframes(
  from: Keyframe,
  to: Keyframe,
  mid?: Keyframe,
): Keyframe[] {
  return mid ? [from, mid, to] : [from, to]
}

/** True when a catalog option describes an endless ambient loop. */
export function isLoopSpec(spec: MotionSpec): boolean {
  return spec.trigger === 'loop' || (spec.options.iterations ?? 1) === Infinity
}
