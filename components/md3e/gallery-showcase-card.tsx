'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import {
  SCF_API_URL,
  type GalleryPhotoItem,
  type Project,
} from '@/app/data'

const ROTATE_INTERVAL_MS = 6500

function shuffleUrls(urls: string[], avoidFirst?: string): string[] {
  const copy = [...urls]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  if (avoidFirst && copy.length > 1 && copy[0] === avoidFirst) {
    const swapIdx = 1 + Math.floor(Math.random() * (copy.length - 1))
    ;[copy[0], copy[swapIdx]] = [copy[swapIdx], copy[0]]
  }
  return copy
}

function CameraIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
      <circle cx="12" cy="13" r="3" />
    </svg>
  )
}

function ArrowUpRightIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path d="M4.5 11.5 11.5 4.5" />
      <path d="M5.75 4.5H11.5v5.75" />
    </svg>
  )
}

export function GalleryShowcaseCard({
  project,
  initialPhotos,
}: {
  project: Project
  initialPhotos: GalleryPhotoItem[]
}) {
  const initialUrls = initialPhotos
    .map((p) => p.url)
    .filter((u): u is string => Boolean(u))

  const [slots, setSlots] = useState<[string, string]>([
    project.image,
    project.image,
  ])
  const [activeSlot, setActiveSlot] = useState<0 | 1>(0)

  const poolRef = useRef<string[]>(
    initialUrls.length > 0 ? initialUrls : [project.image]
  )
  const queueRef = useRef<string[]>([])
  const activeSlotRef = useRef<0 | 1>(0)
  const currentUrlRef = useRef<string>(project.image)
  const hoveredRef = useRef(false)
  const loadingRef = useRef(false)
  const mountedRef = useRef(true)

  const popNextUrl = useCallback((): string | null => {
    const pool = poolRef.current
    if (pool.length === 0) return null
    if (pool.length === 1) {
      return pool[0] === currentUrlRef.current ? null : pool[0]
    }
    if (queueRef.current.length === 0) {
      queueRef.current = shuffleUrls(pool, currentUrlRef.current)
    }
    return queueRef.current.shift() ?? null
  }, [])

  const transitionToNext = useCallback(
    (retriesLeft = 3) => {
      if (!mountedRef.current || loadingRef.current || retriesLeft <= 0) return
      const nextUrl = popNextUrl()
      if (!nextUrl || nextUrl === currentUrlRef.current) return

      loadingRef.current = true
      const loader = new window.Image()
      loader.decoding = 'async'

      const commitSwap = () => {
        if (!mountedRef.current) return
        const nextSlot: 0 | 1 = activeSlotRef.current === 0 ? 1 : 0
        currentUrlRef.current = nextUrl
        setSlots((prev) =>
          nextSlot === 0 ? [nextUrl, prev[1]] : [prev[0], nextUrl]
        )
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => {
            if (!mountedRef.current) return
            activeSlotRef.current = nextSlot
            setActiveSlot(nextSlot)
            loadingRef.current = false
          })
        })
      }

      loader.onload = () => {
        if (typeof loader.decode === 'function') {
          loader.decode().then(commitSwap, commitSwap)
        } else {
          commitSwap()
        }
      }

      loader.onerror = () => {
        loadingRef.current = false
        if (mountedRef.current && retriesLeft > 1) {
          transitionToNext(retriesLeft - 1)
        }
      }

      loader.src = nextUrl
    },
    [popNextUrl]
  )

  // Background refresh from SCF -> same-origin /api/gallery -> SSG-baked initialPhotos
  useEffect(() => {
    let cancelled = false

    async function syncGallery() {
      const endpoint = SCF_API_URL
        ? SCF_API_URL.includes('?')
          ? `${SCF_API_URL}&type=gallery`
          : `${SCF_API_URL}?type=gallery`
        : '/api/gallery'

      try {
        const res = await fetch(endpoint)
        if (!res.ok) return
        const payload = (await res.json()) as
          | GalleryPhotoItem[]
          | { gallery?: GalleryPhotoItem[] }
        const fresh = Array.isArray(payload) ? payload : payload.gallery || []
        const urls = fresh.map((item) => item.url).filter(Boolean)
        if (!cancelled && urls.length > 0) {
          poolRef.current = urls
          queueRef.current = shuffleUrls(urls, currentUrlRef.current)
        }
      } catch {
        // Pure static export keeps SSG-baked initialPhotos
      }
    }

    syncGallery()
    return () => {
      cancelled = true
    }
  }, [])

  // Shuffle on mount, reveal a random gallery photo, then silently crossfade every 6.5s
  useEffect(() => {
    mountedRef.current = true
    queueRef.current = shuffleUrls(poolRef.current, currentUrlRef.current)

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches

    // Show a fresh random gallery photo shortly after mount
    const initialTimer = window.setTimeout(() => {
      if (!document.hidden) {
        transitionToNext()
      }
    }, 600)

    if (reducedMotion) {
      return () => {
        mountedRef.current = false
        window.clearTimeout(initialTimer)
      }
    }

    const intervalId = window.setInterval(() => {
      if (document.hidden || hoveredRef.current) return
      transitionToNext()
    }, ROTATE_INTERVAL_MS)

    return () => {
      mountedRef.current = false
      window.clearTimeout(initialTimer)
      window.clearInterval(intervalId)
    }
  }, [transitionToNext])

  return (
    <a
      id={`md3e-site-${project.id}`}
      href={project.link}
      target="_blank"
      rel="noopener noreferrer"
      className="md3e-showcase-card md3e-scroll-card lg:col-span-4"
      onMouseEnter={() => {
        hoveredRef.current = true
      }}
      onMouseLeave={() => {
        hoveredRef.current = false
      }}
    >
      {/* 2-slot double-buffered silent crossfade backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {slots.map((src, slotIdx) => (
          <img
            key={slotIdx}
            src={src}
            alt={slotIdx === activeSlot ? project.name : ''}
            width={600}
            height={400}
            loading={slotIdx === 0 ? 'eager' : 'lazy'}
            decoding="async"
            data-active={slotIdx === activeSlot ? 'true' : 'false'}
            className="md3e-gallery-bg-img"
          />
        ))}
      </div>

      {/* Scrim for guaranteed WCAG AAA contrast */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background:
            'linear-gradient(to top, rgb(12 18 32 / 0.88) 0%, rgb(12 18 32 / 0.36) 54%, rgb(12 18 32 / 0.14) 100%)',
        }}
      />

      <div className="relative z-10 flex items-center justify-between p-5">
        <span className="font-mono-num inline-flex items-center gap-1.5 rounded-full bg-[rgb(12_18_32/0.58)] px-3 py-1 text-[0.72rem] font-semibold tracking-[0.1em] text-[#eef3ff] uppercase backdrop-blur-md">
          <CameraIcon />
          <span>{project.tag}</span>
        </span>
      </div>

      <div className="relative z-10 flex items-end justify-between gap-3 p-5 pt-10">
        <div className="min-w-0">
          <div className="font-mono-num text-[0.72rem] tracking-wider text-[#c9d8ff] uppercase">
            {project.subtitle}
          </div>
          <h3 className="font-display mt-0.5 text-2xl font-bold tracking-[-0.02em] text-white">
            {project.name}
          </h3>
          <p className="mt-1 line-clamp-2 text-sm text-[#dbe5ff]/90">
            {project.description}
          </p>
        </div>

        <span className="md3e-showcase-fab" aria-hidden="true">
          <ArrowUpRightIcon />
        </span>
      </div>
    </a>
  )
}
