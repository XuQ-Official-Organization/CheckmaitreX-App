import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import type { ComponentType } from 'react'
import checkmaitrexLogo from '../../shared/assets/logos/CheckmaitreX-App-Logo.png'
import MotionScope from '../motion/MotionScope.tsx'
import type { IntroPhase } from '../motion/MotionScope.tsx'
import AmbientCanvas from '../visuals/AmbientCanvas.tsx'
import { INTRO_SCENES, advanceIntroScene } from './introSequence.ts'
import type { IntroSceneId } from './introSequence.ts'
import Scene01Opening from './scenes/Scene01Opening.tsx'
import Scene02World from './scenes/Scene02World.tsx'
import Scene03FirstMove from './scenes/Scene03FirstMove.tsx'
import Scene04Play from './scenes/Scene04Play.tsx'
import Scene05Learn from './scenes/Scene05Learn.tsx'
import Scene06Watch from './scenes/Scene06Watch.tsx'
import Scene07Identity from './scenes/Scene07Identity.tsx'
import Scene08Community from './scenes/Scene08Community.tsx'
import Scene09Ecosystem from './scenes/Scene09Ecosystem.tsx'
import Scene10Finale from './scenes/Scene10Finale.tsx'
import type { IntroSceneProps } from './scenes/sceneProps.ts'
import '../public-entry.css'
import './intro.css'

const SCENE_COMPONENTS: Record<IntroSceneId, ComponentType<IntroSceneProps>> = {
  opening: Scene01Opening,
  world: Scene02World,
  first: Scene03FirstMove,
  play: Scene04Play,
  learn: Scene05Learn,
  watch: Scene06Watch,
  identity: Scene07Identity,
  community: Scene08Community,
  ecosystem: Scene09Ecosystem,
  finale: Scene10Finale,
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false
    }
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setReduced(media.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  return reduced
}

interface CinematicIntroProps {
  onComplete: () => void
}

/**
 * Full-screen interactive cinematic intro.
 * No next/previous, play/pause, skip, scene menu, timeline or scroll control:
 * each scene advances only when its highlighted visual target is activated.
 */
export default function CinematicIntro({ onComplete }: CinematicIntroProps) {
  const [sceneIndex, setSceneIndex] = useState(0)
  const [phase, setPhase] = useState<IntroPhase>('idle')
  const phaseRef = useRef<IntroPhase>('idle')
  const readyAtRef = useRef(0)
  const timersRef = useRef<number[]>([])
  const targetRef = useRef<HTMLButtonElement>(null)
  const reduced = usePrefersReducedMotion()

  const actionMs = reduced ? 140 : 960
  const exitMs = reduced ? 140 : 660

  const scene = INTRO_SCENES[sceneIndex]
  const SceneComponent = SCENE_COMPONENTS[scene.id]

  useEffect(() => {
    phaseRef.current = phase
  }, [phase])

  useEffect(() => {
    readyAtRef.current = performance.now() + (reduced ? 0 : 380)
    phaseRef.current = 'idle'
    setPhase('idle')

    const focusTimer = window.setTimeout(() => {
      targetRef.current?.focus({ preventScroll: true })
    }, reduced ? 0 : 420)

    return () => {
      window.clearTimeout(focusTimer)
      for (const timer of timersRef.current) window.clearTimeout(timer)
      timersRef.current = []
    }
  }, [sceneIndex, reduced])

  const handleActivate = useCallback(() => {
    if (phaseRef.current !== 'idle') return
    if (performance.now() < readyAtRef.current) return

    phaseRef.current = 'acting'
    setPhase('acting')

    const actionTimer = window.setTimeout(() => {
      phaseRef.current = 'leaving'
      setPhase('leaving')

      const exitTimer = window.setTimeout(() => {
        const step = advanceIntroScene(sceneIndex)

        if (step.completed) {
          onComplete()
          return
        }

        phaseRef.current = 'idle'
        setSceneIndex(step.nextIndex)
        setPhase('idle')
      }, exitMs)

      timersRef.current.push(exitTimer)
    }, actionMs)

    timersRef.current.push(actionTimer)
  }, [actionMs, exitMs, onComplete, sceneIndex])

  const progress = useMemo(
    () => INTRO_SCENES.map((_, index) => index <= sceneIndex),
    [sceneIndex],
  )

  return (
    <MotionScope
      experience="intro"
      scope="intro-shell"
      className="cxp-intro"
      role="region"
      aria-label="CheckmaîtréX App cinematic introduction"
    >
      <AmbientCanvas className="cxp-intro-embers" density={30} speed={0.9} />
      <div className="cxp-intro-vignette" aria-hidden="true" data-motion="intro-grain" />

      <header className="cxp-intro-hud" data-motion="intro-hud">
        <div className="cxp-intro-brand" data-motion="intro-brand">
          <span className="cxp-intro-brand-mark" data-motion="intro-brand-mark">
            <img src={checkmaitrexLogo} alt="" />
          </span>
          <span className="cxp-intro-brand-text">
            CheckmaîtréX App
            <small>OFFICIAL WEB APP PLATFORM</small>
          </span>
        </div>

        <div className="cxp-intro-status" data-motion="intro-count">
          <span className="cxp-intro-live" aria-hidden="true">
            <i data-motion="intro-count-dot" />
            IMMERSIVE PREVIEW
          </span>
          <span className="cxp-intro-count" aria-label={`Scene ${sceneIndex + 1} of ${INTRO_SCENES.length}`}>
            {String(sceneIndex + 1).padStart(2, '0')}
            <i>/</i>
            {String(INTRO_SCENES.length).padStart(2, '0')}
          </span>
        </div>
      </header>

      <div className="cxp-intro-rule" aria-hidden="true" data-motion="intro-rule" />

      <div className="cxp-intro-progress" aria-hidden="true" data-motion="intro-progress">
        {progress.map((lit, index) => (
          <span key={index} className={lit ? 'is-lit' : ''}>
            {lit && index === sceneIndex ? <i data-motion="intro-progress-glow" /> : null}
          </span>
        ))}
      </div>

      <SceneComponent
        key={scene.id}
        phase={phase}
        onActivate={handleActivate}
        targetRef={targetRef}
        meta={scene}
      />

      <p className="cxp-visually-hidden" role="status" aria-live="polite">
        {scene.act}. {scene.title} {scene.hint}.
      </p>
    </MotionScope>
  )
}
