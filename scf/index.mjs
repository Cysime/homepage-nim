/**
 * 腾讯云函数 SCF 零依赖动态数据接口（适用于主页纯静态 HTML 托管 + 云函数分离部署）
 *
 * 运行环境：Node.js 18+（无需安装 node_modules，直接粘贴进腾讯云函数在线编辑器即可部署）
 * 触发方式：开启「函数 URL」或「API 网关触发器」
 *
 * 可选环境变量（在腾讯云 SCF 控制台配置）：
 * - RSS_URL: 默认 https://blog.cysi.me/index.xml
 * - GALLERY_URL: 默认 https://gallery.yukiakari.net（ChronoFrame 公开可见照片）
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
  {
    id: '1889992113',
    title: 'drop dead',
    artist: 'Olivia Rodrigo',
    album: 'you seem pretty sad for a girl so in love',
    appleMusicUrl:
      'https://music.apple.com/us/album/drop-dead/1889992111?i=1889992113',
    artworkUrl:
      'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/1d/1b/f9/1d1bf9b1-44c6-9a6c-6ffb-c158488c06ce/26UMGIM39303.rgb.jpg/800x800bb.jpg',
  },
  {
    id: '1889992115',
    title: 'stupid song',
    artist: 'Olivia Rodrigo',
    album: 'you seem pretty sad for a girl so in love',
    appleMusicUrl:
      'https://music.apple.com/us/album/stupid-song/1889992111?i=1889992115',
    artworkUrl:
      'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/1d/1b/f9/1d1bf9b1-44c6-9a6c-6ffb-c158488c06ce/26UMGIM39303.rgb.jpg/800x800bb.jpg',
  },
  {
    id: '6781767024',
    title: 'After All',
    artist: 'Carly Rae Jepsen',
    album: 'Day and Night',
    appleMusicUrl:
      'https://music.apple.com/us/album/after-all/6781767022?i=6781767024',
    artworkUrl:
      'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/7f/a4/3c/7fa43c1b-3ffe-098f-aee0-73f02b6015c7/26UMGIM74142.rgb.jpg/800x800bb.jpg',
  },
  {
    id: '6774745616',
    title: 'SS26',
    artist: 'Charli xcx',
    album: 'Music, Fashion, Film',
    appleMusicUrl:
      'https://music.apple.com/us/album/ss26/6774745611?i=6774745616',
    artworkUrl:
      'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/34/bd/5c/34bd5c11-fc93-a067-f495-12293a4bb9c1/075679573865.jpg/800x800bb.jpg',
  },
  {
    id: '1848167528',
    title: 'Berghain',
    artist: 'ROSALÍA, Björk & Yves Tumor',
    album: 'LUX',
    appleMusicUrl:
      'https://music.apple.com/us/album/berghain/1848167516?i=1848167528',
    artworkUrl:
      'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/95/ae/80/95ae8046-a6b9-e493-0def-5ae33d63f43a/196873722672.jpg/800x800bb.jpg',
  },
  {
    id: '1698723221',
    title: 'HOT TO GO!',
    artist: 'Chappell Roan',
    album: 'The Rise and Fall of a Midwest Princess',
    appleMusicUrl:
      'https://music.apple.com/us/album/hot-to-go/1698723205?i=1698723221',
    artworkUrl:
      'https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/fb/65/cb/fb65cb0f-4260-d740-d6f5-bb80c9c27c1b/23UMGIM84225.rgb.jpg/800x800bb.jpg',
  },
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
  if (seed.appleMusicUrl && seed.artworkUrl) {
    return {
      id: seed.id || `${seed.title}-${seed.artist}`.toLowerCase(),
      title: seed.title,
      artist: seed.artist,
      album: seed.album,
      appleMusicUrl: seed.appleMusicUrl,
      artworkUrl: seed.artworkUrl,
    }
  }

  const countries = Array.from(new Set([seed.country || 'us', 'jp', 'hk', 'cn']))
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
          artworkUrl: hit.artworkUrl100.replace('100x100bb', '800x800bb'),
        }
      }
    } catch {
      // Try next storefront
    }
  }

  return {
    id: fallbackId,
    title: seed.title,
    artist: seed.artist,
    appleMusicUrl: fallbackUrl,
    artworkUrl: '/yukiakari.jpg',
  }
}

async function getMusicTracks() {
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
        }
      )
      if (res.ok) {
        const json = await res.json()
        const live = (json.data || [])
          .filter((item) => item.attributes?.name)
          .map((item, idx) => ({
            id: item.id,
            title: item.attributes.name,
            artist: item.attributes.artistName || '',
            album: item.attributes.albumName,
            appleMusicUrl: item.attributes.url || 'https://music.apple.com/',
            artworkUrl:
              item.attributes.artwork?.url
                ?.replace('{w}', '800')
                .replace('{h}', '800') || '/yukiakari.jpg',
            nowPlaying: idx === 0,
          }))
        if (live.length > 0) return live
      }
    } catch {
      // Fall through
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
        if (raw.length > 0) {
          const enriched = await Promise.all(
            raw
              .slice(0, 8)
              .filter((t) => t.name)
              .map((t) =>
                lookupItunes({ title: t.name, artist: t.artist?.['#text'] || '' })
              )
          )
          if (raw[0]?.['@attr']?.nowplaying === 'true' && enriched[0]) {
            enriched[0].nowPlaying = true
          }
          if (enriched.length > 0) return enriched
        }
      }
    } catch {
      // Fall through
    }
  }

  return Promise.all(DEFAULT_PLAYLIST.map((seed) => lookupItunes(seed)))
}

function extractXmlTag(block, tag) {
  const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i')
  const m = block.match(re)
  if (!m) return ''
  return m[1]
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

const DEFAULT_GALLERY_ORIGIN = (
  process.env.GALLERY_URL || 'https://gallery.yukiakari.net'
).replace(/\/+$/, '')

async function getGalleryPhotos() {
  try {
    const res = await fetch(`${DEFAULT_GALLERY_ORIGIN}/api/photos/visible`, {
      headers: { Accept: 'application/json' },
    })
    if (!res.ok) return []
    const data = await res.json()
    if (!Array.isArray(data)) return []
    const seen = new Set()
    const out = []
    for (const item of data) {
      const raw = item?.thumbnailUrl || item?.originalUrl
      if (!raw || typeof raw !== 'string') continue
      let url
      try {
        url = new URL(raw, `${DEFAULT_GALLERY_ORIGIN}/`).toString()
      } catch {
        continue
      }
      if (seen.has(url)) continue
      seen.add(url)
      out.push({ id: String(item.id || out.length), url })
    }
    return out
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

  if (type === 'gallery') {
    const gallery = await getGalleryPhotos()
    return {
      isBase64Encoded: false,
      statusCode: 200,
      headers: corsHeaders(),
      body: JSON.stringify(gallery),
    }
  }

  const [tracks, posts, gallery] = await Promise.all([
    getMusicTracks(),
    getRssPosts(6),
    getGalleryPhotos(),
  ])
  return {
    isBase64Encoded: false,
    statusCode: 200,
    headers: corsHeaders(),
    body: JSON.stringify({ tracks, posts, gallery }),
  }
}
