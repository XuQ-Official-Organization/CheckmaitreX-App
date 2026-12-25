import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

import { getBadgeTier } from '../data/streakConfig'
import { getStreakTierTheme } from '../data/streakTheme'
import CssStreakFlame from './CssStreakFlame'
import '../styles/StreakFlame3D.css'

export type FlameQuality = 'low' | 'medium' | 'high'

export type FlameMetrics = {
  fps: number
  drawCalls: number
  particles: number
  dpr: number
  tier: string
}

export const FLAME_QUALITY_PRESETS = {
  low: { dpr: 1, particles: 140 },
  medium: { dpr: 1.5, particles: 320 },
  high: { dpr: 2, particles: 600 },
} as const satisfies Record<FlameQuality, { dpr: number; particles: number }>

// The flame body is 126 × 145, while the outer glow canvas is 158 × 174.
// These match the existing StreakBadge large-flame box.
const FLAME_HEIGHT = 145
const GLOW_WIDTH = 158
const GLOW_HEIGHT = 174
const PROFILE_TOP = FLAME_HEIGHT / 2

const NOISE_GLSL = /* glsl */ `
  float cxHash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float cxNoise2D(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);

    float a = cxHash21(i);
    float b = cxHash21(i + vec2(1.0, 0.0));
    float c = cxHash21(i + vec2(0.0, 1.0));
    float d = cxHash21(i + vec2(1.0, 1.0));

    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float cxFbm2D(vec2 p) {
    float value = 0.0;
    float amplitude = 0.5;
    mat2 rotation = mat2(0.80, 0.60, -0.60, 0.80);

    for (int i = 0; i < 5; i++) {
      value += amplitude * cxNoise2D(p);
      p = rotation * p * 2.03;
      amplitude *= 0.5;
    }

    return value;
  }
`

const BODY_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;

  varying vec3 vNormal;
  varying vec3 vPosition;
  varying float vHeight;

  ${NOISE_GLSL}

  void main() {
    vec3 p = position;
    float h = clamp(p.y / ${PROFILE_TOP.toFixed(2)}, -1.0, 1.0);
    float radial = 1.0 - abs(h);
    float tip = smoothstep(0.72, 1.0, h);

    float broad = cxFbm2D(vec2(
      p.x * 0.055 + uTime * 0.35,
      p.y * 0.035 - uTime * 0.55
    ));
    float fine = cxFbm2D(vec2(
      p.x * 0.16 - uTime * 1.15,
      p.y * 0.09 + uTime * 0.8
    ));

    float amp = (5.0 + 11.0 * fine) * radial * (1.0 - tip);
    p.x += (broad - 0.5) * amp;
    p.z += (broad - 0.5) * amp * 0.55;
    p.y += (fine - 0.5) * 3.0 * radial * (1.0 - abs(h) * 0.6);

    vNormal = normalize(normal);
    vec4 world = modelMatrix * vec4(p, 1.0);
    vPosition = world.xyz;
    vHeight = h;

    gl_Position = projectionMatrix * viewMatrix * world;
  }
`

const BODY_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  uniform vec3 uCore;
  uniform vec3 uMid;
  uniform vec3 uEdge;

  varying vec3 vNormal;
  varying vec3 vPosition;
  varying float vHeight;

  ${NOISE_GLSL}

  void main() {
    vec3 n = normalize(vNormal);
    vec3 viewDir = normalize(cameraPosition - vPosition);
    float fresnel = pow(1.0 - max(dot(n, viewDir), 0.0), 2.0);
    float h = vHeight;

    float noise = cxFbm2D(vec2(
      vPosition.x * 0.06 + uTime * 0.25,
      vPosition.y * 0.045 - uTime * 0.45
    ));

    // The core palette is intentionally fixed: gold stays gold at every tier.
    vec3 color = mix(uEdge, uMid, smoothstep(-1.0, 0.55, h));
    color = mix(color, uCore, pow(1.0 - abs(h), 3.0) * 0.88);
    color *= 0.82 + 0.32 * noise;
    color += uCore * fresnel * 0.38;

    float alpha = smoothstep(-1.0, 0.15, h) * (0.55 + 0.45 * noise);
    gl_FragColor = vec4(color, clamp(alpha, 0.0, 0.95) * uOpacity);
  }
`

const EMBER_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform vec3 uWarm;
  uniform vec3 uTier;

  attribute float aSeed;
  attribute float aSpeed;
  attribute float aStartY;
  attribute float aSize;
  attribute float aTint;

  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    float life = fract(aSeed + uTime * aSpeed);
    float y = aStartY + life * 190.0;
    float sway = sin(uTime * 1.4 + aSeed * 40.0) * 22.0 * (0.35 + life);
    float drift = cos(uTime * 1.1 + aSeed * 31.0) * 16.0;

    vec3 p = vec3(position.x + sway, y, position.z + drift);
    vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);

    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = aSize * (1.0 + life * 1.6) * (16.0 / max(1.0, -mvPosition.z)) * uPixelRatio;

    vAlpha = (1.0 - life) * (0.35 + 0.65 * aSeed);
    vColor = mix(uWarm, uTier, aTint * 0.7);
  }
`

const EMBER_FRAGMENT_SHADER = /* glsl */ `
  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    float distanceToCenter = length(gl_PointCoord - vec2(0.5));
    float alpha = smoothstep(0.5, 0.0, distanceToCenter);
    gl_FragColor = vec4(vColor, alpha * vAlpha);
  }
`

type StreakFlame3DProps = {
  days: number
  quality?: FlameQuality
  paused?: boolean
  reducedMotion?: boolean
  onMetrics?: (metrics: FlameMetrics) => void
  onFallback?: () => void
}

function disposeMaterial(material: THREE.Material | THREE.Material[]) {
  if (Array.isArray(material)) {
    material.forEach(disposeMaterial)
    return
  }

  material.dispose()
}

function createFlameGeometry() {
  const profile: THREE.Vector2[] = [
    [0, -PROFILE_TOP],
    [6, -PROFILE_TOP + 1.5],
    [18, -PROFILE_TOP + 6.5],
    [32, -PROFILE_TOP + 15.5],
    [44, -PROFILE_TOP + 27.5],
    [53, -PROFILE_TOP + 42.5],
    [59, -PROFILE_TOP + 60.5],
    [62, -PROFILE_TOP + 80.5],
    [61, -PROFILE_TOP + 100.5],
    [55, -PROFILE_TOP + 117.5],
    [45, -PROFILE_TOP + 132.5],
    [31, -PROFILE_TOP + 141.5],
    [14, -PROFILE_TOP + 145],
    [0, -PROFILE_TOP + 145],
  ].map(([x, y]) => new THREE.Vector2(x, y))

  return new THREE.LatheGeometry(profile, 64)
}

function createGlowTexture() {
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size

  const context = canvas.getContext('2d')
  if (!context) {
    throw new Error('Unable to create the glow texture canvas.')
  }

  const gradient = context.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2,
  )
  gradient.addColorStop(0, 'rgba(255, 255, 255, 1)')
  gradient.addColorStop(0.28, 'rgba(255, 255, 255, 0.72)')
  gradient.addColorStop(0.58, 'rgba(255, 255, 255, 0.24)')
  gradient.addColorStop(1, 'rgba(255, 255, 255, 0)')

  context.fillStyle = gradient
  context.fillRect(0, 0, size, size)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true

  return texture
}

function createEmbers(count: number) {
  const positions = new Float32Array(count * 3)
  const seeds = new Float32Array(count)
  const speeds = new Float32Array(count)
  const startYs = new Float32Array(count)
  const sizes = new Float32Array(count)
  const tints = new Float32Array(count)

  for (let index = 0; index < count; index += 1) {
    const offset = index * 3

    positions[offset] = (Math.random() - 0.5) * 110
    positions[offset + 1] = 0
    positions[offset + 2] = (Math.random() - 0.5) * 70

    seeds[index] = Math.random()
    speeds[index] = 0.18 + Math.random() * 0.34
    startYs[index] = -82 + Math.random() * 142
    sizes[index] = 1.2 + Math.random() * 2.8
    tints[index] = Math.random()
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1))
  geometry.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1))
  geometry.setAttribute('aStartY', new THREE.BufferAttribute(startYs, 1))
  geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
  geometry.setAttribute('aTint', new THREE.BufferAttribute(tints, 1))

  return geometry
}

function StreakFlame3D({
  days,
  quality = 'medium',
  paused = false,
  reducedMotion = false,
  onMetrics,
  onFallback,
}: StreakFlame3DProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [fallback, setFallback] = useState(false)

  const onMetricsRef = useRef(onMetrics)
  const onFallbackRef = useRef(onFallback)
  const daysRef = useRef(days)
  const pausedRef = useRef(paused)
  const reducedMotionRef = useRef(reducedMotion)
  const glowRef = useRef<THREE.Sprite | null>(null)
  const emberUniformsRef = useRef<{
    uTier: THREE.Uniform<THREE.Color>
  } | null>(null)
  const renderRef = useRef<(() => void) | null>(null)
  const renderStaticRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    onMetricsRef.current = onMetrics
  }, [onMetrics])

  useEffect(() => {
    onFallbackRef.current = onFallback
  }, [onFallback])

  useEffect(() => {
    daysRef.current = days
  }, [days])

  useEffect(() => {
    pausedRef.current = paused
  }, [paused])

  useEffect(() => {
    reducedMotionRef.current = reducedMotion
  }, [reducedMotion])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) {
      setFallback(true)
      onFallbackRef.current?.()
      return
    }

    let renderer: THREE.WebGLRenderer

    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'low-power',
      })
    } catch {
      setFallback(true)
      onFallbackRef.current?.()
      return
    }

    const preset = FLAME_QUALITY_PRESETS[quality]
    const pixelRatio = Math.min(window.devicePixelRatio || 1, preset.dpr)

    renderer.setPixelRatio(pixelRatio)
    renderer.setSize(GLOW_WIDTH, GLOW_HEIGHT, false)
    renderer.setClearAlpha(0)

    const scene = new THREE.Scene()
    const camera = new THREE.OrthographicCamera(
      -GLOW_WIDTH / 2,
      GLOW_WIDTH / 2,
      GLOW_HEIGHT / 2,
      -GLOW_HEIGHT / 2,
      0.1,
      100,
    )
    camera.position.z = 10

    const theme = getStreakTierTheme(daysRef.current)
    const flameGroup = new THREE.Group()
    scene.add(flameGroup)

    const glowTexture = createGlowTexture()
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTexture,
      color: new THREE.Color(theme.color),
      transparent: true,
      opacity: 0.74,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }))
    glow.scale.set(GLOW_WIDTH, GLOW_HEIGHT, 1)
    glow.position.z = -2
    glow.renderOrder = 0
    flameGroup.add(glow)
    glowRef.current = glow

    const bodyGeometry = createFlameGeometry()
    const bodyMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 1 },
        uCore: { value: new THREE.Color('#fff3c4') },
        uMid: { value: new THREE.Color('#ffab3d') },
        uEdge: { value: new THREE.Color('#d9481a') },
      },
      vertexShader: BODY_VERTEX_SHADER,
      fragmentShader: BODY_FRAGMENT_SHADER,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })

    const body = new THREE.Mesh(bodyGeometry, bodyMaterial)
    body.renderOrder = 1
    flameGroup.add(body)

    const coreGeometry = bodyGeometry.clone()
    const coreMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 0.62 },
        uCore: { value: new THREE.Color('#fff8df') },
        uMid: { value: new THREE.Color('#ffc46b') },
        uEdge: { value: new THREE.Color('#e2671f') },
      },
      vertexShader: BODY_VERTEX_SHADER,
      fragmentShader: BODY_FRAGMENT_SHADER,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })

    const core = new THREE.Mesh(coreGeometry, coreMaterial)
    core.scale.setScalar(0.56)
    core.renderOrder = 2
    flameGroup.add(core)

    const emberGeometry = createEmbers(preset.particles)
    const emberMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: pixelRatio },
        uWarm: { value: new THREE.Color('#ffca7a') },
        uTier: { value: new THREE.Color(theme.color) },
      },
      vertexShader: EMBER_VERTEX_SHADER,
      fragmentShader: EMBER_FRAGMENT_SHADER,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })

    const embers = new THREE.Points(emberGeometry, emberMaterial)
    embers.frustumCulled = false
    embers.renderOrder = 3
    scene.add(embers)
    emberUniformsRef.current = {
      uTier: emberMaterial.uniforms.uTier as THREE.Uniform<THREE.Color>,
    }

    let raf = 0
    let elapsed = 0
    let last = performance.now()
    let visible = true
    let frames = 0
    let metricTime = performance.now()

    const render = (time: number) => {
      flameGroup.position.y = Math.sin(time * 1.6) * 2
      renderer.render(scene, camera)
    }

    renderRef.current = () => render(elapsed)

    const animate = () => {
      raf = requestAnimationFrame(animate)

      const now = performance.now()

      if (reducedMotionRef.current || pausedRef.current || !visible || document.hidden) {
        last = now
        return
      }

      const delta = Math.min((now - last) / 1000, 0.05)
      last = now
      elapsed += delta

      emberMaterial.uniforms.uTime.value = elapsed
      bodyMaterial.uniforms.uTime.value = elapsed
      coreMaterial.uniforms.uTime.value = elapsed
      render(elapsed)

      frames += 1

      if (now - metricTime >= 500) {
        onMetricsRef.current?.({
          fps: (frames * 1000) / (now - metricTime),
          drawCalls: renderer.info.render.calls,
          particles: preset.particles,
          dpr: pixelRatio,
          tier: getBadgeTier(daysRef.current),
        })
        frames = 0
        metricTime = now
      }
    }

    const onVisibilityChange = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf)
        raf = 0
        return
      }

      last = performance.now()

      if (!reducedMotionRef.current && !pausedRef.current && visible) {
        raf = requestAnimationFrame(animate)
      }
    }

    const observer = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? false

      if (!visible) {
        cancelAnimationFrame(raf)
        raf = 0
        return
      }

      last = performance.now()

      if (!reducedMotionRef.current && !pausedRef.current) {
        raf = requestAnimationFrame(animate)
      }
    }, { threshold: 0.01 })

    if (reducedMotion) {
      emberMaterial.uniforms.uTime.value = 0
      bodyMaterial.uniforms.uTime.value = 0
      coreMaterial.uniforms.uTime.value = 0
      render(0)
      renderStaticRef.current = () => render(0)
    } else {
      render(0)
      observer.observe(containerRef.current as HTMLDivElement)
      document.addEventListener('visibilitychange', onVisibilityChange)
      raf = requestAnimationFrame(animate)
    }

    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
      document.removeEventListener('visibilitychange', onVisibilityChange)
      renderRef.current = null
      renderStaticRef.current = null
      glowRef.current = null
      emberUniformsRef.current = null

      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Points) {
          object.geometry.dispose()
          disposeMaterial(object.material)
        } else if (object instanceof THREE.Sprite) {
          disposeMaterial(object.material)
        }
      })

      glowTexture.dispose()
      renderer.dispose()
    }
  }, [quality, reducedMotion])

  useEffect(() => {
    const theme = getStreakTierTheme(days)
    const glow = glowRef.current

    if (glow) {
      glow.material.color.set(theme.color)
      glow.material.opacity = theme.tier === 'starter' || theme.tier === 'awakened'
        ? 0.62
        : 0.78
    }

    emberUniformsRef.current?.uTier.value.set(theme.color)

    if (reducedMotionRef.current) {
      renderStaticRef.current?.()
    } else if (pausedRef.current) {
      renderRef.current?.()
    }
  }, [days])

  if (fallback) {
    return (
      <div className="cx-streak-flame-3d cx-streak-flame-3d--fallback">
        <CssStreakFlame />
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className="cx-streak-flame-3d"
      aria-hidden="true"
    >
      <canvas ref={canvasRef} />
    </div>
  )
}

export default StreakFlame3D