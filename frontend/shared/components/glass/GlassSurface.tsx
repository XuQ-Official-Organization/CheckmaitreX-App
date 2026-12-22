import type { CSSProperties, HTMLAttributes, ReactNode } from 'react'

export type GlassLevel = 0 | 1 | 2 | 3 | 4

type Props = HTMLAttributes<HTMLDivElement> & {
  level?: GlassLevel
  interactive?: boolean
  children?: ReactNode
  style?: CSSProperties
}

/**
 * Base Liquid Glass surface. Level 0 is transparent (ambient),
 * 1 = standard panel, 2 = elevated card, 3 = floating, 4 = modal.
 */
function GlassSurface({
  level = 1,
  interactive = false,
  className = '',
  children,
  style,
  ...rest
}: Props) {
  const levelClass = level === 0 ? '' : `glass-level-${level}`
  const classes = [
    level === 0 ? '' : 'glass-surface',
    levelClass,
    interactive ? 'glass-interactive' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={classes} style={style} {...rest}>
      {children}
    </div>
  )
}

export default GlassSurface
