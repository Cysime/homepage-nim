'use client'

import { useEffect, useState } from 'react'
import { SCF_API_URL, type SteamRecentPayload } from '@/app/data'

function SteamIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M11.98 2a10 10 0 0 0-9.9 8.63l5.35 2.21a2.84 2.84 0 0 1 1.61-.5c.05 0 .11 0 .16.01l2.39-3.46v-.05a3.79 3.79 0 1 1 3.79 3.79h-.09l-3.41 2.43c0 .05.01.1.01.15a2.85 2.85 0 0 1-5.64.59l-3.83-1.58A10 10 0 1 0 11.98 2Zm-3.66 13.73-1.22-.5a2.14 2.14 0 0 0 3.92-.1 2.14 2.14 0 0 0-2.7-1.15l1.26.52a1.57 1.57 0 1 1-1.26 2.89v-1.66Zm7.06-4.37a2.53 2.53 0 1 0-2.53-2.53 2.53 2.53 0 0 0 2.53 2.53Zm0-4.42a1.9 1.9 0 1 1-1.9 1.9 1.9 1.9 0 0 1 1.9-1.9Z" />
    </svg>
  )
}

export function SteamRecentCard({
  initialSteam,
}: {
  initialSteam: SteamRecentPayload
}) {
  const [steam, setSteam] = useState<SteamRecentPayload>(initialSteam)

  // Optional background refresh (SCF -> same-origin Edge /api/steam -> SSG fallback)
  useEffect(() => {
    let cancelled = false

    async function refreshSteam() {
      try {
        const endpoint = SCF_API_URL
          ? SCF_API_URL.includes('?')
            ? `${SCF_API_URL}&type=steam`
            : `${SCF_API_URL}?type=steam`
          : '/api/steam'
        const res = await fetch(endpoint)
        if (!res.ok) return
        const data = (await res.json()) as
          | SteamRecentPayload
          | { steam?: SteamRecentPayload | null }
          | null
        const fresh =
          data && 'games' in data
            ? data
            : data && 'steam' in data
              ? data.steam
              : null
        if (!cancelled && fresh && Array.isArray(fresh.games) && fresh.games.length > 0) {
          setSteam(fresh)
        }
      } catch {
        // Keep SSG / fallback payload
      }
    }

    refreshSteam()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <article
      id="md3e-steam-card"
      aria-labelledby="steam-card-heading"
      className="md3e-card md3e-card--steam md3e-scroll-card flex h-full flex-col justify-between gap-4 p-5 sm:p-6"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[0.72rem] font-semibold tracking-[0.12em] text-[var(--md-tertiary)] uppercase">
            <SteamIcon />
            <span className="font-mono-num">STEAM · 最近游玩</span>
          </div>
          <h3
            id="steam-card-heading"
            className="font-display mt-1 text-lg font-bold tracking-[-0.02em] text-[var(--md-on-surface)]"
          >
            {steam.currentlyPlaying
              ? `正在玩 ${steam.currentlyPlaying}`
              : '最近在玩的游戏'}
          </h3>
        </div>

        <a
          href={steam.profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[2rem] items-center gap-1 rounded-full bg-[color-mix(in_oklab,var(--md-surface-lowest)_60%,transparent)] px-3 text-xs font-semibold text-[var(--md-on-surface-variant)] no-underline transition-colors hover:bg-[var(--md-primary-container)] hover:text-[var(--md-on-primary-container)]"
        >
          <span>主页</span>
          <span aria-hidden="true">↗</span>
        </a>
      </div>

      <div className="md3e-steam-list">
        {steam.games.slice(0, 3).map((game) => (
          <a
            key={game.appId}
            href={game.storeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="md3e-steam-row group"
          >
            <img
              src={game.headerImage}
              alt={game.name}
              width={74}
              height={35}
              loading="lazy"
              decoding="async"
              className="h-9 w-[4.6rem] shrink-0 rounded-lg bg-[var(--md-surface-high)] object-cover"
            />
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold leading-snug">
                {game.name}
              </div>
              <div className="font-mono-num mt-0.5 truncate text-[0.72rem] opacity-75">
                {game.playtime2WeeksHours !== undefined
                  ? `近两周 ${game.playtime2WeeksHours}h`
                  : '最近启动'}
                {game.playtimeForeverHours !== undefined
                  ? ` · 共 ${Math.round(game.playtimeForeverHours)}h`
                  : ''}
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
    </article>
  )
}
