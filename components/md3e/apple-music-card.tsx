'use client'

import { useEffect, useId, useRef, useState } from 'react'
import {
  LISTENING_PLAYLIST,
  SCF_API_URL,
  type EnrichedMusicTrack,
} from '@/app/data'
import { enrichPlaylistWithItunes } from '@/lib/music'

const ROTATE_INTERVAL_MS = 5500

function MusicNoteIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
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

export function AppleMusicCard({
  initialTracks,
}: {
  initialTracks: EnrichedMusicTrack[]
}) {
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const popoverId = `apple-music-all-${rawId}`
  const anchorName = `--apple-music-all-btn-${rawId}`
  const popoverRef = useRef<HTMLDivElement>(null)
  const hoveredRef = useRef(false)

  const [tracks, setTracks] = useState<EnrichedMusicTrack[]>(initialTracks)
  const [index, setIndex] = useState(0)
  const [open, setOpen] = useState(false)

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

  // Smooth auto-rotation across tracks (pauses on hover, hidden tab, open popover, or reduced motion)
  useEffect(() => {
    if (tracks.length <= 1) return
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return
    }
    const timer = window.setInterval(() => {
      if (document.hidden || hoveredRef.current || open) return
      setIndex((prev) => (prev + 1) % tracks.length)
    }, ROTATE_INTERVAL_MS)
    return () => window.clearInterval(timer)
  }, [tracks.length, open])

  const safeIndex = tracks.length > 0 ? index % tracks.length : 0
  const current = tracks[safeIndex]
  if (!current) return null

  return (
    <article
      id="md3e-music-card"
      aria-labelledby="music-card-heading"
      className="md3e-music-widget md3e-scroll-card h-full"
      onMouseEnter={() => {
        hoveredRef.current = true
      }}
      onMouseLeave={() => {
        hoveredRef.current = false
      }}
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

      {/* Top Overlay Bar: Widget Title Badge + Track Stepper & Full List Popover */}
      <div className="relative z-10 flex items-center justify-between gap-2 p-5">
        <h3
          id="music-card-heading"
          className="inline-flex items-center gap-1.5 rounded-full bg-[rgb(12_18_32/0.58)] px-3 py-1 text-xs font-semibold tracking-wide text-[#eef3ff] backdrop-blur-md"
        >
          <MusicNoteIcon />
          <span>最近在听</span>
        </h3>

        <div className="flex shrink-0 items-center gap-1.5">
          {tracks.length > 1 ? (
            <button
              id="md3e-music-next-btn"
              type="button"
              onClick={() => setIndex((prev) => (prev + 1) % tracks.length)}
              className="md3e-widget-glass-btn font-mono-num"
              aria-label={`切换到下一首（当前 ${safeIndex + 1} / ${tracks.length}）`}
              title="切换下一首"
            >
              <span>
                {safeIndex + 1}/{tracks.length}
              </span>
            </button>
          ) : null}

          <button
            id="md3e-music-all-btn"
            type="button"
            className="md3e-widget-glass-btn"
            aria-label="查看全部最近在听歌曲"
            aria-expanded={open}
            title="查看全部歌曲"
            style={{ anchorName } as React.CSSProperties}
            popoverTarget={popoverId}
          >
            <span>全部</span>
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
        </div>
      </div>

      {/* Bottom Foreground Content: Animated Track Metadata + Apple Music Link FAB */}
      <div className="relative z-10 flex flex-col gap-3 p-5 pt-10">
        <div className="flex items-end justify-between gap-3">
          <a
            href={current.appleMusicUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group min-w-0 flex-1 text-white no-underline"
            title={`在 Apple Music 中打开 ${current.title} — ${current.artist}`}
          >
            <div key={current.id} className="md3e-track-swap">
              {current.album ? (
                <div className="truncate text-[0.72rem] font-medium tracking-wide text-[#c8d8ff]/90">
                  {current.album}
                </div>
              ) : null}
              <div className="font-display mt-0.5 truncate text-2xl font-bold tracking-[-0.02em] text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)] group-hover:text-[#cfe0ff]">
                {current.title}
              </div>
              <div className="mt-0.5 truncate text-sm font-medium text-[#e6efff]/95">
                {current.artist}
              </div>
            </div>
          </a>

          <a
            href={current.appleMusicUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`在 Apple Music 中打开 ${current.title}`}
            title="在 Apple Music 中打开"
            className="md3e-showcase-fab"
          >
            <ArrowUpRightIcon />
          </a>
        </div>

        {/* Interactive Smooth Pill Dots for Direct Track Switching */}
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
                />
              )
            })}
          </div>
        ) : null}
      </div>

      {/* Native Popover showing all tracks */}
      <div
        ref={popoverRef}
        id={popoverId}
        popover="auto"
        className="md3e-popover md3e-popover--below max-h-[22rem] w-[19rem] overflow-y-auto"
        style={{ positionAnchor: anchorName } as React.CSSProperties}
      >
        <div className="px-3 py-1.5 text-xs font-semibold tracking-wider text-[var(--md-outline)] uppercase">
          最近在听 · {tracks.length} 首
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
