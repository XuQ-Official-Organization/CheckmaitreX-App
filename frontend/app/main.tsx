
import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import * as THREE from 'three'

import App from './App'
import checkmaitrexLogo from '../shared/assets/logos/CheckmaitreX-App-Logo.png'

import '../shared/styles/global.css'

function createLoadingScene() {
  const container = document.getElementById('loader-scene')
  const logo = document.getElementById('loader-logo') as HTMLImageElement | null

  if (logo) {
    logo.src = checkmaitrexLogo
  }

  if (!container) {
    return () => {}
  }

  let renderer: THREE.WebGLRenderer

  try {
    renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: false,
      powerPreference: 'low-power',
    })
  } catch {
    return () => {}
  }

  const scene = new THREE.Scene()

  const camera = new THREE.PerspectiveCamera(
    40,
    1,
    0.1,
    100,
  )

  camera.position.z = 3.6

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio || 1, 1.5),
  )

  renderer.setSize(
    container.clientWidth,
    container.clientHeight,
    false,
  )

  renderer.setClearColor(0x000000, 0)

  container.appendChild(renderer.domElement)

  const goldMaterial = new THREE.MeshStandardMaterial({
    color: 0xd9b45b,
    metalness: 0.8,
    roughness: 0.27,
  })

  const ringMaterial = new THREE.MeshStandardMaterial({
    color: 0xb68d3f,
    metalness: 0.85,
    roughness: 0.32,
  })

  const chessPiece = new THREE.Group()

  // Chess king body

  const kingProfile = [
    new THREE.Vector2(0.00, -0.68),
    new THREE.Vector2(0.34, -0.68),
    new THREE.Vector2(0.42, -0.53),
    new THREE.Vector2(0.23, -0.35),
    new THREE.Vector2(0.17, -0.08),
    new THREE.Vector2(0.27, 0.15),
    new THREE.Vector2(0.20, 0.34),
    new THREE.Vector2(0.12, 0.43),
    new THREE.Vector2(0.12, 0.55),
    new THREE.Vector2(0.25, 0.55),
    new THREE.Vector2(0.25, 0.65),
    new THREE.Vector2(0.12, 0.65),
    new THREE.Vector2(0.12, 0.78),
    new THREE.Vector2(0.00, 0.78),
  ]

  const kingGeometry = new THREE.LatheGeometry(
    kingProfile,
    32,
  )

  const king = new THREE.Mesh(
    kingGeometry,
    goldMaterial,
  )

  chessPiece.add(king)

  // King cross

  const verticalCross = new THREE.Mesh(
    new THREE.BoxGeometry(0.07, 0.30, 0.07),
    goldMaterial,
  )

  verticalCross.position.y = 0.91

  const horizontalCross = new THREE.Mesh(
    new THREE.BoxGeometry(0.25, 0.07, 0.07),
    goldMaterial,
  )

  horizontalCross.position.y = 0.91

  chessPiece.add(verticalCross)
  chessPiece.add(horizontalCross)

  // Decorative orbital rings

  const outerRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.05, 0.012, 8, 72),
    ringMaterial,
  )

  outerRing.rotation.x = Math.PI / 2.5
  outerRing.rotation.y = Math.PI / 5

  const innerRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.87, 0.008, 8, 72),
    ringMaterial,
  )

  innerRing.rotation.x = Math.PI / 2
  innerRing.rotation.y = -Math.PI / 4

  scene.add(chessPiece)
  scene.add(outerRing)
  scene.add(innerRing)

  // Lighting

  const ambientLight = new THREE.AmbientLight(
    0xffffff,
    1.2,
  )

  const goldLight = new THREE.PointLight(
    0xf0d48a,
    2.5,
    10,
  )

  goldLight.position.set(2, 2, 3)

  const secondaryLight = new THREE.PointLight(
    0x9b702d,
    1.5,
    10,
  )

  secondaryLight.position.set(-2, -1, 2)

  scene.add(ambientLight)
  scene.add(goldLight)
  scene.add(secondaryLight)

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

  // Animation

  const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches

  let animationFrame = 0
  let active = true

  const animate = () => {
    if (!active) return

    chessPiece.rotation.y += 0.006

    outerRing.rotation.z += 0.002
    innerRing.rotation.z -= 0.003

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

    kingGeometry.dispose()
    goldMaterial.dispose()
    ringMaterial.dispose()

    outerRing.geometry.dispose()
    innerRing.geometry.dispose()

    verticalCross.geometry.dispose()
    horizontalCross.geometry.dispose()

    renderer.dispose()
    renderer.domElement.remove()
  }
}

// Artificial loading duration

function getLoadingDurationSeconds() {
  const storageKey = 'checkmaitrex-loading-attempt'

  try {
    const previousAttempt = Number(
      window.localStorage.getItem(storageKey) || '0',
    )

    const attempt = Number.isFinite(previousAttempt)
      ? Math.max(0, Math.floor(previousAttempt)) + 1
      : 1

    window.localStorage.setItem(
      storageKey,
      String(attempt),
    )

    if (attempt <= 10) {
      return attempt
    }

    return Math.floor(Math.random() * 10) + 1
  } catch {
    return 1
  }
}

const stopLoadingScene = createLoadingScene()
const loadingDuration = getLoadingDurationSeconds()

// Startup application

function StartupApp() {
  useEffect(() => {
    const loader = document.getElementById('app-loader')

    const loadingTimer = window.setTimeout(() => {
      loader?.classList.add('is-hidden')

      window.setTimeout(() => {
        loader?.remove()
        stopLoadingScene()
      }, 340)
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
