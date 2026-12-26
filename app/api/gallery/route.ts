import { NextResponse } from 'next/server'
import { fetchGalleryPhotos } from '@/lib/gallery'

export const runtime = 'edge'

export async function GET() {
  try {
    const photos = await fetchGalleryPhotos()
    return NextResponse.json(photos, {
      headers: {
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
      },
    })
  } catch (error) {
    console.error('Error fetching gallery photos:', error)
    return NextResponse.json(
      { error: 'Failed to fetch gallery photos' },
      { status: 500 }
    )
  }
}
