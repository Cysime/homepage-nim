import type { Metadata, Viewport } from 'next'
import { Outfit, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import { PROFILE } from './data'

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f6f8ff' },
    { media: '(prefers-color-scheme: dark)', color: '#161b26' },
  ],
}

export const metadata: Metadata = {
  metadataBase: new URL('https://cysi.me'),
  alternates: {
    canonical: '/',
  },
  title: {
    default: `${PROFILE.name} (${PROFILE.aliases})`,
    template: `%s | ${PROFILE.name}`,
  },
  description:
    'Cysime Moflu（Yukiakari / 雪明）的个人主页 — Hi-Fi、流行乐、摄影、数码与日常记录。',
  openGraph: {
    title: `${PROFILE.name} (${PROFILE.aliases})`,
    description:
      'Cysime Moflu（Yukiakari / 雪明）的个人主页 — Hi-Fi、流行乐、摄影、数码与日常记录。',
    url: 'https://cysi.me',
    siteName: PROFILE.name,
    images: [
      {
        url: '/yukiakari.jpg',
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
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
})

const plusJakarta = Plus_Jakarta_Sans({
  variable: '--font-sans',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
})

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-mono',
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  display: 'swap',
})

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
