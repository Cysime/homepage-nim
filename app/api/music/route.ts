import { NextResponse } from 'next/server'
import { resolveServerMusicTracks } from '@/lib/music'

export const runtime = 'edge'

export async function GET() {
  try {
    const tracks = await resolveServerMusicTracks()
    return NextResponse.json(tracks, {
      headers: {
        'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=86400',
      },
    })
  } catch (error) {
    console.error('Error resolving Apple Music tracks:', error)
    return NextResponse.json(
      { error: 'Failed to resolve music tracks' },
      { status: 500 }
    )
  }
}
