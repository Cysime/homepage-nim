import Personal from './home-client'
import { fetchGalleryPhotos } from '@/lib/gallery'
import { fetchBlogFeed } from '@/lib/rss'

export default async function Page() {
  const [initialPosts, initialGalleryPhotos] = await Promise.all([
    fetchBlogFeed(6),
    fetchGalleryPhotos(),
  ])

  return (
    <Personal
      initialPosts={initialPosts}
      initialGalleryPhotos={initialGalleryPhotos}
    />
  )
}
