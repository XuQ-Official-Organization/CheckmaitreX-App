import { useCallback, useEffect, useRef } from 'react'

export type TiltOptions = {
  max?: number
  speed?: number
  glare?: boolean
}

/**
 * Velocity-aware 3D tilt. Attach the returned handlers to an element ref.
 * Tilt follows the pointer with a spring, and eases back to flat on leave.
 */
export function useTilt<T extends HTMLElement>(options: TiltOptions = {}) {
  const { max = 12, speed = 0.12 } = options
  const ref = useRef<T | null>(null)
  const target = useRef({ x: 0, y: 0 })
  const current = useRef({ x: 0, y: 0 })
  const raf = useRef<number | null>(null)

  const animate = useCallback(() => {
    current.current.x += (target.current.x - current.current.x) * speed
    current.current.y += (target.current.y - current.current.y) * speed
    const el = ref.current
    if (el) {
      el.style.transform = `perspective(900px) rotateX(${current.current.y}deg) rotateY(${current.current.x}deg)`
    }
    if (
      Math.abs(target.current.x - current.current.x) > 0.01 ||
      Math.abs(target.current.y - current.current.y) > 0.01
    ) {
      raf.current = window.requestAnimationFrame(animate)
    } else {
      raf.current = null
    }
  }, [speed])

  const start = useCallback(() => {
    if (raf.current === null) raf.current = window.requestAnimationFrame(animate)
  }, [animate])

  const onPointerMove = useCallback(
    (e: PointerEvent) => {
      const el = ref.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const px = (e.clientX - rect.left) / rect.width - 0.5
      const py = (e.clientY - rect.top) / rect.height - 0.5
      target.current = { x: px * max * 2, y: -py * max * 2 }
      start()
    },
    [max, start],
  )

  const onPointerLeave = useCallback(() => {
    target.current = { x: 0, y: 0 }
    start()
  }, [start])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.transformStyle = 'preserve-3d'
    el.addEventListener('pointermove', onPointerMove)
    el.addEventListener('pointerleave', onPointerLeave)
    return () => {
      el.removeEventListener('pointermove', onPointerMove)
      el.removeEventListener('pointerleave', onPointerLeave)
      if (raf.current !== null) window.cancelAnimationFrame(raf.current)
    }
  }, [onPointerMove, onPointerLeave])

  return ref
}