'use client'

import { useEffect, useId, useRef, useState } from 'react'
import {
  LISTENING_PLAYLIST,
  SCF_API_URL,
  type EnrichedMusicTrack,
} from '@/app/data'
import { enrichPlaylistWithItunes } from '@/lib/music'

const ROTATE_INTERVAL_MS = 6000

export function NowListeningStatus({
  initialTracks,
}: {
  initialTracks: EnrichedMusicTrack[]
}) {
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const popoverId = `listening-list-${rawId}`
  const anchorName = `--listening-list-btn-${rawId}`
  const popoverRef = useRef<HTMLDivElement>(null)
  const hoveredRef = useRef(false)

  const [tracks, setTracks] = useState<EnrichedMusicTrack[]>(initialTracks)
  const [index, setIndex] = useState(0)
  const [open, setOpen] = useState(false)

  // Hybrid runtime sync (SCF -> same-origin Edge API -> browser iTunes CORS fallback)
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
        // Pure static export
      }

      const missingArtwork = initialTracks.some((t) => !t.artworkUrl)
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

  // Gentle background status rotation (pauses on hover, hidden tab, or reduced motion)
  useEffect(() => {
    if (tracks.length <= 1) return
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return
    }
    const timer = window.setInterval(() => {
      if (document.hidden || hoveredRef.current) return
      setIndex((prev) => (prev + 1) % tracks.length)
    }, ROTATE_INTERVAL_MS)
    return () => window.clearInterval(timer)
  }, [tracks.length])

  const current = tracks[index] || tracks[0]
  if (!current) return null

  return (
    <div
      id="md3e-listening-status"
      aria-label="Apple Music 最近在听状态"
      className="md3e-status-strip"
      onMouseEnter={() => {
        hoveredRef.current = true
      }}
      onMouseLeave={() => {
        hoveredRef.current = false
      }}
    >
      <a
        href={current.appleMusicUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="md3e-status-link group"
        title={`在 Apple Music 中查看 ${current.title} - ${current.artist}`}
      >
        {current.artworkUrl ? (
          <img
            key={current.id}
            src={current.artworkUrl}
            alt={`${current.title} 专辑封面`}
            width={42}
            height={42}
            loading="lazy"
            decoding="async"
            className="h-10 w-10 shrink-0 rounded-xl object-cover shadow-xs"
          />
        ) : (
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--md-primary-container)] text-sm text-[var(--md-on-primary-container)]">
            ♪
          </span>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-[0.7rem] font-semibold tracking-wide text-[var(--md-tertiary)] uppercase">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-[var(--md-tertiary)]"
            />
            <span>{current.nowPlaying ? '正在听' : '最近在听'} · Apple Music</span>
          </div>
          <div className="mt-0.5 flex items-baseline gap-1.5 truncate">
            <span className="truncate text-sm font-semibold text-[var(--md-on-surface)] transition-colors group-hover:text-[var(--md-primary)]">
              {current.title}
            </span>
            <span className="shrink-0 text-xs text-[var(--md-on-surface-variant)]">
              — {current.artist}
            </span>
          </div>
        </div>
      </a>

      <button
        id="md3e-listening-list-btn"
        type="button"
        className="md3e-status-pill-btn"
        aria-label="查看常听歌单"
        aria-expanded={open}
        title="查看常听歌单"
        style={{ anchorName } as React.CSSProperties}
        popoverTarget={popoverId}
      >
        <span className="font-mono-num">
          {index + 1}/{tracks.length}
        </span>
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
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {/* Native Popover Playlist Reference */}
      <div
        ref={popoverRef}
        id={popoverId}
        popover="auto"
        className="md3e-popover md3e-popover--below max-h-[20rem] w-[18.5rem] overflow-y-auto"
        style={{ positionAnchor: anchorName } as React.CSSProperties}
      >
        <div className="px-3 py-1.5 text-xs font-semibold tracking-wider text-[var(--md-outline)] uppercase">
          Apple Music 常听 · {tracks.length} 首
        </div>
        <div className="flex flex-col gap-0.5">
          {tracks.map((track, idx) => {
            const active = idx === index
            return (
              <a
                key={track.id}
                href={track.appleMusicUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  setIndex(idx)
                  popoverRef.current?.hidePopover?.()
                }}
                className={`md3e-popover-action ${
                  active
                    ? 'bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)]'
                    : ''
                }`}
              >
                {track.artworkUrl ? (
                  <img
                    src={track.artworkUrl}
                    alt=""
                    width={28}
                    height={28}
                    className="h-7 w-7 shrink-0 rounded-md object-cover"
                  />
                ) : (
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[var(--md-surface-container)] text-xs">
                    ♪
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">
                    {track.title}
                  </span>
                  <span className="block truncate text-xs opacity-75">
                    {track.artist}
                  </span>
                </span>
                <span aria-hidden="true" className="text-xs opacity-60">
                  ↗
                </span>
              </a>
            )
          })}
        </div>
      </div>
    </div>
  )
}
