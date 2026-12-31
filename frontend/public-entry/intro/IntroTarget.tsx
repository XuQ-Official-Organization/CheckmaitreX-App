import type { CSSProperties, ReactNode, Ref } from 'react'
import type { IntroPhase } from '../motion/MotionScope.tsx'

interface IntroTargetProps {
  children: ReactNode
  label: string
  motion: string
  phase: IntroPhase
  onActivate: () => void
  className?: string
  buttonRef?: Ref<HTMLButtonElement>
  style?: CSSProperties
}

/**
 * The only way to advance an intro scene. A native button with a glow ring;
 * disabled while the scene action/exit choreography plays, which also prevents
 * double-triggering on touch screens.
 */
export default function IntroTarget({
  children,
  label,
  motion,
  phase,
  onActivate,
  className,
  buttonRef,
  style,
}: IntroTargetProps) {
  return (
    <button
      ref={buttonRef}
      type="button"
      className={`cxp-target${className ? ` ${className}` : ''}`}
      data-motion={motion}
      aria-label={label}
      disabled={phase !== 'idle'}
      onClick={onActivate}
      style={style}
    >
      <span className="cxp-target-halo" aria-hidden="true" />
      <span className="cxp-target-content">{children}</span>
    </button>
  )
}
