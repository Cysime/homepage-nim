export type Project = {
  id: string
  name: string
  subtitle: string
  description: string
  link: string
  image: string
  tag: string
}

export type SocialLink = {
  id: string
  label: string
  link: string
  handle?: string
}

export type MusicTrackSeed = {
  title: string
  artist: string
  album?: string
  country?: 'cn' | 'jp' | 'hk' | 'us'
  appleMusicUrl?: string
  artworkUrl?: string
}

export type EnrichedMusicTrack = {
  id: string
  title: string
  artist: string
  album?: string
  appleMusicUrl: string
  artworkUrl: string
  nowPlaying?: boolean
}

export type BlogPostItem = {
  title: string
  link: string
  pubDate: string
}

export type GalleryPhotoItem = {
  id: string
  url: string
}

export const PROFILE = {
  name: 'Cysime Moflu',
  aliases: 'Yukiakari · 雪明',
  tagline: 'Hi-Fi · 摄影 · 数码 · 游戏 · 漫游',
  avatar: '/yukiakari.jpg',
  blogUrl: 'https://blog.cysi.me',
  galleryUrl: 'https://gallery.yukiakari.net',
  watermarkPinyin: '[xuě míng]',
  watermarkHanzi: '雪明',
}

export const PROJECTS: Project[] = [
  {
    id: 'photography',
    name: '摄影集',
    subtitle: 'Gallery',
    description: '真材实料拍出来的摄影相册',
    link: 'https://gallery.yukiakari.net/',
    image: '/gallery.jpg',
    tag: 'Photography',
  },
  {
    id: 'commissions',
    name: '画稿册',
    subtitle: 'Artworks',
    description: 'OC 的约稿或是赠图收藏',
    link: 'https://blog.cysi.me/gallery/',
    image: '/yukiakari-page.jpg',
    tag: 'Illustration',
  },
]

export const SOCIAL_LINKS: SocialLink[] = [
  {
    id: 'blog',
    label: 'Blog',
    link: 'https://blog.cysi.me',
    handle: 'blog.cysi.me',
  },
  {
    id: 'telegram',
    label: 'Telegram',
    link: 'https://t.me/Cysime',
    handle: '@Cysime',
  },
  {
    id: 'weibo',
    label: 'Weibo',
    link: 'https://weibo.com/541647229',
    handle: '@Cysime',
  },
  {
    id: 'x',
    label: 'X',
    link: 'https://x.com/Cysime',
    handle: '@Cysime',
  },
]

export const EMAIL = 'i@cysi.me'

export const RSS_URL = 'https://blog.cysi.me/index.xml'

/**
 * 可选：部署腾讯云函数 SCF 后填入函数 URL（或通过环境变量 NEXT_PUBLIC_SCF_API_URL 注入）。
 * 留空时在纯静态模式下自动使用构建期预烘焙数据；
 * 在 Cloudflare Workers / SSR 模式下自动回退请求同源 /api/music、/api/rss。
 */
export const SCF_API_URL = process.env.NEXT_PUBLIC_SCF_API_URL || ''

/**
 * 最近在听歌单（名称、歌手、链接与封面均按 Apple Music 官方元数据精确校对并直连 mzstatic CDN）。
 */
export const LISTENING_PLAYLIST: MusicTrackSeed[] = [
  {
    title: 'drop dead',
    artist: 'Olivia Rodrigo',
    album: 'you seem pretty sad for a girl so in love',
    country: 'us',
    appleMusicUrl:
      'https://music.apple.com/us/album/drop-dead/1889992111?i=1889992113',
    artworkUrl:
      'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/1d/1b/f9/1d1bf9b1-44c6-9a6c-6ffb-c158488c06ce/26UMGIM39303.rgb.jpg/800x800bb.jpg',
  },
  {
    title: 'stupid song',
    artist: 'Olivia Rodrigo',
    album: 'you seem pretty sad for a girl so in love',
    country: 'us',
    appleMusicUrl:
      'https://music.apple.com/us/album/stupid-song/1889992111?i=1889992115',
    artworkUrl:
      'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/1d/1b/f9/1d1bf9b1-44c6-9a6c-6ffb-c158488c06ce/26UMGIM39303.rgb.jpg/800x800bb.jpg',
  },
  {
    title: 'After All',
    artist: 'Carly Rae Jepsen',
    album: 'Day and Night',
    country: 'us',
    appleMusicUrl:
      'https://music.apple.com/us/album/after-all/6781767022?i=6781767024',
    artworkUrl:
      'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/7f/a4/3c/7fa43c1b-3ffe-098f-aee0-73f02b6015c7/26UMGIM74142.rgb.jpg/800x800bb.jpg',
  },
  {
    title: 'SS26',
    artist: 'Charli xcx',
    album: 'Music, Fashion, Film',
    country: 'us',
    appleMusicUrl:
      'https://music.apple.com/us/album/ss26/6774745611?i=6774745616',
    artworkUrl:
      'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/34/bd/5c/34bd5c11-fc93-a067-f495-12293a4bb9c1/075679573865.jpg/800x800bb.jpg',
  },
  {
    title: 'Berghain',
    artist: 'ROSALÍA, Björk & Yves Tumor',
    album: 'LUX',
    country: 'us',
    appleMusicUrl:
      'https://music.apple.com/us/album/berghain/1848167516?i=1848167528',
    artworkUrl:
      'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/95/ae/80/95ae8046-a6b9-e493-0def-5ae33d63f43a/196873722672.jpg/800x800bb.jpg',
  },
  {
    title: 'HOT TO GO!',
    artist: 'Chappell Roan',
    album: 'The Rise and Fall of a Midwest Princess',
    country: 'us',
    appleMusicUrl:
      'https://music.apple.com/us/album/hot-to-go/1698723205?i=1698723221',
    artworkUrl:
      'https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/fb/65/cb/fb65cb0f-4260-d740-d6f5-bb80c9c27c1b/23UMGIM84225.rgb.jpg/800x800bb.jpg',
  },
]
