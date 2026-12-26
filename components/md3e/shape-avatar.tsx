'use client'

import { useEffect, useId, useRef, useState } from 'react'

type ShapeKey = 'cookie' | 'clover' | 'burst' | 'squircle'

const SHAPES: Array<{ key: ShapeKey; label: string }> = [
  { key: 'cookie', label: '曲奇' },
  { key: 'clover', label: '四叶' },
  { key: 'burst', label: '星芒' },
  { key: 'squircle', label: '方圆' },
]

const SAMPLES = 72

function sampleRadius(shape: ShapeKey, theta: number): number {
  switch (shape) {
    case 'cookie':
      // MD3E 9-sided scalloped cookie
      return 0.448 + 0.046 * Math.cos(9 * theta)
    case 'clover':
      // MD3E 4-leaf organic clover
      return 0.415 + 0.078 * Math.cos(4 * (theta - Math.PI / 4))
    case 'burst':
      // MD3E 12-petal soft burst
      return 0.448 + 0.044 * Math.cos(12 * theta)
    case 'squircle': {
      // Superellipse n=4.2
      const c = Math.abs(Math.cos(theta))
      const s = Math.abs(Math.sin(theta))
      const n = 4.2
      const r = 1 / Math.pow(Math.pow(c, n) + Math.pow(s, n), 1 / n)
      return 0.482 * r
    }
  }
}

function getRadii(shape: ShapeKey): number[] {
  const arr: number[] = []
  for (let i = 0; i < SAMPLES; i++) {
    const theta = (i / SAMPLES) * Math.PI * 2
    arr.push(sampleRadius(shape, theta))
  }
  return arr
}

function buildNormalizedPath(radii: number[]): string {
  const pts: Array<[number, number]> = radii.map((r, i) => {
    const theta = (i / SAMPLES) * Math.PI * 2 - Math.PI / 2
    return [0.5 + r * Math.cos(theta), 0.5 + r * Math.sin(theta)]
  })
  let d = `M ${pts[0][0].toFixed(4)} ${pts[0][1].toFixed(4)}`
  for (let i = 1; i < pts.length; i++) {
    d += ` L ${pts[i][0].toFixed(4)} ${pts[i][1].toFixed(4)}`
  }
  return `${d} Z`
}

const PRECOMPUTED: Record<ShapeKey, number[]> = {
  cookie: getRadii('cookie'),
  clover: getRadii('clover'),
  burst: getRadii('burst'),
  squircle: getRadii('squircle'),
}

const INITIAL_PATH = buildNormalizedPath(PRECOMPUTED.cookie)

export function ShapeAvatar({
  src,
  alt,
}: {
  src: string
  alt: string
}) {
  const rawId = useId()
  const clipId = `md3e-avatar-clip-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`
  const [shapeIndex, setShapeIndex] = useState(0)
  const [pathD, setPathD] = useState(INITIAL_PATH)

  const currentRadiiRef = useRef<number[]>([...PRECOMPUTED.cookie])
  const velocityRef = useRef<number[]>(new Array(SAMPLES).fill(0))
  const rafRef = useRef<number | null>(null)

  const currentShape = SHAPES[shapeIndex]

  useEffect(() => {
    const target = PRECOMPUTED[currentShape.key]

    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      currentRadiiRef.current = [...target]
      setPathD(buildNormalizedPath(target))
      return
    }

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
    }

    // Damped spring integration matching MD3E expressive spatial overshoot
    const stiffness = 240
    const damping = 15
    let lastTime = performance.now()

    const step = (now: number) => {
      const dt = Math.min(0.032, (now - lastTime) / 1000)
      lastTime = now

      const cur = currentRadiiRef.current
      const vel = velocityRef.current
      let maxDelta = 0

      for (let i = 0; i < SAMPLES; i++) {
        const force = (target[i] - cur[i]) * stiffness
        vel[i] = (vel[i] + force * dt) * Math.exp(-damping * dt)
        cur[i] += vel[i] * dt
        const delta = Math.abs(target[i] - cur[i]) + Math.abs(vel[i]) * 0.015
        if (delta > maxDelta) maxDelta = delta
      }

      setPathD(buildNormalizedPath(cur))

      if (maxDelta > 0.0004) {
        rafRef.current = requestAnimationFrame(step)
      } else {
        currentRadiiRef.current = [...target]
        velocityRef.current.fill(0)
        setPathD(buildNormalizedPath(target))
        rafRef.current = null
      }
    }

    rafRef.current = requestAnimationFrame(step)
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current)
      }
    }
  }, [currentShape.key])

  const cycleShape = () => {
    setShapeIndex((prev) => (prev + 1) % SHAPES.length)
  }

  return (
    <button
      id="md3e-shape-avatar"
      type="button"
      onClick={cycleShape}
      className="md3e-shape-avatar-btn"
      aria-label={`切换头像 MD3E 图形（当前：${currentShape.label}，点击变形）`}
      title={`点击切换 MD3E 图形（当前：${currentShape.label}）`}
    >
      {/* Hidden normalized clipPath definition */}
      <svg
        width="0"
        height="0"
        aria-hidden="true"
        className="pointer-events-none absolute"
      >
        <defs>
          <clipPath id={clipId} clipPathUnits="objectBoundingBox">
            <path d={pathD} />
          </clipPath>
        </defs>
      </svg>

      {/* Soft tonal expressive halo behind the avatar */}
      <svg
        viewBox="0 0 1 1"
        aria-hidden="true"
        className="pointer-events-none absolute inset-[-4px] h-[calc(100%+8px)] w-[calc(100%+8px)]"
      >
        <path
          d={pathD}
          fill="var(--md-primary-container)"
          opacity="0.9"
        />
      </svg>

      <img
        src={src}
        alt={alt}
        width={104}
        height={104}
        fetchPriority="high"
        decoding="async"
        className="relative h-full w-full object-cover"
        style={{ clipPath: `url(#${clipId})` }}
      />

      <span className="md3e-shape-avatar-badge" aria-hidden="true">
        <span>✦</span>
        <span>{currentShape.label}</span>
      </span>
    </button>
  )
}
