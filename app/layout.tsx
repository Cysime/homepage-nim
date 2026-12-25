import type { Metadata, Viewport } from 'next'
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import { Header } from './header'
import { Footer } from './footer'
import { PROFILE } from './data'

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f8f9ff' },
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
    'Cysime Moflu（Yukiakari / 雪明）的个人主页 — Hi-Fi、流行乐、摄影与日常记录。',
  openGraph: {
    title: `${PROFILE.name} (${PROFILE.aliases})`,
    description:
      'Cysime Moflu（Yukiakari / 雪明）的个人主页 — Hi-Fi、流行乐、摄影与日常记录。',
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

const plusJakarta = Plus_Jakarta_Sans({
  variable: '--font-jakarta',
  subsets: ['latin'],
  display: 'swap',
})

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-mono',
  subsets: ['latin'],
  display: 'swap',
})

const COLOR_SCHEME_INIT_SCRIPT = `try{var s=localStorage.getItem("color-scheme"),m=document.querySelector('meta[name="color-scheme"]');if(s==="light"||s==="dark"){if(m)m.content=s;document.documentElement.dataset.theme=s;}else if(m){m.content="light dark";}}catch(e){}`

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="zh-CN"
      className={`${plusJakarta.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <meta name="color-scheme" content="light dark" />
        <script
          dangerouslySetInnerHTML={{ __html: COLOR_SCHEME_INIT_SCRIPT }}
        />
      </head>
      <body>
        <div className="mx-auto flex min-h-dvh w-full max-w-[42rem] flex-col px-5 py-[var(--page-py)] sm:px-6">
          <Header />
          <div className="flex-1">{children}</div>
          <Footer />
        </div>
        <div className="bottom-scroll-veil" aria-hidden="true" />
      </body>
    </html>
  )
}
