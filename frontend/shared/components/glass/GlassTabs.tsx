import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'

type Tab = { id: string; label: string }

type Props = {
  tabs: Tab[]
  active: string
  onChange: (id: string) => void
  children?: ReactNode
}

export default function GlassTabs({ tabs, active, onChange, children }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const pillRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const container = containerRef.current
    const pill = pillRef.current
    if (!container || !pill) return
    const activeEl = container.querySelector<HTMLButtonElement>(`[data-tab="${active}"]`)
    if (!activeEl) return
    const cRect = container.getBoundingClientRect()
    const aRect = activeEl.getBoundingClientRect()
    pill.style.width = `${aRect.width}px`
    pill.style.transform = `translateX(${aRect.left - cRect.left}px)`
  }, [active, tabs])

  return (
    <div className="glass-tabs" ref={containerRef}>
      <span className="glass-tabs-pill" ref={pillRef} aria-hidden="true" />
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          data-tab={t.id}
          className={`glass-tabs-item ${active === t.id ? 'is-active' : ''}`}
          onClick={() => onChange(t.id)}
        >
          {t.label}
        </button>
      ))}
      {children}
    </div>
  )
}