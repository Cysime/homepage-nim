'use client'

import { useCallback, useEffect, useId, useRef, useState } from 'react'
import {
  LISTENING_PLAYLIST,
  SCF_API_URL,
  type EnrichedMusicTrack,
} from '@/app/data'
import { enrichPlaylistWithItunes } from '@/lib/music'

function MusicNoteIcon() {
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
      <path d="M9 18V5l12-2v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="18" cy="16" r="3" />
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

function OverflowMarquee({
  text,
  className = '',
}: {
  text: string
  className?: string
}) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const innerRef = useRef<HTMLSpanElement>(null)
  const [overflowPx, setOverflowPx] = useState(0)

  useEffect(() => {
    const wrap = wrapRef.current
    const inner = innerRef.current
    if (!wrap || !inner) return

    let active = true
    const measure = () => {
      if (!active) return
      const style = window.getComputedStyle(wrap)
      const padLeft = parseFloat(style.paddingLeft) || 0
      const visibleWidth = wrap.clientWidth - padLeft
      const diff = Math.ceil(inner.scrollWidth - visibleWidth)
      setOverflowPx(diff > 2 ? diff : 0)
    }

    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(wrap)
    ro.observe(inner)
    document.fonts?.ready.then(measure).catch(() => {})

    return () => {
      active = false
      ro.disconnect()
    }
  }, [text])

  const isOverflowing = overflowPx > 0
  const shiftPx = isOverflowing ? overflowPx + 14 : 0
  const durationMs = isOverflowing
    ? Math.max(4600, Math.min(13000, shiftPx * 36 + 2400))
    : 0

  return (
    <div
      ref={wrapRef}
      className={`md3e-marquee-wrap ${className}`}
      data-overflowing={isOverflowing ? 'true' : 'false'}
    >
      <span
        ref={innerRef}
        className="md3e-marquee-inner"
        style={
          isOverflowing
            ? ({
                '--marquee-shift': `-${shiftPx}px`,
                '--marquee-duration': `${durationMs}ms`,
              } as React.CSSProperties)
            : undefined
        }
      >
        {text}
      </span>
    </div>
  )
}

export function AppleMusicCard({
  initialTracks,
}: {
  initialTracks: EnrichedMusicTrack[]
}) {
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const popoverId = `apple-music-all-${rawId}`
  const anchorName = `--apple-music-fab-${rawId}`
  const popoverRef = useRef<HTMLDivElement>(null)

  const [tracks, setTracks] = useState<EnrichedMusicTrack[]>(initialTracks)
  const [index, setIndex] = useState(0)
  const [open, setOpen] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [tabHidden, setTabHidden] = useState(false)

  // Hybrid runtime sync (SCF -> same-origin Edge /api/music -> browser iTunes fallback)
  useEffect(() => {
    let cancelled = false

    async function syncMusic() {
      if (SCF_API_URL) {
        try {
          const url = SCF_API_URL.includes('?')
            ? `${SCF_API_URL}&type=music`
            : `${SCF_API_URL}?type=music`
          const res = await fetch(url)
          if (res.ok) {
            const payload = (await res.json()) as
              | EnrichedMusicTrack[]
              | { tracks?: EnrichedMusicTrack[] }
            const fresh = Array.isArray(payload) ? payload : payload.tracks || []
            if (!cancelled && fresh.length > 0) {
              setTracks(fresh)
              return
            }
          }
        } catch {
          // Fall through
        }
      }

      try {
        const res = await fetch('/api/music')
        if (res.ok) {
          const fresh = (await res.json()) as EnrichedMusicTrack[]
          if (!cancelled && Array.isArray(fresh) && fresh.length > 0) {
            setTracks(fresh)
            return
          }
        }
      } catch {
        // Pure static export keeps SSG-baked initialTracks
      }

      const missingArtwork = initialTracks.some(
        (t) => !t.artworkUrl || t.artworkUrl === '/yukiakari.jpg'
      )
      if (missingArtwork && typeof window !== 'undefined') {
        try {
          const enriched = await enrichPlaylistWithItunes(LISTENING_PLAYLIST)
          if (!cancelled && enriched.length > 0) {
            setTracks(enriched)
          }
        } catch {
          // Keep SSR/SSG tracks
        }
      }
    }

    syncMusic()
    return () => {
      cancelled = true
    }
  }, [initialTracks])

  useEffect(() => {
    const el = popoverRef.current
    if (!el) return
    const onToggle = (e: Event) => {
      setOpen((e as ToggleEvent).newState === 'open')
    }
    el.addEventListener('toggle', onToggle)
    return () => el.removeEventListener('toggle', onToggle)
  }, [])

  useEffect(() => {
    const onVis = () => setTabHidden(document.hidden)
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [])

  const advanceTrack = useCallback(() => {
    if (tracks.length <= 1) return
    setIndex((prev) => (prev + 1) % tracks.length)
  }, [tracks.length])

  const safeIndex = tracks.length > 0 ? index % tracks.length : 0
  const current = tracks[safeIndex]
  if (!current) return null

  const isPaused = hovered || open || tabHidden

  return (
    <article
      id="md3e-music-card"
      aria-labelledby="music-card-heading"
      data-paused={isPaused ? 'true' : 'false'}
      className="md3e-music-widget md3e-scroll-card h-full"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Layered 800x800 Full-Bleed Album Covers with GPU Crossfade & Soft Settle */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {tracks.map((track, idx) => {
          const active = idx === safeIndex
          return (
            <img
              key={track.id}
              src={track.artworkUrl}
              alt=""
              width={800}
              height={800}
              loading={idx === 0 ? 'eager' : 'lazy'}
              decoding="async"
              data-active={active ? 'true' : 'false'}
              className="md3e-widget-bg-img"
            />
          )
        })}
      </div>

      {/* Layer 1: Multi-stop optical dark scrim for guaranteed readability on bright & dark covers */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background:
            'linear-gradient(to top, rgb(8 13 24 / 0.94) 0%, rgb(8 13 24 / 0.64) 44%, rgb(8 13 24 / 0.16) 76%, rgb(8 13 24 / 0.42) 100%)',
        }}
      />

      {/* Layer 2: Progressive bottom frosted backdrop blur behind track text */}
      <div
        aria-hidden="true"
        className="md3e-widget-bottom-frost pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-[58%]"
      />

      {/* Top Overlay Bar: Clean Unified English Pill Badge Only */}
      <div className="relative z-10 flex items-center justify-between gap-2 p-5">
        <h3
          id="music-card-heading"
          className="font-mono-num inline-flex items-center gap-1.5 rounded-full bg-[rgb(12_18_32/0.58)] px-3 py-1 text-[0.72rem] font-semibold tracking-[0.1em] text-[#eef3ff] uppercase backdrop-blur-md"
        >
          <MusicNoteIcon />
          <span>NOW LISTENING</span>
        </h3>
      </div>

      {/* Bottom Foreground Content: Outer flex aligns FAB to exact same baseline as Photography & Illustration */}
      <div className="relative z-10 flex items-end justify-between gap-3 p-5 pt-10">
        <div className="flex min-w-0 flex-1 flex-col gap-2.5">
          <a
            href={current.appleMusicUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group block min-w-0 text-white no-underline"
            title={`在 Apple Music 中打开 ${current.title} — ${current.artist}`}
          >
            <div key={current.id} className="md3e-track-swap min-w-0">
              {current.album ? (
                <OverflowMarquee
                  text={current.album}
                  className="text-[0.72rem] font-medium tracking-wide text-[#c8d8ff]/90"
                />
              ) : null}
              <OverflowMarquee
                text={current.title}
                className="font-display mt-0.5 text-2xl font-bold tracking-[-0.02em] text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)] group-hover:text-[#cfe0ff]"
              />
              <OverflowMarquee
                text={current.artist}
                className="mt-0.5 text-sm font-medium text-[#e6efff]/95"
              />
            </div>
          </a>

          {/* Interactive Smooth Pill Dots with 5-Second Synchronized Progress Fill */}
          {tracks.length > 1 ? (
            <div
              role="tablist"
              aria-label="切换展示曲目"
              className="flex items-center gap-1.5"
            >
              {tracks.map((track, idx) => {
                const active = idx === safeIndex
                return (
                  <button
                    key={track.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`切换到 ${track.title} — ${track.artist}`}
                    onClick={() => setIndex(idx)}
                    className="md3e-widget-dot"
                    data-active={active ? 'true' : 'false'}
                  >
                    {active ? (
                      <span
                        key={`progress-${safeIndex}`}
                        className="md3e-widget-dot-fill"
                        onAnimationEnd={advanceTrack}
                      />
                    ) : null}
                  </button>
                )
              })}
            </div>
          ) : null}
        </div>

        <button
          id="md3e-music-all-btn"
          type="button"
          className="md3e-showcase-fab cursor-pointer border-none"
          aria-label="查看全部最近在听歌曲"
          aria-expanded={open}
          title="查看全部歌曲"
          style={{ anchorName } as React.CSSProperties}
          popoverTarget={popoverId}
        >
          <ArrowUpRightIcon />
        </button>
      </div>

      {/* Native Popover showing all tracks */}
      <div
        ref={popoverRef}
        id={popoverId}
        popover="auto"
        className="md3e-popover md3e-popover--above-end max-h-[22rem] w-[19rem] overflow-y-auto"
        style={{ positionAnchor: anchorName } as React.CSSProperties}
      >
        <div className="font-mono-num px-3 py-1.5 text-[0.7rem] font-semibold tracking-wider text-[var(--md-outline)] uppercase">
          NOW LISTENING · {tracks.length} TRACKS
        </div>
        <div className="flex flex-col gap-0.5">
          {tracks.map((track, idx) => {
            const active = idx === safeIndex
            return (
              <div
                key={track.id}
                className={`flex items-center gap-1 rounded-xl pr-1 ${
                  active
                    ? 'bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)]'
                    : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setIndex(idx)
                    popoverRef.current?.hidePopover?.()
                  }}
                  className="md3e-popover-action flex-1"
                >
                  <img
                    src={track.artworkUrl}
                    alt=""
                    width={34}
                    height={34}
                    className="h-8 w-8 shrink-0 rounded-lg object-cover"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">
                      {track.title}
                    </span>
                    <span className="block truncate text-xs opacity-75">
                      {track.artist}
                    </span>
                  </span>
                </button>
                <a
                  href={track.appleMusicUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`在 Apple Music 中打开 ${track.title}`}
                  title="在 Apple Music 中打开"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs opacity-70 no-underline transition-opacity hover:opacity-100"
                >
                  ↗
                </a>
              </div>
            )
          })}
        </div>
      </div>
    </article>
  )
}
