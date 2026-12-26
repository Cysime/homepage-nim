import { NextResponse } from 'next/server'
import { resolveSteamRecentGames } from '@/lib/steam'

export const runtime = 'edge'

export async function GET() {
  try {
    const payload = await resolveSteamRecentGames(3)
    return NextResponse.json(payload, {
      headers: {
        'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=86400',
      },
    })
  } catch (error) {
    console.error('Error resolving Steam recently played games:', error)
    return NextResponse.json(
      { error: 'Failed to resolve Steam data' },
      { status: 500 }
    )
  }
}
