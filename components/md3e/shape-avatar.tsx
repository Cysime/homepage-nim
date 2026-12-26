import { useId } from 'react'

const SAMPLES = 72

function buildSquirclePath(): string {
  const pts: Array<[number, number]> = []
  const n = 4.2
  for (let i = 0; i < SAMPLES; i++) {
    const theta = (i / SAMPLES) * Math.PI * 2 - Math.PI / 2
    const c = Math.abs(Math.cos(theta))
    const s = Math.abs(Math.sin(theta))
    const r = 0.482 / Math.pow(Math.pow(c, n) + Math.pow(s, n), 1 / n)
    pts.push([0.5 + r * Math.cos(theta), 0.5 + r * Math.sin(theta)])
  }
  let d = `M ${pts[0][0].toFixed(4)} ${pts[0][1].toFixed(4)}`
  for (let i = 1; i < pts.length; i++) {
    d += ` L ${pts[i][0].toFixed(4)} ${pts[i][1].toFixed(4)}`
  }
  return `${d} Z`
}

const SQUIRCLE_PATH = buildSquirclePath()

export function ShapeAvatar({
  src,
  alt,
}: {
  src: string
  alt: string
}) {
  const rawId = useId()
  const clipId = `md3e-avatar-squircle-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`

  return (
    <div id="md3e-shape-avatar" className="md3e-shape-avatar">
      <svg
        width="0"
        height="0"
        aria-hidden="true"
        className="pointer-events-none absolute"
      >
        <defs>
          <clipPath id={clipId} clipPathUnits="objectBoundingBox">
            <path d={SQUIRCLE_PATH} />
          </clipPath>
        </defs>
      </svg>

      {/* Soft tonal expressive halo */}
      <svg
        viewBox="0 0 1 1"
        aria-hidden="true"
        className="pointer-events-none absolute inset-[-4px] h-[calc(100%+8px)] w-[calc(100%+8px)]"
      >
        <path
          d={SQUIRCLE_PATH}
          fill="var(--md-primary-container)"
          opacity="0.9"
        />
      </svg>

      <img
        src={src}
        alt={alt}
        width={100}
        height={100}
        fetchPriority="high"
        decoding="async"
        className="relative h-full w-full object-cover"
        style={{ clipPath: `url(#${clipId})` }}
      />
    </div>
  )
}
