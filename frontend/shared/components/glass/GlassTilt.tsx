import type { ReactNode } from 'react'
import { useTilt } from './useTilt'

type Props = {
  children: ReactNode
  max?: number
  speed?: number
  className?: string
}

export default function GlassTilt({ children, max, speed, className = '' }: Props) {
  const ref = useTilt<HTMLDivElement>({ max, speed })
  return (
    <div ref={ref} className={`glass-tilt ${className}`.trim()}>
      {children}
    </div>
  )
}