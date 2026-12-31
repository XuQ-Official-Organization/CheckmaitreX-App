export type MotionExperience = 'intro' | 'landing'

export type MotionTrigger =
  | 'enter'
  | 'action'
  | 'exit'
  | 'viewport'
  | 'loop'
  | 'hover'
  | 'focus'

export interface MotionOptions {
  duration: number
  delay?: number
  /** Extra delay applied per matched element for staggered choreography. */
  stagger?: number
  easing?: string
  iterations?: number
  direction?: PlaybackDirection
  fill?: FillMode
}

export interface MotionSpec {
  id: string
  name: string
  experience: MotionExperience
  section: string
  category: string
  trigger: MotionTrigger
  scope: string
  target: string
  behavior: string
  reduced: string
  keyframes: Keyframe[]
  options: MotionOptions
  reducedKeyframes: Keyframe[]
}

export interface MotionInit {
  id: string
  name: string
  section: string
  category: string
  trigger: MotionTrigger
  scope: string
  target: string
  behavior: string
  keyframes: Keyframe[]
  options: MotionOptions
  reduced?: string
  reducedKeyframes?: Keyframe[]
}

/** Seed = a catalog entry before the stable ID and reduced-motion defaults are added. */
export type MotionSeed = Omit<MotionInit, 'id'>

export const EASE_CINEMA = 'cubic-bezier(0.16, 1, 0.3, 1)'
export const EASE_OUT = 'cubic-bezier(0.22, 0.61, 0.36, 1)'
export const EASE_IN_OUT = 'cubic-bezier(0.65, 0, 0.35, 1)'
export const EASE_BACK = 'cubic-bezier(0.34, 1.56, 0.64, 1)'
export const EASE_SOFT = 'cubic-bezier(0.4, 0, 0.2, 1)'
