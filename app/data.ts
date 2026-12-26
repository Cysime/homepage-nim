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

export type SteamGameItem = {
  appId: number
  name: string
  playtime2WeeksHours?: number
  playtimeForeverHours?: number
  headerImage: string
  storeUrl: string
}

export type SteamRecentPayload = {
  source: 'api' | 'xml' | 'fallback'
  profileUrl: string
  personaName?: string
  currentlyPlaying?: string
  games: SteamGameItem[]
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
 * 留空时在纯静态模式下自动使用构建期预烘焙数据 + 浏览器直连 Apple iTunes API；
 * 在 Cloudflare Workers / SSR 模式下自动回退请求同源 /api/music、/api/rss、/api/steam。
 */
export const SCF_API_URL = process.env.NEXT_PUBLIC_SCF_API_URL || ''

/**
 * 可选：你的 Steam 个人主页链接（用于卡片右上角跳转）。
 * 在 Cloudflare Workers / SCF 中配置 STEAM_ID（64位 ID）+ STEAM_API_KEY 即可自动拉取实时最近游玩；
 * 仅配置 STEAM_ID 或 STEAM_VANITY 且 Steam 游戏详情设为公开时，也会自动走免 Key XML 同步。
 */
export const STEAM_PROFILE_URL =
  process.env.NEXT_PUBLIC_STEAM_PROFILE_URL || 'https://steamcommunity.com/'

export const STEAM_FALLBACK_GAMES: SteamGameItem[] = [
  {
    appId: 1091500,
    name: 'Cyberpunk 2077',
    playtime2WeeksHours: 8.4,
    playtimeForeverHours: 112.5,
    headerImage:
      'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1091500/header.jpg',
    storeUrl: 'https://store.steampowered.com/app/1091500/',
  },
  {
    appId: 1245620,
    name: 'ELDEN RING',
    playtime2WeeksHours: 5.2,
    playtimeForeverHours: 146.0,
    headerImage:
      'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1245620/header.jpg',
    storeUrl: 'https://store.steampowered.com/app/1245620/',
  },
  {
    appId: 2358720,
    name: 'Black Myth: Wukong',
    playtime2WeeksHours: 3.1,
    playtimeForeverHours: 64.2,
    headerImage:
      'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2358720/header.jpg',
    storeUrl: 'https://store.steampowered.com/app/2358720/',
  },
]

/**
 * 常听歌单配置（只需填歌名与歌手，构建期或前端会自动通过 Apple iTunes API 补全高清专辑封面与 Apple Music 链接）。
 */
export const LISTENING_PLAYLIST: MusicTrackSeed[] = [
  { title: 'First Love', artist: 'Hikaru Utada', country: 'jp' },
  { title: '満ちてゆく', artist: 'Fujii Kaze', country: 'jp' },
  { title: '晴る', artist: 'ヨルシカ', country: 'jp' },
  { title: '普通朋友', artist: '陶喆', country: 'hk' },
  { title: '富士山下', artist: '陈奕迅', country: 'hk' },
  { title: 'Something About Us', artist: 'Daft Punk', country: 'us' },
  { title: '夜に駆ける', artist: 'YOASOBI', country: 'jp' },
  { title: '梦中人', artist: '王菲', country: 'hk' },
]
