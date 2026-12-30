import type { CSSProperties, HTMLAttributes, PointerEvent as ReactPointerEvent, ReactNode } from 'react'
import GlassSurface from './GlassSurface'

/**
 * Custom Liquid Glass surface.
 *
 * Replaces the external `simple-liquid-glass` dependency with an in-house
 * CSS glass layer (same DOM structure and prop surface), so the app no
 * longer relies on a third-party glass implementation. All existing
 * objects, positions, presets and accessibility props are preserved.
 */
export type LiquidGlassPreset = 'hero' | 'card' | 'nav' | 'modal'

const PRESET_LEVEL: Record<LiquidGlassPreset, 1 | 2 | 3 | 4> = {
  hero: 2,
  card: 2,
  nav: 3,
  modal: 4,
}

type Props = Omit<HTMLAttributes<HTMLDivElement>, 'onPointerDown' | 'onPointerMove' | 'onPointerUp' | 'onPointerCancel' | 'onPointerLeave'> & {
  preset?: LiquidGlassPreset
  interactive?: boolean
  className?: string
  style?: CSSProperties
  children?: ReactNode
  'aria-label'?: string
  role?: string
  onPointerDown?: (event: ReactPointerEvent<HTMLDivElement>) => void
  onPointerMove?: (event: ReactPointerEvent<HTMLDivElement>) => void
  onPointerUp?: (event: ReactPointerEvent<HTMLDivElement>) => void
  onPointerCancel?: (event: ReactPointerEvent<HTMLDivElement>) => void
  onPointerLeave?: (event: ReactPointerEvent<HTMLDivElement>) => void
}

function LiquidGlassSurface({
  preset = 'card',
  interactive = false,
  className = '',
  style,
  children,
  'aria-label': ariaLabel,
  role,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onPointerLeave,
  ...rest
}: Props) {
  return (
    <GlassSurface
      level={PRESET_LEVEL[preset]}
      interactive={interactive}
      className={className}
      style={style}
      aria-label={ariaLabel}
      role={role}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      onPointerLeave={onPointerLeave}
      {...rest}
    >
      {children}
    </GlassSurface>
  )
}

export default LiquidGlassSurface