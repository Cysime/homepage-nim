import {
  LISTENING_PLAYLIST,
  type EnrichedMusicTrack,
  type MusicTrackSeed,
} from '@/app/data'

const FALLBACK_ARTWORK = '/yukiakari.jpg'

type ItunesSearchResult = {
  trackId?: number
  trackName?: string
  artistName?: string
  collectionName?: string
  trackViewUrl?: string
  artworkUrl100?: string
}

/**
 * Queries Apple's public iTunes Search API (CORS-enabled: Access-Control-Allow-Origin: *)
 * Works identically at build time (SSG), in Cloudflare Workers (Edge), and in pure static browser pages.
 */
export async function lookupItunesTrack(
  seed: MusicTrackSeed
): Promise<EnrichedMusicTrack> {
  const fallbackId = `${seed.title}-${seed.artist}`.toLowerCase()
  const fallbackUrl =
    seed.appleMusicUrl ||
    `https://music.apple.com/search?term=${encodeURIComponent(`${seed.title} ${seed.artist}`)}`

  if (seed.appleMusicUrl && seed.artworkUrl) {
    return {
      id: fallbackId,
      title: seed.title,
      artist: seed.artist,
      album: seed.album,
      appleMusicUrl: seed.appleMusicUrl,
      artworkUrl: seed.artworkUrl,
    }
  }

  const countries = Array.from(
    new Set([seed.country || 'jp', 'hk', 'us', 'cn'])
  )

  for (const country of countries) {
    try {
      const query = encodeURIComponent(`${seed.title} ${seed.artist}`)
      const url = `https://itunes.apple.com/search?term=${query}&entity=song&limit=1&country=${country}`
      const res = await fetch(url, {
        signal: AbortSignal.timeout(4500),
      })
      if (!res.ok) continue

      const json = (await res.json()) as { results?: ItunesSearchResult[] }
      const hit = json.results?.[0]
      if (hit && hit.artworkUrl100) {
        const hiResArt = hit.artworkUrl100.replace('100x100bb', '800x800bb')
        return {
          id: String(hit.trackId || fallbackId),
          title: seed.title || hit.trackName || 'Unknown Track',
          artist: seed.artist || hit.artistName || 'Unknown Artist',
          album: hit.collectionName,
          appleMusicUrl: seed.appleMusicUrl || hit.trackViewUrl || fallbackUrl,
          artworkUrl: seed.artworkUrl || hiResArt,
        }
      }
    } catch {
      // Try next storefront or gracefully fall back
    }
  }

  return {
    id: fallbackId,
    title: seed.title,
    artist: seed.artist,
    appleMusicUrl: fallbackUrl,
    artworkUrl: seed.artworkUrl || FALLBACK_ARTWORK,
  }
}

/**
 * Enriches the entire configured playlist in parallel.
 */
export async function enrichPlaylistWithItunes(
  seeds: MusicTrackSeed[] = LISTENING_PLAYLIST
): Promise<EnrichedMusicTrack[]> {
  return Promise.all(seeds.map((seed) => lookupItunesTrack(seed)))
}

/**
 * Server / Edge resolver:
 * 1. If APPLE_MUSIC_DEVELOPER_TOKEN + APPLE_MUSIC_USER_TOKEN exist, fetches live Apple Music recently played tracks.
 * 2. Else if LASTFM_API_KEY + LASTFM_USERNAME exist, fetches live Last.fm recent tracks and matches Apple Music covers.
 * 3. Otherwise enriches LISTENING_PLAYLIST via Apple iTunes Search API.
 */
export async function resolveServerMusicTracks(): Promise<
  EnrichedMusicTrack[]
> {
  const appleDevToken = process.env.APPLE_MUSIC_DEVELOPER_TOKEN
  const appleUserToken = process.env.APPLE_MUSIC_USER_TOKEN

  if (appleDevToken && appleUserToken) {
    try {
      const res = await fetch(
        'https://api.music.apple.com/v1/me/recent/played/tracks?limit=10',
        {
          headers: {
            Authorization: `Bearer ${appleDevToken}`,
            'Music-User-Token': appleUserToken,
          },
          signal: AbortSignal.timeout(5000),
        }
      )
      if (res.ok) {
        const json = (await res.json()) as {
          data?: Array<{
            id: string
            attributes?: {
              name?: string
              artistName?: string
              albumName?: string
              url?: string
              artwork?: { url?: string }
            }
          }>
        }
        const liveTracks = (json.data || [])
          .filter((item) => item.attributes?.name)
          .map((item, idx) => ({
            id: item.id,
            title: item.attributes?.name || '',
            artist: item.attributes?.artistName || '',
            album: item.attributes?.albumName,
            appleMusicUrl:
              item.attributes?.url || 'https://music.apple.com/',
            artworkUrl:
              item.attributes?.artwork?.url
                ?.replace('{w}', '800')
                .replace('{h}', '800') || FALLBACK_ARTWORK,
            nowPlaying: idx === 0,
          }))
        if (liveTracks.length > 0) return liveTracks
      }
    } catch {
      // Fall through to configured playlist
    }
  }

  const lastfmKey = process.env.LASTFM_API_KEY
  const lastfmUser = process.env.LASTFM_USERNAME

  if (lastfmKey && lastfmUser) {
    try {
      const url = `https://ws.audioscrobbler.com/2.0/?method=user.getrecenttracks&user=${encodeURIComponent(lastfmUser)}&api_key=${encodeURIComponent(lastfmKey)}&format=json&limit=8`
      const res = await fetch(url, { signal: AbortSignal.timeout(5000) })
      if (res.ok) {
        const json = (await res.json()) as {
          recenttracks?: {
            track?: Array<{
              name?: string
              artist?: { '#text'?: string }
              '@attr'?: { nowplaying?: string }
            }>
          }
        }
        const rawTracks = json.recenttracks?.track || []
        if (rawTracks.length > 0) {
          const seeds: MusicTrackSeed[] = rawTracks
            .slice(0, 8)
            .filter((t) => t.name)
            .map((t) => ({
              title: t.name || '',
              artist: t.artist?.['#text'] || '',
            }))
          const enriched = await enrichPlaylistWithItunes(seeds)
          if (rawTracks[0]?.['@attr']?.nowplaying === 'true' && enriched[0]) {
            enriched[0].nowPlaying = true
          }
          if (enriched.length > 0) return enriched
        }
      }
    } catch {
      // Fall through to configured playlist
    }
  }

  return enrichPlaylistWithItunes(LISTENING_PLAYLIST)
}
