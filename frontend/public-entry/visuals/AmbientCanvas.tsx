import { useEffect, useRef } from 'react'

interface AmbientCanvasProps {
  className?: string
  density?: number
  /** Slower drift for intro scenes; slightly faster for the landing hero. */
  speed?: number
}

interface Ember {
  x: number
  y: number
  radius: number
  drift: number
  rise: number
  phase: number
  alpha: number
  warm: boolean
}

const MAX_DPR = 1.5

/**
 * Lightweight canvas embers used as an ambient layer.
 * - caps DPR at 1.5 and particle count (default 32)
 * - draws a single static frame with prefers-reduced-motion
 * - pauses while the document is hidden and cleans up on unmount
 */
export default function AmbientCanvas({
  className,
  density = 32,
  speed = 1,
}: AmbientCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const context = canvas.getContext('2d')
    if (!context) return

    const host = canvas.parentElement
    if (!host) return

    const reduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let width = 0
    let height = 0
    let dpr = 1
    let frame = 0
    let active = true
    const count = Math.max(8, Math.min(density, 48))

    const embers: Ember[] = Array.from({ length: count }, () => ({
      x: Math.random(),
      y: Math.random(),
      radius: 0.6 + Math.random() * 2.2,
      drift: (Math.random() - 0.5) * 0.00024,
      rise: 0.00012 + Math.random() * 0.00034,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.16 + Math.random() * 0.5,
      warm: Math.random() > 0.32,
    }))

    const resize = () => {
      width = host.clientWidth
      height = host.clientHeight
      dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
      canvas.width = Math.max(1, Math.round(width * dpr))
      canvas.height = Math.max(1, Math.round(height * dpr))
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const draw = (elapsed: number) => {
      context.clearRect(0, 0, width, height)

      // Two soft gold hazes.
      const haze = context.createRadialGradient(
        width * 0.5,
        height * 0.42,
        0,
        width * 0.5,
        height * 0.42,
        Math.max(width, height) * 0.62,
      )
      haze.addColorStop(0, 'rgba(179, 135, 36, 0.09)')
      haze.addColorStop(1, 'rgba(179, 135, 36, 0)')
      context.fillStyle = haze
      context.fillRect(0, 0, width, height)

      for (const ember of embers) {
        const t = elapsed * 0.001 * speed
        const y =
          ((ember.y - t * ember.rise * 60) % 1 + 1) % 1
        const x =
          ((ember.x + Math.sin(t * 0.35 + ember.phase) * 0.012 + t * ember.drift * 60) % 1 + 1) % 1
        const twinkle =
          0.72 + Math.sin(t * 1.3 + ember.phase) * 0.28
        const radius = ember.radius
        const cx = x * width
        const cy = y * height

        const glow = context.createRadialGradient(cx, cy, 0, cx, cy, radius * 5)
        if (ember.warm) {
          glow.addColorStop(0, `rgba(240, 212, 138, ${ember.alpha * twinkle})`)
          glow.addColorStop(0.45, `rgba(179, 135, 36, ${ember.alpha * 0.35 * twinkle})`)
        } else {
          glow.addColorStop(0, `rgba(243, 241, 235, ${ember.alpha * 0.55 * twinkle})`)
          glow.addColorStop(0.45, 'rgba(166, 124, 30, 0)')
        }
        glow.addColorStop(1, 'rgba(166, 124, 30, 0)')
        context.fillStyle = glow
        context.beginPath()
        context.arc(cx, cy, radius * 5, 0, Math.PI * 2)
        context.fill()
      }
    }

    const loop = (elapsed: number) => {
      if (!active) return
      if (!document.hidden) draw(elapsed)
      frame = window.requestAnimationFrame(loop)
    }

    resize()
    if (reduced) {
      draw(0)
    } else {
      frame = window.requestAnimationFrame(loop)
    }

    const onVisibility = () => {
      if (!document.hidden && !reduced && active) {
        window.cancelAnimationFrame(frame)
        frame = window.requestAnimationFrame(loop)
      }
    }
    document.addEventListener('visibilitychange', onVisibility)

    let observer: ResizeObserver | null = null
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => {
        resize()
        if (reduced) draw(0)
      })
      observer.observe(host)
    } else {
      window.addEventListener('resize', resize)
    }

    return () => {
      active = false
      window.cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange', onVisibility)
      observer?.disconnect()
      window.removeEventListener('resize', resize)
    }
  }, [density, speed])

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />
}
