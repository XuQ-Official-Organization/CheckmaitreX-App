import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import type { HTMLAttributes, ReactNode } from 'react'
import { getScopeMotion } from './catalog.ts'
import type {
  MotionExperience,
  MotionSpec,
  MotionTrigger,
} from './motionTypes.ts'

export type IntroPhase = 'idle' | 'acting' | 'leaving'

interface MotionScopeProps extends HTMLAttributes<HTMLDivElement> {
  experience: MotionExperience
  scope: string
  /** Intro scenes cycle idle → acting → leaving. Landing scopes omit it. */
  phase?: IntroPhase
  children: ReactNode
}

const REDUCED_QUERY = '(prefers-reduced-motion: reduce)'

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia(REDUCED_QUERY).matches
  )
}

function isInitiallyVisible(element: HTMLElement): boolean {
  if (typeof window === 'undefined') return true
  const rect = element.getBoundingClientRect()
  const viewport = window.innerHeight || 800
  return rect.top < viewport * 0.96 && rect.bottom > 0
}

function reducedOptions(): KeyframeAnimationOptions {
  return {
    duration: 140,
    delay: 0,
    easing: 'ease-out',
    fill: 'both',
  }
}

function baseOptions(
  spec: MotionSpec,
  elementIndex = 0,
): KeyframeAnimationOptions {
  const { delay, stagger, ...rest } = spec.options
  return {
    ...rest,
    delay: (delay ?? 0) + elementIndex * (stagger ?? 0),
    fill: spec.options.fill ?? 'both',
  }
}

/**
 * Web Animations API director for one scene or landing section.
 *
 * - Intro: enter + loop start on mount; action starts when phase becomes
 *   "acting"; exit starts (and loops stop) when phase becomes "leaving".
 * - Landing: viewport + loop start when the scope first enters the viewport,
 *   loops pause off-screen, hover/focus effects are bound once.
 * - Reduced motion: one-shot animations become a 140 ms opacity fade and
 *   loops/hover/focus are not started.
 * - All animations, observers and listeners are removed on unmount.
 */
export default function MotionScope({
  experience,
  scope,
  phase = 'idle',
  children,
  ...rest
}: MotionScopeProps) {
  const rootRef = useRef<HTMLDivElement>(null)

  const specs = useMemo(
    () => getScopeMotion(experience, scope),
    [experience, scope],
  )

  const specsRef = useRef(specs)
  specsRef.current = specs

  const reducedRef = useRef(prefersReducedMotion())
  const oneShotRef = useRef<Animation[]>([])
  const loopRef = useRef<Animation[]>([])
  const interactionRef = useRef<Animation[]>([])
  const playedRef = useRef({
    enter: false,
    action: false,
    exit: false,
    viewport: false,
  })
  const visibleRef = useRef(false)

  const findTargets = (target: string): HTMLElement[] => {
    const root = rootRef.current
    if (!root) return []
    return Array.from(
      root.querySelectorAll<HTMLElement>(`[data-motion="${target}"]`),
    )
  }

  const rememberOneShot = (animation: Animation) => {
    oneShotRef.current.push(animation)
  }

  const trackOneShot = () => {
    // Older finished animations are trimmed to keep the array small.
    if (oneShotRef.current.length > 120) {
      oneShotRef.current = oneShotRef.current.filter(
        (animation) => animation.playState !== 'finished',
      )
    }
  }

  const playOneShot = (
    spec: MotionSpec,
    reduced: boolean,
    trigger: 'enter' | 'action' | 'exit' | 'viewport',
  ) => {
    const keyframes = reduced
      ? spec.reducedKeyframes
      : spec.keyframes
    const options = reduced ? reducedOptions() : baseOptions(spec)
    const targets = findTargets(spec.target)
    if (!targets.length) return

    targets.forEach((element, index) => {
      const elementOptions = reduced
        ? options
        : baseOptions(spec, index)
      const animation = element.animate(keyframes, elementOptions)
      rememberOneShot(animation)
      const isEntering = trigger === 'enter' || trigger === 'viewport'

      if (isEntering && !reduced) {
        animation.addEventListener('finish', () => {
          // Return to the element's resting CSS state so hover/focus
          // transitions are not overridden by a filled animation.
          if (animation.playState === 'finished') animation.cancel()
        })
      }
    })
    trackOneShot()
  }

  const startLoops = (reduced: boolean) => {
    if (reduced || loopRef.current.length) return
    const loopSpecs = specsRef.current.filter(
      (spec) => spec.trigger === 'loop',
    )
    for (const spec of loopSpecs) {
      const targets = findTargets(spec.target)
      targets.forEach((element, index) => {
        const animation = element.animate(spec.keyframes, {
          ...baseOptions(spec, index),
          iterations: Infinity,
        })
        loopRef.current.push(animation)
      })
    }
  }

  const stopLoops = () => {
    for (const animation of loopRef.current) animation.cancel()
    loopRef.current = []
  }

  const pauseLoops = () => {
    for (const animation of loopRef.current) animation.pause()
  }

  const resumeLoops = () => {
    for (const animation of loopRef.current) animation.play()
  }

  const cancelAll = () => {
    for (const animation of oneShotRef.current) animation.cancel()
    for (const animation of loopRef.current) animation.cancel()
    for (const animation of interactionRef.current) animation.cancel()
    oneShotRef.current = []
    loopRef.current = []
    interactionRef.current = []
  }

  const playTrigger = (
    trigger: 'enter' | 'action' | 'exit' | 'viewport',
  ) => {
    const reduced = reducedRef.current
    const matching = specsRef.current.filter(
      (spec) => spec.trigger === trigger,
    )
    for (const spec of matching) {
      playOneShot(spec, reduced, trigger)
    }
  }

  // Mount behaviour: intro enter + loops, or landing first-viewport check.
  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return

    reducedRef.current = prefersReducedMotion()

    let observer: IntersectionObserver | null = null

    if (experience === 'intro') {
      if (!playedRef.current.enter) {
        playedRef.current.enter = true
        playTrigger('enter')
      }
      startLoops(reducedRef.current)
    } else {
      const activate = () => {
        if (!playedRef.current.viewport) {
          playedRef.current.viewport = true
          playTrigger('viewport')
        }
        startLoops(reducedRef.current)
        visibleRef.current = true
      }

      if (isInitiallyVisible(root)) {
        activate()
      }

      if (typeof IntersectionObserver !== 'undefined') {
        observer = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (entry.isIntersecting) {
                if (!playedRef.current.viewport) {
                  activate()
                } else if (!visibleRef.current) {
                  visibleRef.current = true
                  resumeLoops()
                }
              } else if (visibleRef.current) {
                visibleRef.current = false
                pauseLoops()
              }
            }
          },
          { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
        )
        observer.observe(root)
      }
    }

    // Decorative hover / focus effects (never required for information).
    const bindings: Array<() => void> = []
    if (experience === 'landing') {
      const interactiveSpecs = specsRef.current.filter(
        (spec) => spec.trigger === 'hover' || spec.trigger === 'focus',
      )
      for (const spec of interactiveSpecs) {
        const targets = findTargets(spec.target)
        for (const element of targets) {
          let current: Animation | null = null

          const start = () => {
            if (reducedRef.current) return
            if (current) {
              if (current.playState === 'running' || current.playState === 'paused') return
              current.cancel()
              current = null
            }
            const animation = element.animate(spec.keyframes, {
              ...baseOptions(spec),
              fill: 'forwards',
            })
            current = animation
            interactionRef.current.push(animation)
          }

          const finish = () => {
            if (!current) return
            const animation = current
            current = null
            if (animation.playState === 'finished') {
              animation.cancel()
              return
            }
            animation.reverse()
            animation.addEventListener('finish', () => animation.cancel())
          }

          if (spec.trigger === 'hover') {
            const onEnter = (event: PointerEvent) => {
              if (event.pointerType !== 'mouse') return
              start()
            }
            const onLeave = (event: PointerEvent) => {
              if (event.pointerType !== 'mouse') return
              finish()
            }
            element.addEventListener('pointerenter', onEnter)
            element.addEventListener('pointerleave', onLeave)
            bindings.push(() => {
              element.removeEventListener('pointerenter', onEnter)
              element.removeEventListener('pointerleave', onLeave)
            })
          } else {
            const onFocusIn = () => start()
            const onFocusOut = () => finish()
            element.addEventListener('focusin', onFocusIn)
            element.addEventListener('focusout', onFocusOut)
            bindings.push(() => {
              element.removeEventListener('focusin', onFocusIn)
              element.removeEventListener('focusout', onFocusOut)
            })
          }
        }
      }
    }

    const media =
      typeof window.matchMedia === 'function'
        ? window.matchMedia(REDUCED_QUERY)
        : null
    const onReducedChange = () => {
      reducedRef.current = prefersReducedMotion()
      if (reducedRef.current) {
        stopLoops()
        for (const animation of interactionRef.current) animation.cancel()
        interactionRef.current = []
      }
    }
    media?.addEventListener('change', onReducedChange)

    return () => {
      observer?.disconnect()
      media?.removeEventListener('change', onReducedChange)
      for (const unbind of bindings) unbind()
      cancelAll()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [experience, scope])

  // Intro phase reactions.
  useEffect(() => {
    if (experience !== 'intro') return

    if (phase === 'acting' && !playedRef.current.action) {
      playedRef.current.action = true
      playTrigger('action')
    }

    if (phase === 'leaving' && !playedRef.current.exit) {
      playedRef.current.exit = true
      stopLoops()
      playTrigger('exit')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, experience])

  return (
    <div ref={rootRef} {...rest}>
      {children}
    </div>
  )
}

export type { MotionTrigger }
