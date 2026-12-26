'use client'

import { useState, type PointerEvent, type ReactNode } from 'react'

interface ParallaxProps {
  children: ReactNode
  className?: string
  factor?: number
  lift?: number
  scale?: number
}

export function Parallax({
  children,
  className = '',
  factor = 0.1,
  lift = 8,
  scale = 1.1,
}: ParallaxProps) {
  const [offset, setOffset] = useState<{ x: number; y: number } | null>(null)

  const handlePointer = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return
    }
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect()
    setOffset({
      x: e.clientX - left - width / 2,
      y: e.clientY - top - height / 2,
    })
  }

  const transform = offset
    ? `translate(${offset.x * factor}px, ${offset.y * factor - lift}px) scale(${scale})`
    : 'none'

  return (
    <div
      className={`relative shrink-0 ${offset ? 'z-10' : ''} ${className}`.trim()}
      onPointerEnter={handlePointer}
      onPointerMove={handlePointer}
      onPointerLeave={() => setOffset(null)}
    >
      <div
        className="h-full w-full"
        style={{
          transition: 'transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
          transform,
        }}
      >
        {children}
      </div>
    </div>
  )
}
