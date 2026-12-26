'use client'

import { useEffect, useId, useRef, useState } from 'react'
import {
  LISTENING_PLAYLIST,
  SCF_API_URL,
  type EnrichedMusicTrack,
} from '@/app/data'
import { enrichPlaylistWithItunes } from '@/lib/music'

const PAGE_SIZE = 3
const ROTATE_INTERVAL_MS = 7000

function MusicNoteIcon() {
  return (
    <svg
      width="15"
      height="15"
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
  const [page, setPage] = useState(0)
  const [open, setOpen] = useState(false)

  const totalPages = Math.max(1, Math.ceil(tracks.length / PAGE_SIZE))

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

  // Gentle auto-rotation across track groups (pauses on hover or reduced motion)
  useEffect(() => {
    if (totalPages <= 1) return
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return
    }
    const timer = window.setInterval(() => {
      if (document.hidden || hoveredRef.current) return
      setPage((prev) => (prev + 1) % totalPages)
    }, ROTATE_INTERVAL_MS)
    return () => window.clearInterval(timer)
  }, [totalPages])

  const safePage = page % totalPages
  const visibleTracks = tracks.slice(
    safePage * PAGE_SIZE,
    safePage * PAGE_SIZE + PAGE_SIZE
  )

  return (
    <article
      id="md3e-music-card"
      aria-labelledby="music-card-heading"
      className="md3e-card md3e-card--music md3e-scroll-card flex h-full flex-col justify-between gap-4 p-5 sm:p-6"
      onMouseEnter={() => {
        hoveredRef.current = true
      }}
      onMouseLeave={() => {
        hoveredRef.current = false
      }}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[0.72rem] font-semibold tracking-[0.12em] text-[var(--md-tertiary)] uppercase">
            <MusicNoteIcon />
            <span className="font-mono-num">APPLE MUSIC · 最近在听</span>
          </div>
          <h3
            id="music-card-heading"
            className="font-display mt-1 text-lg font-bold tracking-[-0.02em] text-[var(--md-on-surface)]"
          >
            最近循环的歌
          </h3>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {totalPages > 1 ? (
            <button
              id="md3e-music-page-btn"
              type="button"
              onClick={() => setPage((p) => (p + 1) % totalPages)}
              className="md3e-music-chip-btn font-mono-num"
              aria-label={`切换到下一组歌曲（当前第 ${safePage + 1} / ${totalPages} 组）`}
              title="切换另一组歌曲"
            >
              {safePage + 1}/{totalPages}
            </button>
          ) : null}

          <button
            id="md3e-music-all-btn"
            type="button"
            className="md3e-music-chip-btn"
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

      <div className="md3e-music-list">
        {visibleTracks.map((track) => (
          <a
            key={track.id}
            href={track.appleMusicUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="md3e-music-row group"
            title={`在 Apple Music 中打开 ${track.title} — ${track.artist}`}
          >
            <img
              src={track.artworkUrl}
              alt={`${track.title} 专辑封面`}
              width={44}
              height={44}
              loading="lazy"
              decoding="async"
              className="h-11 w-11 shrink-0 rounded-xl bg-[var(--md-surface-high)] object-cover shadow-xs"
            />
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold leading-snug">
                {track.title}
              </div>
              <div className="mt-0.5 truncate text-xs opacity-75">
                {track.artist}
              </div>
            </div>
            <span
              aria-hidden="true"
              className="shrink-0 text-xs opacity-45 transition-opacity group-hover:opacity-100"
            >
              ↗
            </span>
          </a>
        ))}
      </div>

      {/* Native Popover showing all tracks at once */}
      <div
        ref={popoverRef}
        id={popoverId}
        popover="auto"
        className="md3e-popover md3e-popover--below max-h-[22rem] w-[19rem] overflow-y-auto"
        style={{ positionAnchor: anchorName } as React.CSSProperties}
      >
        <div className="px-3 py-1.5 text-xs font-semibold tracking-wider text-[var(--md-outline)] uppercase">
          Apple Music · 全部 {tracks.length} 首
        </div>
        <div className="flex flex-col gap-0.5">
          {tracks.map((track) => (
            <a
              key={track.id}
              href={track.appleMusicUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => popoverRef.current?.hidePopover?.()}
              className="md3e-popover-action"
            >
              <img
                src={track.artworkUrl}
                alt=""
                width={32}
                height={32}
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
              <span aria-hidden="true" className="text-xs opacity-55">
                ↗
              </span>
            </a>
          ))}
        </div>
      </div>
    </article>
  )
}
