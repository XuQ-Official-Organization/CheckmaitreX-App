import { defineMotion } from './motionDsl.ts'
import type {
  MotionExperience,
  MotionSeed,
  MotionSpec,
} from './motionTypes.ts'
import { INTRO_MOTION_SEEDS } from './introMotion.ts'
import { LANDING_MOTION_SEEDS } from './landingMotion.ts'

function assignIds(
  experience: MotionExperience,
  prefix: string,
  seeds: MotionSeed[],
): MotionSpec[] {
  return seeds.map((seed, index) =>
    defineMotion(experience, {
      ...seed,
      id: `${prefix}-${String(index + 1).padStart(3, '0')}`,
    }),
  )
}

/** Intro catalog: INTRO-001 … in scene order. */
export const INTRO_MOTION: MotionSpec[] = assignIds(
  'intro',
  'INTRO',
  INTRO_MOTION_SEEDS,
)

/** Landing catalog: LANDING-001 … in page order. */
export const LANDING_MOTION: MotionSpec[] = assignIds(
  'landing',
  'LANDING',
  LANDING_MOTION_SEEDS,
)

export const ALL_MOTION: MotionSpec[] = [...INTRO_MOTION, ...LANDING_MOTION]

const scopeIndex = new Map<string, MotionSpec[]>()

for (const spec of ALL_MOTION) {
  const key = `${spec.experience}:${spec.scope}`
  const bucket = scopeIndex.get(key)
  if (bucket) {
    bucket.push(spec)
  } else {
    scopeIndex.set(key, [spec])
  }
}

/** Specs for one MotionScope, in catalog order. */
export function getScopeMotion(
  experience: MotionExperience,
  scope: string,
): MotionSpec[] {
  return scopeIndex.get(`${experience}:${scope}`) ?? []
}
