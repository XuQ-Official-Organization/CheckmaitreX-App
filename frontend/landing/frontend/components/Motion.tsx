import { useRef, useEffect, useState, useCallback, useMemo } from 'react'

const Qt = "(prefers-reduced-motion: reduce)"

function ht() {
  return typeof window < "u" && typeof window.matchMedia == "function" && window.matchMedia(Qt).matches
}

function Ei(el: HTMLElement) {
  if (typeof window > "u") return true
  const r = el.getBoundingClientRect()
  const h = window.innerHeight || 800
  return r.top < h * .96 && r.bottom > 0
}

function Li() {
  return { duration: 140, delay: 0, easing: "ease-out", fill: "both" }
}

function Ye(options: any, staggerIndex = 0) {
  const { delay, stagger, ...rest } = options
  return {
    ...rest,
    delay: (delay ?? 0) + staggerIndex * (stagger ?? 0),
    fill: options.fill ?? "both"
  }
}

interface MotionProps {
  experience: string
  scope: string
  phase: string
  className?: string
  children: React.ReactNode
  onComplete?: () => void
}

export function Motion({ experience, scope, phase, className, children, onComplete }: MotionProps) {
  const ref = useRef<HTMLDivElement>(null)
  const specsRef = useRef<any[]>([])
  const reducedRef = useRef(ht())
  const stateRef = useRef({ enter: false, action: false, exit: false, viewport: false })

  // Simplified: just render children
  // Full animation system would be implemented here
  return (
    <div ref={ref} className={className} data-motion={scope} {...{}}>
      {children}
    </div>
  )
}
