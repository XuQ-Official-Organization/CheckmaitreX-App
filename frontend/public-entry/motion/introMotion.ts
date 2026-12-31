import type { MotionSeed } from './motionTypes.ts'
import { INTRO_MOTION_SEEDS_A, INTRO_MOTION_SEEDS_A2 } from './introMotionA.ts'
import { INTRO_MOTION_SEEDS_B } from './introMotionB.ts'
import { INTRO_MOTION_SEEDS_FIRST } from './introMotionC.ts'
import { buildIntroPolish } from './expansion.ts'

const introBaseSeeds: MotionSeed[] = [
  ...INTRO_MOTION_SEEDS_A,
  ...INTRO_MOTION_SEEDS_FIRST,
  ...INTRO_MOTION_SEEDS_A2,
  ...INTRO_MOTION_SEEDS_B,
]

/** All intro animation seeds, in scene order, plus the secondary polish layer. */
export const INTRO_MOTION_SEEDS: MotionSeed[] = [
  ...introBaseSeeds,
  ...buildIntroPolish(introBaseSeeds),
]
