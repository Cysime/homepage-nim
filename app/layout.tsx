import type { Metadata, Viewport } from 'next'
import { Outfit, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import { PROFILE, SITE_CONFIG } from './data'

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f6f8ff' },
    { media: '(prefers-color-scheme: dark)', color: '#161b26' },
  ],
}

// 站点标题、描述与社交分享卡片（文字内容统一在 app/data.ts 的 SITE_CONFIG / PROFILE 中修改）
export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.siteUrl),
  alternates: {
    canonical: '/',
  },
  title: {
    default: `${PROFILE.name} (${PROFILE.aliases})`,
    template: `%s | ${PROFILE.name}`,
  },
  description: SITE_CONFIG.seoDescription,
  openGraph: {
    title: `${PROFILE.name} (${PROFILE.aliases})`,
    description: SITE_CONFIG.seoDescription,
    url: SITE_CONFIG.siteUrl,
    siteName: PROFILE.name,
    images: [
      {
        url: PROFILE.avatar,
        width: 600,
        height: 600,
        alt: `${PROFILE.name} Avatar`,
      },
    ],
    locale: 'zh_CN',
    type: 'website',
  },
}

const outfit = Outfit({
  variable: '--font-display',
  subsets: ['latin'],
  display: 'swap',
})

const plusJakarta = Plus_Jakarta_Sans({
  variable: '--font-sans',
  subsets: ['latin'],
  display: 'swap',
})

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-mono',
  subsets: ['latin'],
  display: 'swap',
})

// 首屏阻塞脚本：在 React 水合前同步用户保存的深浅主题与 MD3E 蓝色种子，避免主题闪烁
const THEME_INIT_SCRIPT = `try{var s=localStorage.getItem("color-scheme"),m=document.querySelector('meta[name="color-scheme"]');if(s==="light"||s==="dark"){if(m)m.content=s;document.documentElement.dataset.theme=s;}else if(m){m.content="light dark";}var seed=localStorage.getItem("md3e-seed");if(seed==="cobalt"||seed==="azure"||seed==="indigo"){document.documentElement.dataset.seed=seed;}}catch(e){}`

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="zh-CN"
      data-seed="cobalt"
      className={`${outfit.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <meta name="color-scheme" content="light dark" />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  )
}
