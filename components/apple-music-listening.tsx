'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import {
  LISTENING_PLAYLIST,
  SCF_API_URL,
  type EnrichedMusicTrack,
} from '@/app/data'
import { enrichPlaylistWithItunes } from '@/lib/music'

const ROTATE_INTERVAL_MS = 4800
const TRANSITION_CLEANUP_MS = 560

type TrackSlot = {
  key: string
  track: EnrichedMusicTrack
  state: 'enter' | 'active' | 'leave'
}

export function AppleMusicListening({
  initialTracks,
}: {
  initialTracks: EnrichedMusicTrack[]
}) {
  const [tracks, setTracks] = useState<EnrichedMusicTrack[]>(initialTracks)
  const [index, setIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [isInteracting, setIsInteracting] = useState(false)
  const [slots, setSlots] = useState<TrackSlot[]>(() =>
    initialTracks[0]
      ? [{ key: `${initialTracks[0].id}-0`, track: initialTracks[0], state: 'active' }]
      : []
  )
  const counterRef = useRef(1)

  // Progressive enhancement:
  // 1. If SCF_API_URL is configured, silently pull live tracks in the background.
  // 2. Otherwise if build-time tracks used fallback cover art, enrich directly in browser via CORS-enabled iTunes API.
  useEffect(() => {
    let cancelled = false

    async function syncTracks() {
      try {
        if (SCF_API_URL) {
          const endpoint = SCF_API_URL.includes('?')
            ? `${SCF_API_URL}&type=music`
            : `${SCF_API_URL}?type=music`
          const res = await fetch(endpoint)
          if (res.ok) {
            const data = (await res.json()) as
              | EnrichedMusicTrack[]
              | { tracks?: EnrichedMusicTrack[] }
            const fresh = Array.isArray(data) ? data : data.tracks || []
            if (!cancelled && fresh.length > 0) {
              setTracks(fresh)
              setIndex(0)
              setSlots([
                {
                  key: `${fresh[0].id}-scf`,
                  track: fresh[0],
                  state: 'active',
                },
              ])
              return
            }
          }
        }

        const needsClientEnrich =
          initialTracks.length === 0 ||
          initialTracks.some((t) => t.artworkUrl === '/yukiakari.jpg')

        if (needsClientEnrich) {
          const enriched = await enrichPlaylistWithItunes(LISTENING_PLAYLIST)
          if (!cancelled && enriched.length > 0) {
            setTracks(enriched)
            setIndex(0)
            setSlots([
              {
                key: `${enriched[0].id}-itunes`,
                track: enriched[0],
                state: 'active',
              },
            ])
          }
        }
      } catch {
        // Keep static baked tracks seamlessly
      }
    }

    syncTracks()
    return () => {
      cancelled = true
    }
  }, [initialTracks])

  const advanceTrack = useCallback(
    (nextIdx?: number) => {
      if (tracks.length <= 1) return
      const targetIndex =
        typeof nextIdx === 'number' ? nextIdx : (index + 1) % tracks.length
      const nextTrack = tracks[targetIndex]
      if (!nextTrack) return

      const slotKey = `${nextTrack.id}-${counterRef.current++}`
      setIndex(targetIndex)

      // Stack outgoing track (leave) and incoming track (enter -> active on next frame)
      setSlots((prev) => [
        ...prev
          .filter((s) => s.state === 'active')
          .map((s) => ({ ...s, state: 'leave' as const })),
        { key: slotKey, track: nextTrack, state: 'enter' as const },
      ])

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setSlots((prev) =>
            prev.map((s) =>
              s.key === slotKey ? { ...s, state: 'active' as const } : s
            )
          )
        })
      })

      window.setTimeout(() => {
        setSlots((prev) => prev.filter((s) => s.state !== 'leave'))
      }, TRANSITION_CLEANUP_MS)
    },
    [index, tracks]
  )

  const effectivelyPlaying = !isPaused && !isInteracting && tracks.length > 1

  useEffect(() => {
    if (!effectivelyPlaying) return
    const timer = window.setInterval(() => {
      advanceTrack()
    }, ROTATE_INTERVAL_MS)
    return () => window.clearInterval(timer)
  }, [effectivelyPlaying, advanceTrack])

  const activeTrack = tracks[index] || initialTracks[0]
  if (!activeTrack) return null

  return (
    <div
      id="apple-music-listening"
      className="md3e-listening-bar"
      data-playing={effectivelyPlaying ? 'true' : 'false'}
      onMouseEnter={() => setIsInteracting(true)}
      onMouseLeave={() => setIsInteracting(false)}
      onFocusCapture={() => setIsInteracting(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsInteracting(false)
        }
      }}
    >
      <a
        id="apple-music-current-link"
        href={activeTrack.appleMusicUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="md3e-listening-link"
        title={`在 Apple Music 收听：${activeTrack.title} - ${activeTrack.artist}`}
      >
        <span className="md3e-listening-lead">
          <span className="md3e-eq" aria-hidden="true">
            <span className="md3e-eq-bar" />
            <span className="md3e-eq-bar" />
            <span className="md3e-eq-bar" />
          </span>
          <span>{activeTrack.nowPlaying ? '正在听' : '最近在听'}</span>
        </span>

        <span className="md3e-listening-stack" aria-live="off">
          {slots.map((slot) => (
            <span
              key={slot.key}
              className="md3e-listening-song"
              data-state={slot.state}
            >
              <img
                src={slot.track.artworkUrl}
                alt=""
                width={22}
                height={22}
                loading="eager"
                decoding="async"
                className="md3e-listening-art"
              />
              <span className="md3e-listening-title">{slot.track.title}</span>
              <span className="md3e-listening-artist">{slot.track.artist}</span>
            </span>
          ))}
        </span>
      </a>

      {tracks.length > 1 ? (
        <div className="md3e-listening-controls">
          <button
            id="apple-music-next-btn"
            type="button"
            className="md3e-micro-btn"
            onClick={() => advanceTrack()}
            aria-label="切换下一首曲目"
            title="下一首"
          >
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
              <polygon points="5 4 15 12 5 20 5 4" />
              <line x1="19" y1="5" x2="19" y2="19" />
            </svg>
          </button>
          <button
            id="apple-music-toggle-btn"
            type="button"
            className="md3e-micro-btn"
            onClick={() => setIsPaused((p) => !p)}
            aria-label={isPaused ? '恢复曲目轮播' : '暂停曲目轮播'}
            title={isPaused ? '恢复轮播' : '暂停轮播'}
          >
            {isPaused ? (
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <polygon points="6 4 20 12 6 20 6 4" />
              </svg>
            ) : (
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <rect x="6" y="4" width="4" height="16" rx="1" />
                <rect x="14" y="4" width="4" height="16" rx="1" />
              </svg>
            )}
          </button>
        </div>
      ) : null}
    </div>
  )
}
