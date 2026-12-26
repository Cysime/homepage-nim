import Personal from './home-client'
import { fetchGalleryPhotos } from '@/lib/gallery'
import { resolveServerMusicTracks } from '@/lib/music'
import { fetchBlogFeed } from '@/lib/rss'

export default async function Page() {
  const [initialTracks, initialPosts, initialGalleryPhotos] = await Promise.all(
    [resolveServerMusicTracks(), fetchBlogFeed(6), fetchGalleryPhotos()]
  )

  return (
    <Personal
      initialTracks={initialTracks}
      initialPosts={initialPosts}
      initialGalleryPhotos={initialGalleryPhotos}
    />
  )
}
