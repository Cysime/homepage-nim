import { PROFILE, type GalleryPhotoItem } from '@/app/data'

const GALLERY_ORIGIN = PROFILE.galleryUrl.replace(/\/+$/, '')
const GALLERY_VISIBLE_API = `${GALLERY_ORIGIN}/api/photos/visible`

type ChronoFramePhoto = {
  id?: string
  thumbnailUrl?: string
  originalUrl?: string
}

export const FALLBACK_GALLERY_PHOTOS: GalleryPhotoItem[] = [
  { id: 'fallback-local', url: '/gallery.jpg' },
]

function resolvePhotoUrl(rawUrl?: string): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null
  try {
    return new URL(rawUrl, `${GALLERY_ORIGIN}/`).toString()
  } catch {
    return null
  }
}

/**
 * Fetches publicly visible photos from ChronoFrame's /api/photos/visible endpoint.
 * ChronoFrame's listVisiblePhotos() automatically excludes hidden and password-protected albums.
 * Strips heavy EXIF metadata so SSR/SSG payloads and Edge responses stay tiny (~3-4 KB).
 */
export async function fetchGalleryPhotos(): Promise<GalleryPhotoItem[]> {
  try {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 6000)

    const res = await fetch(GALLERY_VISIBLE_API, {
      next: { revalidate: 3600 },
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
      },
    }).finally(() => clearTimeout(timer))

    if (!res.ok) return FALLBACK_GALLERY_PHOTOS

    const data = (await res.json()) as ChronoFramePhoto[]
    if (!Array.isArray(data) || data.length === 0) {
      return FALLBACK_GALLERY_PHOTOS
    }

    const photos: GalleryPhotoItem[] = []
    const seen = new Set<string>()

    for (const item of data) {
      const url = resolvePhotoUrl(item.thumbnailUrl || item.originalUrl)
      if (!url || seen.has(url)) continue
      seen.add(url)
      photos.push({
        id: String(item.id || photos.length),
        url,
      })
    }

    return photos.length > 0 ? photos : FALLBACK_GALLERY_PHOTOS
  } catch {
    return FALLBACK_GALLERY_PHOTOS
  }
}
