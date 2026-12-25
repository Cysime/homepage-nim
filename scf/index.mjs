/**
 * 腾讯云函数 SCF 零依赖动态数据接口（适用于主页纯静态 HTML 托管 + 云函数分离部署）
 *
 * 运行环境：Node.js 18+（无需安装 node_modules，直接粘贴进腾讯云函数在线编辑器即可部署）
 * 触发方式：开启「函数 URL」或「API 网关触发器」
 *
 * 可选环境变量（在腾讯云 SCF 控制台配置）：
 * - RSS_URL: 默认 https://blog.cysi.me/index.xml
 * - ALLOWED_ORIGIN: 默认 *（可设为 https://cysi.me）
 * - APPLE_MUSIC_DEVELOPER_TOKEN + APPLE_MUSIC_USER_TOKEN: 开启官方 Apple Music 实时最近播放
 * - LASTFM_API_KEY + LASTFM_USERNAME: 开启 Last.fm 实时最近播放并自动补全 Apple Music 封面
 *
 * 前端接入方式：
 * 构建静态 HTML 时设置环境变量 NEXT_PUBLIC_SCF_API_URL="https://<你的SCF函数URL>"
 */

const DEFAULT_RSS_URL = process.env.RSS_URL || 'https://blog.cysi.me/index.xml'
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || '*'

const DEFAULT_PLAYLIST = [
  { title: 'First Love', artist: 'Hikaru Utada', country: 'jp' },
  { title: '満ちてゆく', artist: 'Fujii Kaze', country: 'jp' },
  { title: '晴る', artist: 'ヨルシカ', country: 'jp' },
  { title: '普通朋友', artist: '陶喆', country: 'hk' },
  { title: '富士山下', artist: '陈奕迅', country: 'hk' },
  { title: 'Something About Us', artist: 'Daft Punk', country: 'us' },
  { title: '夜に駆ける', artist: 'YOASOBI', country: 'jp' },
  { title: '梦中人', artist: '王菲', country: 'hk' },
]

function corsHeaders() {
  return {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Cache-Control': 'public, max-age=600, stale-while-revalidate=3600',
  }
}

async function lookupItunes(seed) {
  const countries = Array.from(new Set([seed.country || 'jp', 'hk', 'us', 'cn']))
  const fallbackId = `${seed.title}-${seed.artist}`.toLowerCase()
  const fallbackUrl = `https://music.apple.com/search?term=${encodeURIComponent(`${seed.title} ${seed.artist}`)}`

  for (const country of countries) {
    try {
      const q = encodeURIComponent(`${seed.title} ${seed.artist}`)
      const res = await fetch(
        `https://itunes.apple.com/search?term=${q}&entity=song&limit=1&country=${country}`
      )
      if (!res.ok) continue
      const json = await res.json()
      const hit = json.results?.[0]
      if (hit?.artworkUrl100) {
        return {
          id: String(hit.trackId || fallbackId),
          title: seed.title || hit.trackName,
          artist: seed.artist || hit.artistName,
          album: hit.collectionName,
          appleMusicUrl: hit.trackViewUrl || fallbackUrl,
          artworkUrl: hit.artworkUrl100.replace('100x100bb', '160x160bb'),
        }
      }
    } catch {
      // continue
    }
  }

  return {
    id: fallbackId,
    title: seed.title,
    artist: seed.artist,
    appleMusicUrl: fallbackUrl,
    artworkUrl: 'https://blog.cysi.me/img/yukiakari.jpg',
  }
}

async function getMusicTracks() {
  const devToken = process.env.APPLE_MUSIC_DEVELOPER_TOKEN
  const userToken = process.env.APPLE_MUSIC_USER_TOKEN

  if (devToken && userToken) {
    try {
      const res = await fetch(
        'https://api.music.apple.com/v1/me/recent/played/tracks?limit=10',
        {
          headers: {
            Authorization: `Bearer ${devToken}`,
            'Music-User-Token': userToken,
          },
        }
      )
      if (res.ok) {
        const json = await res.json()
        const tracks = (json.data || []).map((item, idx) => ({
          id: item.id,
          title: item.attributes?.name || '',
          artist: item.attributes?.artistName || '',
          album: item.attributes?.albumName,
          appleMusicUrl: item.attributes?.url || 'https://music.apple.com/',
          artworkUrl: (item.attributes?.artwork?.url || '')
            .replace('{w}', '160')
            .replace('{h}', '160'),
          nowPlaying: idx === 0,
        }))
        if (tracks.length > 0) return tracks
      }
    } catch {
      // fallback
    }
  }

  const lastfmKey = process.env.LASTFM_API_KEY
  const lastfmUser = process.env.LASTFM_USERNAME

  if (lastfmKey && lastfmUser) {
    try {
      const res = await fetch(
        `https://ws.audioscrobbler.com/2.0/?method=user.getrecenttracks&user=${encodeURIComponent(lastfmUser)}&api_key=${encodeURIComponent(lastfmKey)}&format=json&limit=8`
      )
      if (res.ok) {
        const json = await res.json()
        const raw = json.recenttracks?.track || []
        const enriched = await Promise.all(
          raw.slice(0, 8).map((t) =>
            lookupItunes({
              title: t.name || '',
              artist: t.artist?.['#text'] || '',
            })
          )
        )
        if (raw[0]?.['@attr']?.nowplaying === 'true' && enriched[0]) {
          enriched[0].nowPlaying = true
        }
        if (enriched.length > 0) return enriched
      }
    } catch {
      // fallback
    }
  }

  return Promise.all(DEFAULT_PLAYLIST.map((seed) => lookupItunes(seed)))
}

function extractXmlTag(block, tag) {
  const regex = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i')
  const match = block.match(regex)
  if (!match) return ''
  return match[1]
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim()
}

async function getRssPosts(limit = 6) {
  try {
    const res = await fetch(DEFAULT_RSS_URL)
    if (!res.ok) return []
    const xml = await res.text()
    const itemMatches = xml.match(/<(item|entry)[\s>][\s\S]*?<\/\1>/gi) || []
    return itemMatches
      .slice(0, limit)
      .map((block) => {
        const title = extractXmlTag(block, 'title')
        let link = extractXmlTag(block, 'link')
        if (!link) {
          const hrefMatch = block.match(/<link[^>]*href=["']([^"']+)["']/i)
          link = hrefMatch ? hrefMatch[1] : ''
        }
        const pubDate =
          extractXmlTag(block, 'pubDate') ||
          extractXmlTag(block, 'published') ||
          extractXmlTag(block, 'updated')
        return { title, link, pubDate }
      })
      .filter((p) => p.title && p.link)
  } catch {
    return []
  }
}

export async function main_handler(event) {
  const method = (event?.httpMethod || event?.requestContext?.http?.method || 'GET').toUpperCase()
  if (method === 'OPTIONS') {
    return {
      isBase64Encoded: false,
      statusCode: 204,
      headers: corsHeaders(),
      body: '',
    }
  }

  const type = event?.queryString?.type || event?.queryStringParameters?.type || 'all'

  if (type === 'music') {
    const tracks = await getMusicTracks()
    return {
      isBase64Encoded: false,
      statusCode: 200,
      headers: corsHeaders(),
      body: JSON.stringify(tracks),
    }
  }

  if (type === 'rss') {
    const posts = await getRssPosts(6)
    return {
      isBase64Encoded: false,
      statusCode: 200,
      headers: corsHeaders(),
      body: JSON.stringify(posts),
    }
  }

  const [tracks, posts] = await Promise.all([getMusicTracks(), getRssPosts(6)])
  return {
    isBase64Encoded: false,
    statusCode: 200,
    headers: corsHeaders(),
    body: JSON.stringify({ tracks, posts }),
  }
}
