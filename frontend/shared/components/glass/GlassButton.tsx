import { useCallback, useEffect, useRef } from 'react'
import type { ButtonHTMLAttributes, PointerEvent as ReactPointerEvent, ReactNode } from 'react'
import { useGlassInteraction } from './useGlassInteraction'

export type GlassButtonVariant = 'default' | 'primary' | 'danger' | 'ghost'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: GlassButtonVariant
  magnetic?: boolean
  children?: ReactNode
}

function GlassButton({
  variant = 'default',
  className = '',
  magnetic = true,
  children,
  type = 'button',
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onPointerLeave,
  ...rest
}: Props) {
  const glass = useGlassInteraction<HTMLButtonElement>()
  const magneticRef = useRef({ x: 0, y: 0 })
  const rafRef = useRef<number | null>(null)

  const applyMagnetic = useCallback((x: number, y: number) => {
    magneticRef.current = { x, y }
    if (rafRef.current !== null) return
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null
      const el = glass.ref.current
      if (!el) return
      el.style.transform = `translate(${magneticRef.current.x}px, ${magneticRef.current.y}px)`
    })
  }, [glass.ref])

  const handlePointerMove = useCallback(
    (e: ReactPointerEvent<HTMLButtonElement>) => {
      if (!magnetic) return
      const el = glass.ref.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2
      const dx = e.clientX - cx
      const dy = e.clientY - cy
      const dist = Math.hypot(dx, dy)
      const radius = 90
      if (dist < radius) {
        const strength = 0.35
        applyMagnetic(dx * strength, dy * strength)
      } else {
        applyMagnetic(0, 0)
      }
    },
    [magnetic, glass.ref, applyMagnetic],
  )

  const resetMagnetic = useCallback(() => {
    const el = glass.ref.current
    if (el) el.style.transform = ''
    magneticRef.current = { x: 0, y: 0 }
  }, [glass.ref])

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current)
    }
  }, [])

  const variantClass =
    variant === 'primary'
      ? 'glass-button-primary'
      : variant === 'danger'
        ? 'glass-button-danger'
        : variant === 'ghost'
          ? 'glass-button-ghost'
          : ''

  const chain =
    (glassHandler: (e: ReactPointerEvent<HTMLButtonElement>) => void, userHandler?: typeof glassHandler) =>
    (event: ReactPointerEvent<HTMLButtonElement>) => {
      glassHandler(event)
      userHandler?.(event)
    }

  return (
    <button
      type={type}
      ref={glass.ref}
      className={`glass-button ${variantClass} ${className}`.trim()}
      onPointerDown={chain(glass.handlers.onPointerDown, onPointerDown)}
      onPointerMove={chain((e) => {
        glass.handlers.onPointerMove(e)
        handlePointerMove(e)
      }, onPointerMove)}
      onPointerUp={chain(glass.handlers.onPointerUp, onPointerUp)}
      onPointerCancel={chain(glass.handlers.onPointerCancel, onPointerCancel)}
      onPointerLeave={chain(() => {
        glass.handlers.onPointerLeave()
        resetMagnetic()
      }, onPointerLeave)}
      {...rest}
    >
      {children}
    </button>
  )
}

export default GlassButton