import Personal from './home-client'
import { resolveServerMusicTracks } from '@/lib/music'
import { fetchBlogFeed } from '@/lib/rss'

export default async function Page() {
  const [initialTracks, initialPosts] = await Promise.all([
    resolveServerMusicTracks(),
    fetchBlogFeed(6),
  ])

  return (
    <Personal initialTracks={initialTracks} initialPosts={initialPosts} />
  )
}
