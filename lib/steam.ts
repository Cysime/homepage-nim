import { XMLParser } from 'fast-xml-parser'
import {
  STEAM_FALLBACK_GAMES,
  STEAM_PROFILE_URL,
  type SteamGameItem,
  type SteamRecentPayload,
} from '@/app/data'

const STEAM_CDN = (appId: number) =>
  `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${appId}/header.jpg`

function roundHours(minutes?: number): number | undefined {
  if (typeof minutes !== 'number' || Number.isNaN(minutes) || minutes <= 0) {
    return undefined
  }
  return Math.round((minutes / 60) * 10) / 10
}

/**
 * Tier 1: Official Steam Web API (requires STEAM_API_KEY + STEAM_ID)
 */
async function fetchViaSteamWebApi(
  apiKey: string,
  steamId: string,
  limit: number
): Promise<SteamRecentPayload | null> {
  try {
    const [recentRes, summaryRes] = await Promise.all([
      fetch(
        `https://api.steampowered.com/IPlayerService/GetRecentlyPlayedGames/v1/?key=${encodeURIComponent(apiKey)}&steamid=${encodeURIComponent(steamId)}&count=${limit}&format=json`,
        { next: { revalidate: 1800 } } as RequestInit
      ),
      fetch(
        `https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v2/?key=${encodeURIComponent(apiKey)}&steamids=${encodeURIComponent(steamId)}`,
        { next: { revalidate: 300 } } as RequestInit
      ),
    ])

    if (!recentRes.ok) return null

    const recentData = (await recentRes.json()) as {
      response?: {
        games?: Array<{
          appid: number
          name: string
          playtime_2weeks?: number
          playtime_forever?: number
        }>
      }
    }

    const summaryData = summaryRes.ok
      ? ((await summaryRes.json()) as {
          response?: {
            players?: Array<{
              personaname?: string
              profileurl?: string
              gameextrainfo?: string
            }>
          }
        })
      : null

    const player = summaryData?.response?.players?.[0]
    const rawGames = recentData.response?.games || []
    if (rawGames.length === 0) return null

    const games: SteamGameItem[] = rawGames.slice(0, limit).map((g) => ({
      appId: g.appid,
      name: g.name,
      playtime2WeeksHours: roundHours(g.playtime_2weeks),
      playtimeForeverHours: roundHours(g.playtime_forever),
      headerImage: STEAM_CDN(g.appid),
      storeUrl: `https://store.steampowered.com/app/${g.appid}/`,
    }))

    return {
      source: 'api',
      profileUrl:
        player?.profileurl ||
        `https://steamcommunity.com/profiles/${steamId}/`,
      personaName: player?.personaname,
      currentlyPlaying: player?.gameextrainfo,
      games,
    }
  } catch {
    return null
  }
}

/**
 * Tier 2: Zero-key Public Steam Profile XML (works when Steam Game Details are Public)
 */
async function fetchViaPublicProfileXml(
  steamIdOrVanity: { steamId?: string; vanity?: string },
  limit: number
): Promise<SteamRecentPayload | null> {
  const baseUrl = steamIdOrVanity.steamId
    ? `https://steamcommunity.com/profiles/${encodeURIComponent(steamIdOrVanity.steamId)}`
    : steamIdOrVanity.vanity
      ? `https://steamcommunity.com/id/${encodeURIComponent(steamIdOrVanity.vanity)}`
      : ''

  if (!baseUrl) return null

  try {
    const res = await fetch(`${baseUrl}/?xml=1`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; HomepageSteamFetcher/1.0)',
      },
      next: { revalidate: 1800 },
    } as RequestInit)

    if (!res.ok) return null
    const xmlText = await res.text()
    const parser = new XMLParser({ ignoreAttributes: true })
    const parsed = parser.parse(xmlText) as {
      profile?: {
        steamID?: string
        inGameInfo?: { gameName?: string }
        mostPlayedGames?: {
          mostPlayedGame?:
            | Array<{
                gameName?: string
                gameLink?: string
                hoursPlayed?: number | string
                hoursOnRecord?: number | string
              }>
            | {
                gameName?: string
                gameLink?: string
                hoursPlayed?: number | string
                hoursOnRecord?: number | string
              }
        }
      }
    }

    const profile = parsed.profile
    const raw = profile?.mostPlayedGames?.mostPlayedGame
    const list = Array.isArray(raw) ? raw : raw ? [raw] : []
    if (list.length === 0) return null

    const games: SteamGameItem[] = []
    for (const item of list.slice(0, limit)) {
      const link = String(item.gameLink || '')
      const idMatch = link.match(/\/app\/(\d+)/)
      const appId = idMatch ? Number(idMatch[1]) : 0
      if (!appId || !item.gameName) continue
      const h2w = Number(String(item.hoursPlayed || '').replace(/,/g, ''))
      const hAll = Number(String(item.hoursOnRecord || '').replace(/,/g, ''))
      games.push({
        appId,
        name: String(item.gameName),
        playtime2WeeksHours: !Number.isNaN(h2w) && h2w > 0 ? h2w : undefined,
        playtimeForeverHours:
          !Number.isNaN(hAll) && hAll > 0 ? hAll : undefined,
        headerImage: STEAM_CDN(appId),
        storeUrl: `https://store.steampowered.com/app/${appId}/`,
      })
    }

    if (games.length === 0) return null

    return {
      source: 'xml',
      profileUrl: `${baseUrl}/`,
      personaName: profile?.steamID,
      currentlyPlaying: profile?.inGameInfo?.gameName,
      games,
    }
  } catch {
    return null
  }
}

export async function resolveSteamRecentGames(
  limit = 3
): Promise<SteamRecentPayload> {
  const apiKey = process.env.STEAM_API_KEY
  const steamId = process.env.STEAM_ID
  const vanity = process.env.STEAM_VANITY

  if (apiKey && steamId) {
    const apiPayload = await fetchViaSteamWebApi(apiKey, steamId, limit)
    if (apiPayload) return apiPayload
  }

  if (steamId || vanity) {
    const xmlPayload = await fetchViaPublicProfileXml(
      { steamId, vanity },
      limit
    )
    if (xmlPayload) return xmlPayload
  }

  return {
    source: 'fallback',
    profileUrl: steamId
      ? `https://steamcommunity.com/profiles/${steamId}/`
      : vanity
        ? `https://steamcommunity.com/id/${vanity}/`
        : STEAM_PROFILE_URL,
    games: STEAM_FALLBACK_GAMES.slice(0, limit),
  }
}
