import { XMLParser } from 'fast-xml-parser'
import { RSS_URL, type BlogPostItem } from '@/app/data'

function normalizeText(value: unknown): string {
  if (typeof value === 'string') return value.trim()
  if (value && typeof value === 'object' && '#text' in value) {
    return String((value as { '#text': unknown })['#text'] || '').trim()
  }
  return ''
}

function normalizeLink(rawLink: unknown): string {
  if (typeof rawLink === 'string') return rawLink.trim()
  if (Array.isArray(rawLink)) {
    const alt = rawLink.find(
      (entry) =>
        typeof entry === 'object' &&
        entry !== null &&
        (!('@_rel' in entry) || entry['@_rel'] === 'alternate')
    )
    return normalizeLink(alt || rawLink[0])
  }
  if (rawLink && typeof rawLink === 'object' && '@_href' in rawLink) {
    return String((rawLink as { '@_href': unknown })['@_href'] || '').trim()
  }
  return ''
}

/**
 * Fetches and parses the latest blog posts from RSS_URL.
 * Runs at build time (SSG baking for static HTML) and in Edge Route Handlers (SSR/CF Workers).
 */
export async function fetchBlogFeed(limit = 6): Promise<BlogPostItem[]> {
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '@_',
  })

  try {
    const response = await fetch(RSS_URL, {
      signal: AbortSignal.timeout(6000),
      next: { revalidate: 1800 },
    })
    if (!response.ok) return []

    const xmlData = await response.text()
    const feed = parser.parse(xmlData)

    const items = feed.rss?.channel?.item || feed.feed?.entry || []
    const itemsArray = Array.isArray(items) ? items : [items]

    return itemsArray
      .slice(0, limit)
      .map((item: Record<string, unknown>) => ({
        title: normalizeText(item.title),
        link: normalizeLink(item.link),
        pubDate: normalizeText(
          item.pubDate || item.published || item.updated || ''
        ),
      }))
      .filter((item) => Boolean(item.title && item.link))
  } catch (error) {
    console.error('Failed to fetch blog RSS feed:', error)
    return []
  }
}
