import { XMLParser } from 'fast-xml-parser'
import { GALLERY_RSS_URL, type GalleryPhotoItem } from '@/app/data'

export const FALLBACK_GALLERY_PHOTOS: GalleryPhotoItem[] = [
  { id: 'fallback-local', url: '/gallery.jpg' },
]

function normalizeText(value: unknown): string {
  if (typeof value === 'string') return value.trim()
  if (value && typeof value === 'object' && '#text' in value) {
    return String((value as { '#text': unknown })['#text'] || '').trim()
  }
  return ''
}

function extractEnclosureUrl(item: Record<string, unknown>): string {
  const candidates = [
    item.enclosure,
    item['media:thumbnail'],
    item['media:content'],
  ]

  for (const raw of candidates) {
    if (!raw) continue
    const list = Array.isArray(raw) ? raw : [raw]
    for (const entry of list) {
      if (entry && typeof entry === 'object' && '@_url' in entry) {
        const url = String((entry as { '@_url': unknown })['@_url'] || '').trim()
        if (url) return url
      }
    }
  }

  return ''
}

function resolvePhotoUrl(rawUrl: string): string | null {
  if (!rawUrl) return null
  try {
    return new URL(rawUrl, GALLERY_RSS_URL).toString()
  } catch {
    return null
  }
}

/**
 * Fetches gallery photo thumbnails (AVIF) from Afilmory's RSS feed (GALLERY_RSS_URL).
 * Strips EXIF XML tags so SSR/SSG payloads and Edge /api/gallery responses stay tiny.
 */
export async function fetchGalleryPhotos(): Promise<GalleryPhotoItem[]> {
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '@_',
  })

  try {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 6000)

    const res = await fetch(GALLERY_RSS_URL, {
      next: { revalidate: 3600 },
      signal: controller.signal,
      headers: {
        Accept: 'application/rss+xml, application/xml, text/xml',
      },
    }).finally(() => clearTimeout(timer))

    if (!res.ok) return FALLBACK_GALLERY_PHOTOS

    const xml = await res.text()
    const feed = parser.parse(xml)
    const rawItems = feed.rss?.channel?.item || feed.feed?.entry || []
    const items = Array.isArray(rawItems) ? rawItems : [rawItems]

    const photos: GalleryPhotoItem[] = []
    const seen = new Set<string>()

    for (const raw of items as Record<string, unknown>[]) {
      const url = resolvePhotoUrl(extractEnclosureUrl(raw))
      if (!url || seen.has(url)) continue
      seen.add(url)
      const id =
        normalizeText(raw.guid) ||
        normalizeText(raw.title) ||
        String(photos.length)
      photos.push({ id, url })
    }

    return photos.length > 0 ? photos : FALLBACK_GALLERY_PHOTOS
  } catch {
    return FALLBACK_GALLERY_PHOTOS
  }
}
