import { NextResponse } from 'next/server'
import { fetchBlogFeed } from '@/lib/rss'

export const runtime = 'edge'

export async function GET() {
  try {
    const posts = await fetchBlogFeed(6)
    return NextResponse.json(posts, {
      headers: {
        'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=86400',
      },
    })
  } catch (error) {
    console.error('Error fetching RSS feed:', error)
    return NextResponse.json(
      { error: 'Failed to fetch RSS feed' },
      { status: 500 }
    )
  }
}
