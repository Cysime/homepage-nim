// ============================================================================
// 个人主页集中配置文件（手工维护入口）
//
// 后续如需修改页眉域名、页脚文案/备案号、自我介绍、社交链接、站点卡片或
// RSS 订阅地址，只需直接编辑本文件即可，无需改动组件结构。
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
  /** 浏览器标签页与社交分享标题 */
  siteTitle: "雪之家 · Yukiakari's Igloo",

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

  /** 页脚右侧说明/备案号文案（留空则不显示） */
  footerNote: '渝ICP备2026035488号-1',

  /** 页脚右侧文案跳转链接（留空则显示为纯文本，填写后将在新窗口打开） */
  footerNoteUrl: 'https://beian.miit.gov.cn/',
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
  blogUrl: 'https://blog.yukiakari.net',
  /** 近期文章区右侧艺术水印（副标 + 汉字） */
  watermarkPinyin: 'Casa Yukiakari',
  watermarkHanzi: '雪之家',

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
    link: 'https://blog.yukiakari.net',
    handle: 'blog.yukiakari.net',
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
// 4. 站点展示卡片（Row 2 双栏：摄影集 & 画稿册）
//    注：id === 'photography' 的卡片会自动读取 GALLERY_RSS_URL 的缩略图
//        随机静默轮换背景，这里的 image 仅作为首屏瞬间占位与离线兜底图。
// ============================================================================

/** 相册 RSS 订阅地址（Afilmory feed，自动提取 enclosure 缩略图） */
export const GALLERY_RSS_URL = 'https://gallery.yukiakari.net/feed-webp.xml'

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
    link: 'https://blog.yukiakari.net/gallery/',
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
export const RSS_URL = 'https://blog.yukiakari.net/index.xml'
