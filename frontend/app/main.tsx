
import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'

import App from './App'
import checkmaitrexLogo from '../shared/assets/logos/CheckmaitreX-App-Logo.png'

import '../shared/styles/global.css'

async function createLoadingScene(): Promise<() => void> {
  const container = document.getElementById('loader-scene')
  const logo = document.getElementById('loader-logo') as HTMLImageElement | null

  if (logo) {
    logo.src = checkmaitrexLogo
  }

  if (!container) {
    return () => {}
  }

  // Load the decorative 3D scene separately so the app shell can render
  // without downloading Three.js on the critical startup path.
  let three: typeof import('three')
  try {
    three = await import('three')
  } catch {
    return () => {}
  }

  if (!container.isConnected) {
    return () => {}
  }

  let renderer: import('three').WebGLRenderer

  try {
    renderer = new three.WebGLRenderer({
      alpha: true,
      antialias: false,
      powerPreference: 'low-power',
    })
  } catch {
    return () => {}
  }

  const scene = new three.Scene()

  const camera = new three.PerspectiveCamera(
    38,
    1,
    0.1,
    100,
  )

  camera.position.set(0, 0.12, 4.4)

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio || 1, 1.5),
  )

  renderer.setSize(
    container.clientWidth,
    container.clientHeight,
    false,
  )

  renderer.setClearColor(0x000000, 0)

  renderer.outputColorSpace = three.SRGBColorSpace
  renderer.toneMapping = three.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.15

  container.appendChild(renderer.domElement)

  // Materials

  const goldMaterial = new three.MeshPhysicalMaterial({
    color: 0xd9b45b,
    metalness: 0.88,
    roughness: 0.2,
    clearcoat: 0.7,
    clearcoatRoughness: 0.2,
  })

  const brightGoldMaterial = new three.MeshStandardMaterial({
    color: 0xf0d48a,
    metalness: 0.9,
    roughness: 0.18,
  })

  const darkGoldMaterial = new three.MeshStandardMaterial({
    color: 0x8d682b,
    metalness: 0.9,
    roughness: 0.3,
  })

  // Main chess king

  const chessPiece = new three.Group()

  const kingProfile = [
    new three.Vector2(0.00, -0.75),
    new three.Vector2(0.34, -0.75),
    new three.Vector2(0.43, -0.60),
    new three.Vector2(0.36, -0.48),
    new three.Vector2(0.22, -0.34),
    new three.Vector2(0.17, -0.12),
    new three.Vector2(0.26, 0.12),
    new three.Vector2(0.22, 0.30),
    new three.Vector2(0.14, 0.43),
    new three.Vector2(0.14, 0.55),
    new three.Vector2(0.25, 0.55),
    new three.Vector2(0.25, 0.65),
    new three.Vector2(0.13, 0.65),
    new three.Vector2(0.13, 0.78),
    new three.Vector2(0.00, 0.78),
  ]

  const kingGeometry = new three.LatheGeometry(
    kingProfile,
    48,
  )

  const king = new three.Mesh(
    kingGeometry,
    goldMaterial,
  )

  chessPiece.add(king)

  // King cross

  const verticalCross = new three.Mesh(
    new three.BoxGeometry(0.075, 0.29, 0.075),
    brightGoldMaterial,
  )

  verticalCross.position.y = 0.91

  const horizontalCross = new three.Mesh(
    new three.BoxGeometry(0.25, 0.075, 0.075),
    brightGoldMaterial,
  )

  horizontalCross.position.y = 0.91

  chessPiece.add(verticalCross)
  chessPiece.add(horizontalCross)

  // Decorative crown detail

  const crownRing = new three.Mesh(
    new three.TorusGeometry(0.145, 0.018, 8, 40),
    brightGoldMaterial,
  )

  crownRing.position.y = 0.48
  crownRing.rotation.x = Math.PI / 2

  chessPiece.add(crownRing)

  // King pedestal

  const pedestalBase = new three.Mesh(
    new three.CylinderGeometry(
      0.43,
      0.48,
      0.12,
      48,
    ),
    darkGoldMaterial,
  )

  pedestalBase.position.y = -0.79

  const pedestalTop = new three.Mesh(
    new three.CylinderGeometry(
      0.32,
      0.39,
      0.10,
      48,
    ),
    brightGoldMaterial,
  )

  pedestalTop.position.y = -0.68

  chessPiece.add(pedestalBase)
  chessPiece.add(pedestalTop)

  // Orbital rings

  const orbitalSystem = new three.Group()

  const outerRing = new three.Mesh(
    new three.TorusGeometry(
      1.38,
      0.012,
      8,
      100,
    ),
    darkGoldMaterial,
  )

  outerRing.rotation.x = Math.PI / 2.5
  outerRing.rotation.y = Math.PI / 5

  const middleRing = new three.Mesh(
    new three.TorusGeometry(
      1.17,
      0.009,
      8,
      100,
    ),
    brightGoldMaterial,
  )

  middleRing.rotation.x = Math.PI / 2
  middleRing.rotation.y = -Math.PI / 3

  const innerRing = new three.Mesh(
    new three.TorusGeometry(
      0.98,
      0.007,
      8,
      100,
    ),
    darkGoldMaterial,
  )

  innerRing.rotation.x = Math.PI / 3
  innerRing.rotation.y = Math.PI / 4

  orbitalSystem.add(outerRing)
  orbitalSystem.add(middleRing)
  orbitalSystem.add(innerRing)

  // Small orbital accents

  const accentGeometry = new three.SphereGeometry(
    0.035,
    12,
    12,
  )

  const accentOne = new three.Mesh(
    accentGeometry,
    brightGoldMaterial,
  )

  const accentTwo = new three.Mesh(
    accentGeometry,
    brightGoldMaterial,
  )

  accentOne.position.set(1.38, 0.15, 0)
  accentTwo.position.set(-1.2, -0.25, 0.1)

  orbitalSystem.add(accentOne)
  orbitalSystem.add(accentTwo)

  scene.add(chessPiece)
  scene.add(orbitalSystem)

  // Floating particle field

  const particleCount = 180
  const particlePositions = new Float32Array(
    particleCount * 3,
  )

  const particleSpeeds = new Float32Array(
    particleCount,
  )

  for (let i = 0; i < particleCount; i++) {
    particlePositions[i * 3] =
      (Math.random() - 0.5) * 5

    particlePositions[i * 3 + 1] =
      (Math.random() - 0.5) * 5

    particlePositions[i * 3 + 2] =
      (Math.random() - 0.5) * 2

    particleSpeeds[i] =
      0.15 + Math.random() * 0.35
  }

  const particleGeometry = new three.BufferGeometry()

  particleGeometry.setAttribute(
    'position',
    new three.BufferAttribute(
      particlePositions,
      3,
    ),
  )

  const particleMaterial = new three.PointsMaterial({
    color: 0xd9b45b,
    size: 0.025,
    transparent: true,
    opacity: 0.65,
    sizeAttenuation: true,
    depthWrite: false,
  })

  const particles = new three.Points(
    particleGeometry,
    particleMaterial,
  )

  scene.add(particles)

  // Lighting

  const ambientLight = new three.AmbientLight(
    0xffffff,
    1.15,
  )

  const mainGoldLight = new three.PointLight(
    0xf0d48a,
    3.2,
    12,
  )

  mainGoldLight.position.set(2.5, 2.5, 3)

  const secondaryGoldLight = new three.PointLight(
    0x9b702d,
    2,
    10,
  )

  secondaryGoldLight.position.set(-2.5, -1.5, 2)

  const rimLight = new three.PointLight(
    0x8f1823,
    1.4,
    8,
  )

  rimLight.position.set(0, -2, -2)

  scene.add(ambientLight)
  scene.add(mainGoldLight)
  scene.add(secondaryGoldLight)
  scene.add(rimLight)

  // Responsive sizing

  const resizeScene = () => {
    const width = container.clientWidth
    const height = container.clientHeight

    if (!width || !height) return

    camera.aspect = width / height
    camera.updateProjectionMatrix()

    renderer.setSize(width, height, false)
  }

  window.addEventListener('resize', resizeScene)

  // ResizeObserver is unavailable in some older Android WebViews.
  const resizeObserver =
    typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(resizeScene)
      : null
  resizeObserver?.observe(container)

  // Animation

  const reducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const clock = new three.Clock()

  let animationFrame = 0
  let active = true

  const animate = () => {
    if (!active) return

    const delta = Math.min(clock.getDelta(), 0.05)
    const elapsed = clock.elapsedTime

    chessPiece.rotation.y += delta * 0.48

    chessPiece.position.y =
      Math.sin(elapsed * 1.2) * 0.045

    orbitalSystem.rotation.y += delta * 0.12
    orbitalSystem.rotation.z += delta * 0.08

    outerRing.rotation.z += delta * 0.05
    middleRing.rotation.z -= delta * 0.08
    innerRing.rotation.z += delta * 0.11

    particles.rotation.y += delta * 0.025

    const positions = particleGeometry.attributes
      .position as import('three').BufferAttribute

    for (let i = 0; i < particleCount; i++) {
      const index = i * 3 + 1

      positions.array[index] +=
        particleSpeeds[i] * delta * 0.12

      if (positions.array[index] > 2.5) {
        positions.array[index] = -2.5
      }
    }

    positions.needsUpdate = true

    renderer.render(scene, camera)

    animationFrame = window.requestAnimationFrame(animate)
  }

  if (reducedMotion) {
    renderer.render(scene, camera)
  } else {
    animate()
  }

  // Resource cleanup

  return () => {
    active = false

    window.cancelAnimationFrame(animationFrame)

    window.removeEventListener('resize', resizeScene)
    resizeObserver?.disconnect()

    scene.traverse((object) => {
      if (object instanceof three.Mesh) {
        object.geometry.dispose()

        const materials = Array.isArray(object.material)
          ? object.material
          : [object.material]

        materials.forEach((material) => {
          material.dispose()
        })
      }
    })

    particleGeometry.dispose()
    particleMaterial.dispose()

    renderer.dispose()
    renderer.domElement.remove()
  }
}

// Keep the branded intro brief and consistent on every device.
const stopLoadingScene = createLoadingScene()
const loadingDuration = 0.65

// Startup application

function StartupApp() {
  useEffect(() => {
    const loader = document.getElementById('app-loader')

    const loadingTimer = window.setTimeout(() => {
      loader?.classList.add('is-hidden')

      const cleanupTimer = window.setTimeout(() => {
        loader?.remove()
        void stopLoadingScene.then((cleanup) => cleanup())
      }, 650)

      return () => {
        window.clearTimeout(cleanupTimer)
      }
    }, loadingDuration * 1000)

    return () => {
      window.clearTimeout(loadingTimer)
    }
  }, [])

  return <App />
}

// Render application

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StartupApp />
  </StrictMode>,
)
