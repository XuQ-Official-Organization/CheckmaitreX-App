import { useEffect, useRef } from 'react'
import type { CSSProperties } from 'react'
import * as THREE from 'three'
import './ChessBoardIntro.css'

type Props = {
  onComplete?: () => void
  durationMs?: number
}

/**
 * Reuses the CheckmaîtréX gold king/orbital animation as a board-sized intro.
 * The host is the actual 8x8 grid, so ResizeObserver keeps the WebGL canvas
 * exactly aligned with the rendered chessboard on every device size.
 */
function ChessBoardIntro({ onComplete, durationMs = 900 }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const onCompleteRef = useRef(onComplete)

  useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  useEffect(() => {
    const container = containerRef.current
    if (!container) {
      onCompleteRef.current?.()
      return
    }

    const reducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const activeDuration = reducedMotion ? Math.min(durationMs, 180) : durationMs

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: false,
        powerPreference: 'low-power',
      })
    } catch {
      const fallbackTimer = window.setTimeout(
        () => onCompleteRef.current?.(),
        activeDuration,
      )
      return () => window.clearTimeout(fallbackTimer)
    }

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100)
    camera.position.set(0, 0.12, 4.4)

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
    renderer.setClearColor(0x000000, 0)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.15
    renderer.domElement.setAttribute('aria-hidden', 'true')
    container.appendChild(renderer.domElement)
    container.classList.add('has-canvas')

    const goldMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xd9b45b, metalness: 0.88, roughness: 0.2,
      clearcoat: 0.7, clearcoatRoughness: 0.2,
    })
    const brightGoldMaterial = new THREE.MeshStandardMaterial({
      color: 0xf0d48a, metalness: 0.9, roughness: 0.18,
    })
    const darkGoldMaterial = new THREE.MeshStandardMaterial({
      color: 0x8d682b, metalness: 0.9, roughness: 0.3,
    })

    const chessPiece = new THREE.Group()
    const kingProfile = [
      new THREE.Vector2(0.00, -0.75), new THREE.Vector2(0.34, -0.75),
      new THREE.Vector2(0.43, -0.60), new THREE.Vector2(0.36, -0.48),
      new THREE.Vector2(0.22, -0.34), new THREE.Vector2(0.17, -0.12),
      new THREE.Vector2(0.26, 0.12), new THREE.Vector2(0.22, 0.30),
      new THREE.Vector2(0.14, 0.43), new THREE.Vector2(0.14, 0.55),
      new THREE.Vector2(0.25, 0.55), new THREE.Vector2(0.25, 0.65),
      new THREE.Vector2(0.13, 0.65), new THREE.Vector2(0.13, 0.78),
      new THREE.Vector2(0.00, 0.78),
    ]
    chessPiece.add(new THREE.Mesh(new THREE.LatheGeometry(kingProfile, 48), goldMaterial))

    const verticalCross = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.29, 0.075), brightGoldMaterial)
    verticalCross.position.y = 0.91
    const horizontalCross = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.075, 0.075), brightGoldMaterial)
    horizontalCross.position.y = 0.91
    chessPiece.add(verticalCross, horizontalCross)

    const crownRing = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.018, 8, 40), brightGoldMaterial)
    crownRing.position.y = 0.48
    crownRing.rotation.x = Math.PI / 2
    chessPiece.add(crownRing)

    const pedestalBase = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.48, 0.12, 48), darkGoldMaterial)
    pedestalBase.position.y = -0.79
    const pedestalTop = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.39, 0.10, 48), brightGoldMaterial)
    pedestalTop.position.y = -0.68
    chessPiece.add(pedestalBase, pedestalTop)

    const orbitalSystem = new THREE.Group()
    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.012, 8, 100), darkGoldMaterial)
    outerRing.rotation.x = Math.PI / 2.5
    outerRing.rotation.y = Math.PI / 5
    const middleRing = new THREE.Mesh(new THREE.TorusGeometry(1.17, 0.009, 8, 100), brightGoldMaterial)
    middleRing.rotation.x = Math.PI / 2
    middleRing.rotation.y = -Math.PI / 3
    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.007, 8, 100), darkGoldMaterial)
    innerRing.rotation.x = Math.PI / 3
    innerRing.rotation.y = Math.PI / 4
    orbitalSystem.add(outerRing, middleRing, innerRing)

    const accentGeometry = new THREE.SphereGeometry(0.035, 12, 12)
    const accentOne = new THREE.Mesh(accentGeometry, brightGoldMaterial)
    const accentTwo = new THREE.Mesh(accentGeometry, brightGoldMaterial)
    accentOne.position.set(1.38, 0.15, 0)
    accentTwo.position.set(-1.2, -0.25, 0.1)
    orbitalSystem.add(accentOne, accentTwo)
    scene.add(chessPiece, orbitalSystem)

    const particleCount = 180
    const particlePositions = new Float32Array(particleCount * 3)
    const particleSpeeds = new Float32Array(particleCount)
    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 5
      particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 5
      particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 2
      particleSpeeds[i] = 0.15 + Math.random() * 0.35
    }
    const particleGeometry = new THREE.BufferGeometry()
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3))
    const particleMaterial = new THREE.PointsMaterial({
      color: 0xd9b45b, size: 0.025, transparent: true,
      opacity: 0.65, sizeAttenuation: true, depthWrite: false,
    })
    const particles = new THREE.Points(particleGeometry, particleMaterial)
    scene.add(particles)

    scene.add(new THREE.AmbientLight(0xffffff, 1.15))
    const mainGoldLight = new THREE.PointLight(0xf0d48a, 3.2, 12)
    mainGoldLight.position.set(2.5, 2.5, 3)
    const secondaryGoldLight = new THREE.PointLight(0x9b702d, 2, 10)
    secondaryGoldLight.position.set(-2.5, -1.5, 2)
    const rimLight = new THREE.PointLight(0x8f1823, 1.4, 8)
    rimLight.position.set(0, -2, -2)
    scene.add(mainGoldLight, secondaryGoldLight, rimLight)

    const resizeScene = () => {
      const { width, height } = container.getBoundingClientRect()
      if (!width || !height) return
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(Math.round(width), Math.round(height), false)
    }
    resizeScene()
    const resizeObserver = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(resizeScene)
      : null
    resizeObserver?.observe(container)
    window.addEventListener('resize', resizeScene)

    const clock = new THREE.Clock()
    let animationFrame = 0
    let active = true
    const animate = () => {
      if (!active) return
      const delta = Math.min(clock.getDelta(), 0.05)
      const elapsed = clock.elapsedTime
      chessPiece.rotation.y += delta * 0.48
      chessPiece.position.y = Math.sin(elapsed * 1.2) * 0.045
      orbitalSystem.rotation.y += delta * 0.12
      orbitalSystem.rotation.z += delta * 0.08
      outerRing.rotation.z += delta * 0.05
      middleRing.rotation.z -= delta * 0.08
      innerRing.rotation.z += delta * 0.11
      particles.rotation.y += delta * 0.025
      const positions = particleGeometry.attributes.position as THREE.BufferAttribute
      for (let i = 0; i < particleCount; i++) {
        const index = i * 3 + 1
        positions.array[index] += particleSpeeds[i] * delta * 0.12
        if (positions.array[index] > 2.5) positions.array[index] = -2.5
      }
      positions.needsUpdate = true
      renderer.render(scene, camera)
      animationFrame = window.requestAnimationFrame(animate)
    }
    if (reducedMotion) renderer.render(scene, camera)
    else animate()

    const completionTimer = window.setTimeout(
      () => onCompleteRef.current?.(),
      activeDuration,
    )

    return () => {
      active = false
      window.cancelAnimationFrame(animationFrame)
      window.clearTimeout(completionTimer)
      window.removeEventListener('resize', resizeScene)
      resizeObserver?.disconnect()
      const geometries = new Set<THREE.BufferGeometry>()
      const materials = new Set<THREE.Material>()
      scene.traverse((object) => {
        if ('geometry' in object && object.geometry instanceof THREE.BufferGeometry) geometries.add(object.geometry)
        if ('material' in object) {
          const material = object.material
          if (Array.isArray(material)) material.forEach((item) => materials.add(item))
          else if (material instanceof THREE.Material) materials.add(material)
        }
      })
      geometries.forEach((geometry) => geometry.dispose())
      materials.forEach((material) => material.dispose())
      renderer.dispose()
      renderer.domElement.remove()
      container.classList.remove('has-canvas')
    }
  }, [durationMs])

  return (
    <div
      ref={containerRef}
      className="cx-board-intro"
      style={{ '--cx-board-intro-duration': `${durationMs}ms` } as CSSProperties}
      role="status"
      aria-label="Preparing chessboard"
    >
      <span className="cx-board-intro-fallback-orbit" aria-hidden="true" />
      <span className="cx-board-intro-fallback-king" aria-hidden="true">♔</span>
    </div>
  )
}

export default ChessBoardIntro
