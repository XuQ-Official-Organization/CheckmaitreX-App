import type { MotionSeed } from './motionTypes.ts'
import { LANDING_MOTION_SEEDS_A } from './landingMotionA.ts'
import { LANDING_MOTION_SEEDS_B } from './landingMotionB.ts'
import { LANDING_MOTION_SEEDS_C } from './landingMotionC.ts'
import { LANDING_MOTION_SEEDS_D } from './landingMotionD.ts'
import { buildLandingPolish } from './expansion.ts'

const landingBaseSeeds: MotionSeed[] = [
  ...LANDING_MOTION_SEEDS_A,
  ...LANDING_MOTION_SEEDS_B,
  ...LANDING_MOTION_SEEDS_C,
  ...LANDING_MOTION_SEEDS_D,
]

/** All landing animation seeds, in page order, plus the secondary hover layer. */
export const LANDING_MOTION_SEEDS: MotionSeed[] = [
  ...landingBaseSeeds,
  ...buildLandingPolish(landingBaseSeeds),
]
