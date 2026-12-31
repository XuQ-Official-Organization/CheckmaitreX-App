import type { Ref } from 'react'
import type { IntroPhase } from '../../motion/MotionScope.tsx'
import type { IntroSceneMeta } from '../introSequence.ts'

export interface IntroSceneProps {
  phase: IntroPhase
  onActivate: () => void
  targetRef?: Ref<HTMLButtonElement>
  meta: IntroSceneMeta
}
