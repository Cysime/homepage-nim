// ============================================================================
// 个人主页集中配置文件（手工维护入口）
//
// 后续如需修改页眉域名、页脚文案/备案号、自我介绍、社交链接、站点卡片或
// Apple Music 歌单，只需直接编辑本文件即可，无需改动组件结构。
// ============================================================================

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

// ============================================================================
// 1. 页眉、页脚与站点 SEO 元信息
// ============================================================================

export const SITE_CONFIG = {
  /** 站点规范地址（用于 OpenGraph、canonical 与 robots.txt） */
  siteUrl: 'https://yukiakari.net',

  /** 页眉左上角双域名展示：访问哪一个域名，对应那一侧就会自动亮起主题蓝 */
  headerDomains: {
    primary: 'yukiakari.net',
    secondary: 'cysi.me',
  },

  /** 浏览器标签页与社交分享卡片的站点描述 */
  seoDescription:
    'Cysime Moflu（Yukiakari / 雪明）的个人主页 — Hi-Fi、流行乐、摄影、数码与日常记录。',

  /** 页脚右侧说明文案（可按需改为备案号、建站说明或留空） */
  footerNote: 'Crafted with Material 3 Expressive',
}

// ============================================================================
// 2. 个人资料与首屏自我介绍
// ============================================================================

export const PROFILE = {
  /** 主显示名称 */
  name: 'Cysime Moflu',
  /** 别名徽章（显示在名称上方胶囊中） */
  aliases: 'Yukiakari · 雪明',
  /** 名称下方的一句话兴趣标签 */
  tagline: 'Hi-Fi · 摄影 · 数码 · 游戏 · 漫游',
  /** 头像路径（位于 public/ 目录） */
  avatar: '/yukiakari.jpg',
  /** 博客主页地址 */
  blogUrl: 'https://blog.cysi.me',
  /** ChronoFrame 摄影集地址（同时用于自动拉取 /api/photos/visible 公开照片） */
  galleryUrl: 'https://gallery.yukiakari.net',
  /** 近期文章区右侧艺术水印（拼音 + 汉字） */
  watermarkPinyin: '[xuě míng]',
  watermarkHanzi: '雪明',

  /**
   * 自我介绍段落（分为称呼高亮与正文，方便直接改字）
   * 渲染效果：我是 {bioPrimaryName}，也可以叫我 {bioSecondaryName}，{bioText}
   */
  bioPrimaryName: 'Cysime',
  bioSecondaryName: 'Yukiakari / 雪明',
  bioText:
    '是个喜欢 Hi-Fi 与流行乐、摄影、摆弄电子产品、玩电子游戏以及出门瞎转悠的普通上班族。曾经在非洲做土木工程，现在在广州从事医药行业的工作。',
}

// ============================================================================
// 3. 社交平台区块文案与链接（Row 1 右侧卡片）
// ============================================================================

export const SOCIAL_SECTION = {
  eyebrow: 'SOCIAL',
  heading: '在这些地方找到我',
  description: '写邮件、读博客，或在常用平台打个招呼。',
}

/** 联系邮箱（用于主按钮一键写信与下拉复制） */
export const EMAIL = 'i@cysi.me'

/** 2×2 社交平台磁贴（支持 id: 'blog' | 'telegram' | 'weibo' | 'x'） */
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

// ============================================================================
// 4. 站点展示卡片（Row 2 中间与右侧：摄影集 / 画稿册）
//    注：id === 'photography' 的卡片会自动从 ChronoFrame 随机静默轮换背景图，
//        这里的 image 仅作为首屏瞬间占位与离线兜底图。
// ============================================================================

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

// ============================================================================
// 5. 博客文章列表配置（Row 3：WRITING）
// ============================================================================

export const WRITING_SECTION = {
  eyebrow: 'WRITING',
  heading: '来自博客的最新记录',
  allPostsLabel: '全部文章',
  emptyHint: '暂时无法加载近期文章列表，可直接前往博客阅读。',
}

/** 博客 RSS / Atom 订阅地址 */
export const RSS_URL = 'https://blog.cysi.me/index.xml'

/**
 * 可选：腾讯云函数 SCF 动态接口 URL（构建纯静态版时通过 NEXT_PUBLIC_SCF_API_URL 注入）。
 * 留空时：
 * - Cloudflare Pages / Workers 模式下自动请求同源 /api/music、/api/gallery、/api/rss；
 * - 腾讯云纯静态导出模式下自动使用构建期预烘焙数据。
 */
export const SCF_API_URL = process.env.NEXT_PUBLIC_SCF_API_URL || ''

// ============================================================================
// 6. Apple Music 最近在听歌单（Row 2 左侧小组件）
//    - 仅填 title + artist 也能自动通过 iTunes Search API 匹配 800×800 封面与链接；
//    - 填好 appleMusicUrl + artworkUrl 则直接零延迟读取官方高清封面。
//    - 如配置了环境变量 APPLE_MUSIC_DEVELOPER_TOKEN + APPLE_MUSIC_USER_TOKEN，
//      或 LASTFM_API_KEY + LASTFM_USERNAME，将自动切换为实时播放记录。
// ============================================================================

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
