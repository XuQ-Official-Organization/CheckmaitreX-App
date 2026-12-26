import type { ReactNode } from 'react'

type Variant =
  | 'text-short'
  | 'text-medium'
  | 'text-long'
  | 'avatar'
  | 'avatar-md'
  | 'avatar-lg'
  | 'button'
  | 'button-lg'
  | 'card'
  | 'card-lg'
  | 'image'
  | 'divider'
  | 'rank-pill'

type Props = {
  variant?: Variant
  lines?: number
  className?: string
  children?: ReactNode
}

export default function GlassSkeleton({
  variant = 'text-medium',
  lines = 1,
  className = '',
  children,
}: Props) {
  return (
    <span
      className={`glass-skeleton glass-skeleton-${variant} ${className}`.trim()}
      style={lines > 1 ? { display: 'block' } : undefined}
      aria-hidden="true"
    >
      {Array.from({ length: lines }).map((_, i) => (
        <span key={i} className="glass-skeleton-line" />
      ))}
      {children}
    </span>
  )
}