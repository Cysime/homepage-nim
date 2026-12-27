/**
 * 腾讯云 SCF Web 函数一体化服务（零第三方依赖，兼容 Node.js 18 / 20 / 22 / 24）
 *
 * 架构职责（直接替代 SWS + 独立 API 函数）：
 * 1. 同源动态接口：
 *    - GET /api/music   -> Apple Music / Last.fm 实时记录或默认歌单（800×800 封面 + 内存缓存）
 *    - GET /api/gallery -> 代拉相册 RSS（feed.xml）缩略图列表（AVIF + 内存缓存）
 *    - GET /api/rss     -> 代拉博客 RSS 最新 6 篇文章（内存缓存）
 *    - GET /healthz     -> 健康检查（同时返回 STATIC_DIR 挂载状态，便于控制台自检）
 * 2. 静态站点托管：
 *    - 读取挂载在 COS 目录（由环境变量 STATIC_DIR 指定）的 `npm run build:static` 产物（./out），
 *      配合 GitHub Actions 自动同步 ./out 到 COS，改前端无需重新部署云函数。
 *    - 内置完整 MIME、ETag/304、Brotli/Gzip 压缩、/_next/static 不可变长缓存、路径穿越防护与 404.html 回退。
 *
 * 常用环境变量（腾讯云 SCF 控制台配置）：
 * - STATIC_DIR      : 静态文件目录（COS 挂载路径，例如 /mnt/cos；未设时自动依次探测 /mnt/cos -> ./out -> ../out）
 * - HOST            : 默认 0.0.0.0
 * - PORT            : 默认 9000（腾讯云 Web 函数默认监听端口）
 * - RSS_URL         : 默认 https://blog.cysi.me/index.xml
 * - GALLERY_RSS_URL : 默认 https://gallery.yukiakari.net/feed.xml
 * - ALLOWED_ORIGIN  : 可选，默认不限制或按需填写（同源调用无需额外配置）
 * - APPLE_MUSIC_DEVELOPER_TOKEN + APPLE_MUSIC_USER_TOKEN : 可选，启用官方 Apple Music 实时播放
 * - LASTFM_API_KEY + LASTFM_USERNAME                     : 可选，启用 Last.fm 实时播放
 */

import http from 'node:http'
import fs from 'node:fs'
import fsp from 'node:fs/promises'
import path from 'node:path'
import zlib from 'node:zlib'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const HOST = process.env.HOST || '0.0.0.0'
const PORT = Number(process.env.PORT || 9000)

const DEFAULT_RSS_URL = process.env.RSS_URL || 'https://blog.cysi.me/index.xml'
const DEFAULT_GALLERY_RSS_URL =
  process.env.GALLERY_RSS_URL || 'https://gallery.yukiakari.net/feed.xml'
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || ''

const MUSIC_TTL_MS = Number(process.env.MUSIC_CACHE_TTL_SEC || 600) * 1000
const GALLERY_TTL_MS = Number(process.env.GALLERY_CACHE_TTL_SEC || 1800) * 1000
const RSS_TTL_MS = Number(process.env.RSS_CACHE_TTL_SEC || 900) * 1000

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

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
}

const COMPRESSIBLE_EXTS = new Set([
  '.html',
  '.htm',
  '.js',
  '.mjs',
  '.css',
  '.json',
  '.txt',
  '.xml',
  '.svg',
  '.webmanifest',
])

const LONG_CACHE_EXTS = new Set([
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
  '.avif',
  '.gif',
  '.ico',
  '.svg',
  '.woff',
  '.woff2',
  '.ttf',
  '.otf',
])

function resolveStaticDir() {
  if (process.env.STATIC_DIR) {
    return path.resolve(process.env.STATIC_DIR)
  }
  const candidates = [
    '/mnt/cos',
    path.resolve(__dirname, 'out'),
    path.resolve(__dirname, '../out'),
  ]
  for (const dir of candidates) {
    try {
      if (fs.existsSync(path.join(dir, 'index.html'))) {
        return dir
      }
    } catch {
      // Try next candidate
    }
  }
  return '/mnt/cos'
}

const STATIC_ROOT = resolveStaticDir()

// ============================================================================
// 内存 TTL 缓存（实例复用期间加速响应，避免频繁回源）
// ============================================================================

const cache = new Map()

async function cached(key, ttlMs, fetcher) {
  const now = Date.now()
  const hit = cache.get(key)
  if (hit && hit.expiresAt > now) {
    return hit.value
  }
  try {
    const value = await fetcher()
    cache.set(key, { value, expiresAt: now + ttlMs })
    return value
  } catch (err) {
    if (hit) return hit.value
    throw err
  }
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 6000) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    return await fetch(url, { ...options, signal: controller.signal })
  } finally {
    clearTimeout(timer)
  }
}

// ============================================================================
// 动态数据获取器（/api/music、/api/gallery、/api/rss）
// ============================================================================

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
      const res = await fetchWithTimeout(
        `https://itunes.apple.com/search?term=${q}&entity=song&limit=1&country=${country}`,
        {},
        4500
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
      const res = await fetchWithTimeout(
        'https://api.music.apple.com/v1/me/recent/played/tracks?limit=10',
        {
          headers: {
            Authorization: `Bearer ${appleDevToken}`,
            'Music-User-Token': appleUserToken,
          },
        },
        5000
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
      const res = await fetchWithTimeout(
        `https://ws.audioscrobbler.com/2.0/?method=user.getrecenttracks&user=${encodeURIComponent(lastfmUser)}&api_key=${encodeURIComponent(lastfmKey)}&format=json&limit=8`,
        {},
        5000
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

function decodeXmlEntities(text) {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim()
}

function extractXmlTag(block, tag) {
  const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i')
  const m = block.match(re)
  return m ? decodeXmlEntities(m[1]) : ''
}

function extractEnclosureUrl(block) {
  const patterns = [
    /<enclosure\b[^>]*\burl=["']([^"']+)["']/i,
    /<media:thumbnail\b[^>]*\burl=["']([^"']+)["']/i,
    /<media:content\b[^>]*\burl=["']([^"']+)["']/i,
  ]
  for (const re of patterns) {
    const m = block.match(re)
    if (m && m[1]) return decodeXmlEntities(m[1])
  }
  return ''
}

async function getGalleryPhotos() {
  const res = await fetchWithTimeout(
    DEFAULT_GALLERY_RSS_URL,
    { headers: { Accept: 'application/rss+xml, application/xml, text/xml' } },
    6000
  )
  if (!res.ok) return []
  const xml = await res.text()
  const itemMatches = xml.match(/<(item|entry)[\s>][\s\S]*?<\/\1>/gi) || []

  const seen = new Set()
  const out = []
  for (const block of itemMatches) {
    const raw = extractEnclosureUrl(block)
    if (!raw) continue
    let url
    try {
      url = new URL(raw, DEFAULT_GALLERY_RSS_URL).toString()
    } catch {
      continue
    }
    if (seen.has(url)) continue
    seen.add(url)
    const id =
      extractXmlTag(block, 'guid') ||
      extractXmlTag(block, 'title') ||
      String(out.length)
    out.push({ id, url })
  }
  return out
}

async function getRssPosts(limit = 6) {
  const res = await fetchWithTimeout(DEFAULT_RSS_URL, {}, 6000)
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
}

// ============================================================================
// HTTP 响应与压缩工具
// ============================================================================

function pickEncoding(req) {
  const accept = String(req.headers['accept-encoding'] || '')
  if (accept.includes('br')) return 'br'
  if (accept.includes('gzip')) return 'gzip'
  return null
}

function compressBuffer(buf, encoding) {
  if (encoding === 'br') {
    return zlib.brotliCompressSync(buf, {
      params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 4 },
    })
  }
  if (encoding === 'gzip') {
    return zlib.gzipSync(buf, { level: 6 })
  }
  return buf
}

function sendJson(req, res, statusCode, data, cacheControl) {
  const raw = Buffer.from(JSON.stringify(data), 'utf-8')
  const encoding = raw.length > 512 ? pickEncoding(req) : null
  const body = encoding ? compressBuffer(raw, encoding) : raw

  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': cacheControl,
    'Content-Length': String(body.length),
    Vary: 'Accept-Encoding',
  }
  if (encoding) {
    headers['Content-Encoding'] = encoding
  }
  if (ALLOWED_ORIGIN) {
    headers['Access-Control-Allow-Origin'] = ALLOWED_ORIGIN
    headers['Access-Control-Allow-Methods'] = 'GET, HEAD, OPTIONS'
    headers['Access-Control-Allow-Headers'] = 'Content-Type'
  }

  res.writeHead(statusCode, headers)
  res.end(req.method === 'HEAD' ? undefined : body)
}

// ============================================================================
// 静态文件服务（直接读取 COS 挂载目录 STATIC_DIR 内的 ./out）
// ============================================================================

function safeResolve(pathname) {
  let decoded
  try {
    decoded = decodeURIComponent(pathname)
  } catch {
    return null
  }
  if (decoded.includes('\0')) return null
  const normalized = path.posix.normalize(decoded).replace(/^\/+/, '')
  const resolved = path.resolve(STATIC_ROOT, normalized)
  if (
    resolved !== STATIC_ROOT &&
    !resolved.startsWith(STATIC_ROOT + path.sep)
  ) {
    return null
  }
  return resolved
}

async function statFile(filePath) {
  try {
    const st = await fsp.stat(filePath)
    return st.isFile() ? st : null
  } catch {
    return null
  }
}

async function findStaticFile(pathname) {
  const base = safeResolve(pathname)
  if (!base) return null

  // 1. 精确文件匹配（例如 /_next/static/...、/yukiakari.jpg、/robots.txt）
  const direct = await statFile(base)
  if (direct) return { filePath: base, stat: direct, statusCode: 200 }

  // 2. 目录默认文档（例如 / -> /index.html）
  const dirIndex = path.join(base, 'index.html')
  const dirStat = await statFile(dirIndex)
  if (dirStat) return { filePath: dirIndex, stat: dirStat, statusCode: 200 }

  // 3. 无后缀页面路由（例如 /about -> /about.html）
  if (!path.extname(base)) {
    const htmlCandidate = `${base}.html`
    const htmlStat = await statFile(htmlCandidate)
    if (htmlStat) {
      return { filePath: htmlCandidate, stat: htmlStat, statusCode: 200 }
    }
  }

  // 4. 404.html 回退
  const notFoundPath = path.join(STATIC_ROOT, '404.html')
  const notFoundStat = await statFile(notFoundPath)
  if (notFoundStat) {
    return { filePath: notFoundPath, stat: notFoundStat, statusCode: 404 }
  }

  return null
}

function getStaticCacheControl(pathname, ext) {
  if (pathname.startsWith('/_next/static/')) {
    return 'public, max-age=31536000, immutable'
  }
  if (LONG_CACHE_EXTS.has(ext)) {
    return 'public, max-age=86400, stale-while-revalidate=604800'
  }
  return 'public, max-age=60, stale-while-revalidate=300'
}

async function serveStatic(req, res, pathname) {
  const found = await findStaticFile(pathname)
  if (!found) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
    res.end(req.method === 'HEAD' ? undefined : '404 Not Found')
    return
  }

  const { filePath, stat, statusCode } = found
  const ext = path.extname(filePath).toLowerCase()
  const contentType = MIME_TYPES[ext] || 'application/octet-stream'
  const etag = `W/"${stat.size.toString(16)}-${Math.trunc(stat.mtimeMs).toString(16)}"`
  const cacheControl =
    statusCode === 404 ? 'no-cache' : getStaticCacheControl(pathname, ext)

  if (statusCode === 200 && req.headers['if-none-match'] === etag) {
    res.writeHead(304, {
      ETag: etag,
      'Cache-Control': cacheControl,
    })
    res.end()
    return
  }

  const shouldCompress = COMPRESSIBLE_EXTS.has(ext) && stat.size > 512
  const encoding = shouldCompress ? pickEncoding(req) : null

  if (req.method === 'HEAD') {
    const headers = {
      'Content-Type': contentType,
      'Cache-Control': cacheControl,
      ETag: etag,
      'Last-Modified': stat.mtime.toUTCString(),
    }
    if (!encoding) {
      headers['Content-Length'] = String(stat.size)
    } else {
      headers['Content-Encoding'] = encoding
      headers['Vary'] = 'Accept-Encoding'
    }
    res.writeHead(statusCode, headers)
    res.end()
    return
  }

  if (encoding) {
    const raw = await fsp.readFile(filePath)
    const compressed = compressBuffer(raw, encoding)
    res.writeHead(statusCode, {
      'Content-Type': contentType,
      'Content-Encoding': encoding,
      'Content-Length': String(compressed.length),
      'Cache-Control': cacheControl,
      ETag: etag,
      'Last-Modified': stat.mtime.toUTCString(),
      Vary: 'Accept-Encoding',
    })
    res.end(compressed)
    return
  }

  res.writeHead(statusCode, {
    'Content-Type': contentType,
    'Content-Length': String(stat.size),
    'Cache-Control': cacheControl,
    ETag: etag,
    'Last-Modified': stat.mtime.toUTCString(),
  })

  const stream = fs.createReadStream(filePath)
  stream.on('error', () => {
    if (!res.headersSent) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' })
    }
    res.end()
  })
  stream.pipe(res)
}

// ============================================================================
// HTTP Server 路由分发
// ============================================================================

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`)
    const pathname = url.pathname

    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': ALLOWED_ORIGIN || '*',
        'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Max-Age': '86400',
      })
      res.end()
      return
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' })
      res.end('Method Not Allowed')
      return
    }

    if (pathname === '/healthz') {
      const hasIndex = fs.existsSync(path.join(STATIC_ROOT, 'index.html'))
      sendJson(
        req,
        res,
        200,
        {
          ok: true,
          node: process.version,
          staticDir: STATIC_ROOT,
          staticReady: hasIndex,
        },
        'no-store'
      )
      return
    }

    if (pathname === '/api/music') {
      const tracks = await cached('music', MUSIC_TTL_MS, getMusicTracks)
      sendJson(
        req,
        res,
        200,
        tracks,
        'public, max-age=300, s-maxage=600, stale-while-revalidate=3600'
      )
      return
    }

    if (pathname === '/api/gallery') {
      const photos = await cached('gallery', GALLERY_TTL_MS, getGalleryPhotos)
      sendJson(
        req,
        res,
        200,
        photos,
        'public, max-age=600, s-maxage=3600, stale-while-revalidate=86400'
      )
      return
    }

    if (pathname === '/api/rss') {
      const posts = await cached('rss', RSS_TTL_MS, () => getRssPosts(6))
      sendJson(
        req,
        res,
        200,
        posts,
        'public, max-age=300, s-maxage=1800, stale-while-revalidate=86400'
      )
      return
    }

    await serveStatic(req, res, pathname)
  } catch (error) {
    console.error('[scf-web] Request error:', error)
    if (!res.headersSent) {
      res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' })
    }
    res.end(JSON.stringify({ error: 'Internal Server Error' }))
  }
})

server.listen(PORT, HOST, () => {
  console.log(
    `[scf-web] Listening on http://${HOST}:${PORT} (node=${process.version}, staticDir=${STATIC_ROOT})`
  )
})

function shutdown() {
  server.close(() => process.exit(0))
  setTimeout(() => process.exit(0), 3000).unref()
}

process.on('SIGTERM', shutdown)
process.on('SIGINT', shutdown)
