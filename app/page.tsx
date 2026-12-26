import Personal from './home-client'
import { resolveServerMusicTracks } from '@/lib/music'
import { fetchBlogFeed } from '@/lib/rss'
import { resolveSteamRecentGames } from '@/lib/steam'

export default async function Page() {
  const [initialTracks, initialPosts, initialSteam] = await Promise.all([
    resolveServerMusicTracks(),
    fetchBlogFeed(6),
    resolveSteamRecentGames(3),
  ])

  return (
    <Personal
      initialTracks={initialTracks}
      initialPosts={initialPosts}
      initialSteam={initialSteam}
    />
  )
}
