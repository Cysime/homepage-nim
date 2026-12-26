'use client'

import { useCallback, useEffect, useId, useRef, useState } from 'react'
import {
  LISTENING_PLAYLIST,
  SCF_API_URL,
  type EnrichedMusicTrack,
} from '@/app/data'
import { enrichPlaylistWithItunes } from '@/lib/music'

const ROTATE_INTERVAL_MS = 5200

// Pre-computed seamless 32px-period sine wave path spanning 544px
const WAVY_PATH = (() => {
  const period = 32
  const count = 18
  const amp = 4.2
  const mid = 8
  let d = `M 0 ${mid}`
  for (let i = 0; i < count; i++) {
    const x0 = i * period
    const x1 = x0 + period * 0.25
    const x2 = x0 + period * 0.5
    const x3 = x0 + period * 0.75
    const x4 = x0 + period
    d += ` Q ${x1} ${mid - amp}, ${x2} ${mid} Q ${x3} ${mid + amp}, ${x4} ${mid}`
  }
  return d
})()

export function ExpressiveMusicCard({
  initialTracks,
}: {
  initialTracks: EnrichedMusicTrack[]
}) {
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const queuePopoverId = `music-queue-${rawId}`
  const queueAnchorName = `--music-queue-btn-${rawId}`
  const queuePopoverRef = useRef<HTMLDivElement>(null)

  const [tracks, setTracks] = useState<EnrichedMusicTrack[]>(initialTracks)
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [queueOpen, setQueueOpen] = useState(false)
  const hoveredRef = useRef(false)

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
        // Pure static export without /api/music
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
    const el = queuePopoverRef.current
    if (!el) return
    const onToggle = (e: Event) => {
      const te = e as ToggleEvent
      setQueueOpen(te.newState === 'open')
    }
    el.addEventListener('toggle', onToggle)
    return () => el.removeEventListener('toggle', onToggle)
  }, [])

  const goStep = useCallback(
    (delta: number) => {
      if (tracks.length <= 1) return
      setIndex((prev) => (prev + delta + tracks.length) % tracks.length)
    },
    [tracks.length]
  )

  useEffect(() => {
    if (tracks.length <= 1 || paused) return
    const timer = window.setInterval(() => {
      if (document.hidden || hoveredRef.current) return
      goStep(1)
    }, ROTATE_INTERVAL_MS)
    return () => window.clearInterval(timer)
  }, [tracks.length, paused, goStep])

  const current = tracks[index] || tracks[0]
  if (!current) return null

  const isPlaying = !paused
  const upNextIndices =
    tracks.length > 2
      ? [(index + 1) % tracks.length, (index + 2) % tracks.length]
      : tracks.length === 2
        ? [(index + 1) % tracks.length]
        : []

  return (
    <section
      id="md3e-music-card"
      aria-label="Apple Music 正在听"
      className="md3e-card md3e-card--music h-full overflow-hidden p-6 sm:p-7"
      onMouseEnter={() => {
        hoveredRef.current = true
      }}
      onMouseLeave={() => {
        hoveredRef.current = false
      }}
    >
      {/* Subtle ambient artwork glow */}
      {current.artworkUrl ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-12 h-44 w-44 rounded-full opacity-25 blur-3xl transition-opacity duration-500"
          style={{
            backgroundImage: `url(${current.artworkUrl})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
      ) : null}

      <div className="md3e-music-inner relative z-10">
        {/* Top Row: Eyebrow + Queue Popover Trigger */}
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 rounded-full bg-[color-mix(in_oklab,var(--md-surface-lowest)_52%,transparent)] px-3 py-1 text-xs font-semibold tracking-wide text-[var(--md-tertiary)]">
            <span
              aria-hidden="true"
              className={`h-2 w-2 rounded-full bg-[var(--md-tertiary)] ${
                isPlaying ? 'motion-safe:animate-pulse' : 'opacity-50'
              }`}
            />
            <span>{current.nowPlaying ? 'NOW PLAYING' : 'APPLE MUSIC'}</span>
          </span>

          <div className="flex items-center gap-1.5">
            <span className="font-mono-num text-xs text-[var(--md-on-surface-variant)]">
              {String(index + 1).padStart(2, '0')} /{' '}
              {String(tracks.length).padStart(2, '0')}
            </span>
            <button
              id="md3e-music-queue-btn"
              type="button"
              className="md3e-icon-tonal-btn"
              aria-label="展开常听歌单"
              aria-expanded={queueOpen}
              title="查看常听歌单"
              style={{ anchorName: queueAnchorName } as React.CSSProperties}
              popoverTarget={queuePopoverId}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M21 15V6" />
                <path d="M18.5 18a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />
                <path d="M12 12H3" />
                <path d="M16 6H3" />
                <path d="M12 18H3" />
              </svg>
            </button>
          </div>
        </div>

        {/* Middle Row: Album Art + Track Info */}
        <div className="md3e-music-header">
          <a
            href={current.appleMusicUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="md3e-music-cover-wrap group block"
            aria-label={`在 Apple Music 中打开 ${current.title}`}
          >
            {current.artworkUrl ? (
              <img
                key={current.id}
                src={current.artworkUrl}
                alt={`${current.title} 专辑封面`}
                width={88}
                height={88}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)]">
                <svg
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path d="M9 18V5l12-2v13" />
                  <circle cx="6" cy="18" r="3" />
                  <circle cx="18" cy="16" r="3" />
                </svg>
              </div>
            )}
          </a>

          <div className="min-w-0 flex-1">
            <a
              href={current.appleMusicUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-display block truncate text-xl font-bold tracking-[-0.02em] text-[var(--md-on-surface)] no-underline transition-colors hover:text-[var(--md-primary)]"
            >
              {current.title}
            </a>
            <p className="mt-0.5 truncate text-sm font-medium text-[var(--md-on-surface-variant)]">
              {current.artist}
            </p>
            {current.album ? (
              <p className="mt-0.5 truncate text-xs text-[var(--md-outline)]">
                {current.album}
              </p>
            ) : null}
          </div>
        </div>

        {/* Bottom Group: Iconic MD3E Wavy Progress Bar + Controls + Up Next Chips */}
        <div className="flex flex-col gap-3.5">
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <div
                className="md3e-wavy-track"
                data-playing={isPlaying ? 'true' : 'false'}
                aria-hidden="true"
              >
                <svg
                  viewBox="0 0 544 16"
                  preserveAspectRatio="none"
                  className="md3e-wavy-svg"
                >
                  <path
                    d={WAVY_PATH}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    className="md3e-wavy-path"
                  />
                </svg>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                id="md3e-music-prev"
                type="button"
                onClick={() => goStep(-1)}
                className="md3e-icon-tonal-btn"
                aria-label="上一首"
                title="上一首"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M6 6h2v12H6zm3.5 6 8.5 6V6z" />
                </svg>
              </button>

              <button
                id="md3e-music-play-fab"
                type="button"
                onClick={() => setPaused((p) => !p)}
                data-playing={isPlaying ? 'true' : 'false'}
                className="md3e-play-fab"
                aria-label={isPlaying ? '暂停轮播' : '继续轮播'}
                title={isPlaying ? '暂停轮播' : '继续轮播'}
              >
                {isPlaying ? (
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <rect x="6" y="5" width="4.2" height="14" rx="1.5" />
                    <rect x="13.8" y="5" width="4.2" height="14" rx="1.5" />
                  </svg>
                ) : (
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M8 5.5v13l11-6.5z" />
                  </svg>
                )}
              </button>

              <button
                id="md3e-music-next"
                type="button"
                onClick={() => goStep(1)}
                className="md3e-icon-tonal-btn"
                aria-label="下一首"
                title="下一首"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
                </svg>
              </button>
            </div>
          </div>

          {upNextIndices.length > 0 ? (
            <div className="flex flex-wrap items-center gap-1.5 border-t border-[color-mix(in_oklab,var(--md-outline-variant)_38%,transparent)] pt-3">
              <span className="font-mono-num mr-0.5 text-[0.68rem] font-semibold tracking-wider text-[var(--md-outline)] uppercase">
                NEXT
              </span>
              {upNextIndices.map((idx) => {
                const nextTrack = tracks[idx]
                if (!nextTrack) return null
                return (
                  <button
                    key={nextTrack.id}
                    type="button"
                    onClick={() => setIndex(idx)}
                    className="inline-flex max-w-[11rem] cursor-pointer items-center gap-1.5 rounded-full border-none bg-[color-mix(in_oklab,var(--md-surface-lowest)_50%,transparent)] px-2.5 py-1 text-xs font-medium text-[var(--md-on-surface-variant)] transition-colors hover:bg-[var(--md-primary-container)] hover:text-[var(--md-on-primary-container)]"
                  >
                    <span className="truncate">{nextTrack.title}</span>
                  </button>
                )
              })}
            </div>
          ) : null}
        </div>
      </div>

      {/* Native Popover Playlist Drawer */}
      <div
        ref={queuePopoverRef}
        id={queuePopoverId}
        popover="auto"
        className="md3e-popover md3e-popover--below w-[18.5rem] max-h-[20rem] overflow-y-auto"
        style={{ positionAnchor: queueAnchorName } as React.CSSProperties}
      >
        <div className="px-3 py-1.5 text-xs font-semibold tracking-wider text-[var(--md-outline)] uppercase">
          常听歌单 · {tracks.length} 首
        </div>
        <div className="flex flex-col gap-0.5">
          {tracks.map((track, idx) => {
            const active = idx === index
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => {
                  setIndex(idx)
                  queuePopoverRef.current?.hidePopover?.()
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
                {active ? (
                  <span
                    aria-hidden="true"
                    className="text-xs font-bold text-[var(--md-primary)]"
                  >
                    ●
                  </span>
                ) : null}
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
