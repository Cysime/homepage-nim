'use client'

import { useEffect, useState } from 'react'
import { ShapeAvatar } from '@/components/md3e/shape-avatar'
import { SocialConnectCard } from '@/components/md3e/social-connect-card'
import { AppleMusicCard } from '@/components/md3e/apple-music-card'
import { GalleryShowcaseCard } from '@/components/md3e/gallery-showcase-card'
import { FloatingToolbar } from '@/components/md3e/floating-toolbar'
import {
  EMAIL,
  PROFILE,
  PROJECTS,
  SITE_CONFIG,
  SOCIAL_LINKS,
  WRITING_SECTION,
  type BlogPostItem,
  type EnrichedMusicTrack,
  type GalleryPhotoItem,
} from './data'

const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]

function formatPostDate(rawDate: string): string {
  const parsed = new Date(rawDate)
  if (Number.isNaN(parsed.getTime())) return rawDate
  return `${MONTHS_SHORT[parsed.getMonth()]} ${parsed.getFullYear()}`
}

function ArrowUpRight({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M4.5 11.5 11.5 4.5" />
      <path d="M5.75 4.5H11.5v5.75" />
    </svg>
  )
}

function SectionBadgeIcon({ kind }: { kind: 'commissions' | 'writing' }) {
  switch (kind) {
    case 'commissions':
      return (
        <svg
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M15.707 21.293a1 1 0 0 1-1.414 0l-1.586-1.586a1 1 0 0 1 0-1.414l5.586-5.586a1 1 0 0 1 1.414 0l1.586 1.586a1 1 0 0 1 0 1.414z" />
          <path d="m18 13-1.375-6.874a1 1 0 0 0-.746-.776L3.235 2.028a1 1 0 0 0-1.207 1.207L5.35 15.879a1 1 0 0 0 .776.746L13 18" />
          <path d="m2.3 2.3 7.286 7.286" />
          <circle cx="11" cy="11" r="2" />
        </svg>
      )
    case 'writing':
      return (
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12.67 19a2 2 0 0 0 1.416-.588l6.154-6.172a6 6 0 0 0-8.49-8.49L5.586 9.914A2 2 0 0 0 5 11.328V18a1 1 0 0 0 1 1z" />
          <path d="M16 8 2 22" />
          <path d="M17.5 15H9" />
        </svg>
      )
  }
}

/** 页眉左上角双域名胶囊：自动识别当前访问域名并亮起主题蓝（域名文案在 app/data.ts 的 SITE_CONFIG 修改） */
function DomainBrandPill() {
  const { primary, secondary } = SITE_CONFIG.headerDomains
  const [activeDomain, setActiveDomain] = useState<'primary' | 'secondary'>(
    'primary'
  )

  useEffect(() => {
    const host = window.location.hostname.toLowerCase()
    const sec = secondary.toLowerCase()
    if (host === sec || host.endsWith(`.${sec}`)) {
      setActiveDomain('secondary')
    } else {
      setActiveDomain('primary')
    }
  }, [secondary])

  return (
    <div className="inline-flex items-center gap-2.5 rounded-full bg-[var(--md-surface-low)] px-3.5 py-1.5 text-xs font-semibold">
      <span
        className={`font-mono-num transition-colors ${
          activeDomain === 'primary'
            ? 'text-[var(--md-primary)]'
            : 'text-[var(--md-on-surface-variant)]'
        }`}
      >
        {primary}
      </span>
      <span aria-hidden="true" className="opacity-35">
        /
      </span>
      <span
        className={`font-mono-num transition-colors ${
          activeDomain === 'secondary'
            ? 'text-[var(--md-primary)]'
            : 'text-[var(--md-on-surface-variant)]'
        }`}
      >
        {secondary}
      </span>
    </div>
  )
}

function formatUtcOffset(date: Date): string {
  const totalMinutes = -date.getTimezoneOffset()
  const sign = totalMinutes >= 0 ? '+' : '-'
  const abs = Math.abs(totalMinutes)
  const hours = Math.floor(abs / 60)
  const mins = abs % 60
  return mins > 0
    ? `UTC${sign}${hours}:${String(mins).padStart(2, '0')}`
    : `UTC${sign}${hours}`
}

function BrowserClockChip() {
  const [clock, setClock] = useState<{
    text: string
    utcOffset: string
    isDay: boolean
  } | null>(null)

  useEffect(() => {
    const update = () => {
      const now = new Date()
      const hh = now.getHours()
      const mm = now.getMinutes()
      setClock({
        text: `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`,
        utcOffset: formatUtcOffset(now),
        isDay: hh >= 6 && hh < 19,
      })
    }
    update()
    const id = window.setInterval(update, 30_000)
    return () => window.clearInterval(id)
  }, [])

  return (
    <div
      className="inline-flex items-center gap-2 rounded-full bg-[var(--md-surface-low)] px-3.5 py-1.5 text-xs font-medium text-[var(--md-on-surface-variant)]"
      aria-label="当前本地时间"
    >
      <span
        aria-hidden="true"
        className="h-2 w-2 rounded-full bg-[var(--md-primary)]"
      />
      <span>{clock ? clock.utcOffset : 'LOCAL'}</span>
      {clock ? (
        <>
          <span aria-hidden="true" className="opacity-40">
            ·
          </span>
          <span className="font-mono-num font-semibold text-[var(--md-on-surface)]">
            {clock.text}
          </span>
          <span aria-hidden="true" className="text-[0.72rem] opacity-75">
            {clock.isDay ? '☀' : '☾'}
          </span>
        </>
      ) : null}
    </div>
  )
}

export default function Personal({
  initialTracks,
  initialPosts,
  initialGalleryPhotos,
}: {
  initialTracks: EnrichedMusicTrack[]
  initialPosts: BlogPostItem[]
  initialGalleryPhotos: GalleryPhotoItem[]
}) {
  const [posts, setPosts] = useState<BlogPostItem[]>(initialPosts)

  // 同源后台刷新最新文章（Cloudflare Pages / EdgeOne Makers 均提供 /api/rss 边缘接口）
  useEffect(() => {
    let cancelled = false

    async function refreshFeed() {
      try {
        const res = await fetch('/api/rss')
        if (!res.ok) return
        const fresh = (await res.json()) as BlogPostItem[]
        if (!cancelled && Array.isArray(fresh) && fresh.length > 0) {
          setPosts(fresh)
        }
      } catch {
        // 请求失败时保留首屏预渲染数据
      }
    }

    refreshFeed()
    return () => {
      cancelled = true
    }
  }, [])

  // Progressive fallback ONLY for browsers without CSS Scroll-Driven Animations
  useEffect(() => {
    if (typeof window === 'undefined' || typeof CSS === 'undefined') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const cleanups: Array<() => void> = []

    if (
      !CSS.supports('(animation-timeline: view()) and (animation-range: entry)')
    ) {
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const el = entry.target as HTMLElement
            if (entry.isIntersecting) {
              el.style.opacity = '1'
              el.style.translate = '0 0'
              observer.unobserve(el)
            }
          }
        },
        { threshold: 0.12 }
      )

      document
        .querySelectorAll<HTMLElement>('.md3e-scroll-card')
        .forEach((el) => {
          el.style.opacity = '0'
          el.style.translate = '0 18px'
          el.style.transition =
            'opacity 420ms ease-out, translate 480ms ease-out'
          observer.observe(el)
        })

      cleanups.push(() => observer.disconnect())
    }

    if (
      !CSS.supports(
        '(animation-timeline: scroll(root)) and (animation-range: 0% 100%)'
      )
    ) {
      const veil = document.querySelector<HTMLElement>('.bottom-scroll-veil')
      if (veil) {
        const onScroll = () => {
          const remaining =
            document.documentElement.scrollHeight -
            (window.scrollY + window.innerHeight)
          veil.dataset.atBottom = remaining < 56 ? 'true' : 'false'
        }
        onScroll()
        window.addEventListener('scroll', onScroll, { passive: true })
        cleanups.push(() => window.removeEventListener('scroll', onScroll))
      }
    }

    return () => {
      cleanups.forEach((fn) => fn())
    }
  }, [posts.length])

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[68rem] flex-col px-4 pt-6 pb-32 sm:px-6 sm:pt-10 lg:px-8">
      {/* ============================================================
          页眉区域：左侧双域名（自动高亮当前访问域名）+ 右侧访客本地时钟
          如需修改域名文案，请编辑 app/data.ts 中的 SITE_CONFIG.headerDomains
         ============================================================ */}
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <DomainBrandPill />

        <BrowserClockChip />
      </header>

      <main id="main-content" className="flex flex-1 flex-col gap-5 sm:gap-6">
        {/* ============================================================
            ROW 1：个人简介卡片（7 列）+ 社交平台与邮箱卡片（5 列）
            名称、别名、兴趣标签与正文均在 app/data.ts 的 PROFILE 中修改
           ============================================================ */}
        <section
          id="overview"
          aria-label="个人简介与社交平台"
          className="grid grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-12"
        >
          {/* 个人简介卡片 */}
          <article className="md3e-card flex h-full flex-col justify-center gap-5 overflow-hidden p-6 sm:p-8 lg:col-span-7">
            {/* Subtle MD3E 4-leaf clover tonal motif */}
            <svg
              aria-hidden="true"
              viewBox="0 0 120 120"
              className="pointer-events-none absolute -top-8 -right-8 h-44 w-44 text-[var(--md-primary-container)] opacity-45"
              fill="currentColor"
            >
              <path d="M60 8C78 8 88 22 84 36C98 32 112 42 112 60C112 78 98 88 84 84C88 98 78 112 60 112C42 112 32 98 36 84C22 88 8 78 8 60C8 42 22 32 36 36C32 22 42 8 60 8Z" />
            </svg>

            <div className="relative z-10 flex flex-col gap-5">
              <div className="md3e-hero-top">
                <ShapeAvatar
                  src={PROFILE.avatar}
                  alt={`${PROFILE.name} (${PROFILE.aliases}) 头像`}
                />

                <div className="min-w-0">
                  <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-[var(--md-primary-container)] px-3 py-0.5 text-xs font-semibold text-[var(--md-on-primary-container)]">
                    <span>aka. {PROFILE.aliases}</span>
                  </div>
                  <h1
                    id="hero-title"
                    className="font-display text-3xl font-extrabold tracking-[-0.03em] text-[var(--md-on-surface)] sm:text-[2.4rem] sm:leading-[1.08]"
                  >
                    {PROFILE.name}
                  </h1>
                  <p className="mt-1.5 text-sm font-medium text-[var(--md-on-surface-variant)]">
                    {PROFILE.tagline}
                  </p>
                </div>
              </div>

              {/* 自我介绍正文（在 app/data.ts 的 PROFILE.bioPrimaryName / bioSecondaryName / bioText 修改） */}
              <p className="max-w-[56ch] text-[0.96rem] leading-[1.78] text-[var(--md-on-surface-variant)]">
                我是{' '}
                <strong className="font-semibold text-[var(--md-on-surface)]">
                  {PROFILE.bioPrimaryName}
                </strong>
                ，也可以叫我{' '}
                <strong className="font-semibold text-[var(--md-on-surface)]">
                  {PROFILE.bioSecondaryName}
                </strong>
                ，{PROFILE.bioText}
              </p>
            </div>
          </article>

          {/* 社交平台与邮箱卡片（链接与文案在 app/data.ts 的 SOCIAL_SECTION / EMAIL / SOCIAL_LINKS 修改） */}
          <div className="lg:col-span-5">
            <SocialConnectCard email={EMAIL} links={SOCIAL_LINKS} />
          </div>
        </section>

        {/* ============================================================
            ROW 2：Apple Music 最近在听（4 列）+ 摄影集（4 列）+ 画稿册（4 列）
            歌单与卡片文案均在 app/data.ts 的 LISTENING_PLAYLIST / PROJECTS 修改
           ============================================================ */}
        <section
          id="sites"
          aria-labelledby="sites-heading"
          className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2 lg:grid-cols-12"
        >
          <h2 id="sites-heading" className="sr-only">
            最近在听与我的站点
          </h2>

          {/* Apple Music 最近在听小组件 */}
          <div className="md:col-span-2 lg:col-span-4">
            <AppleMusicCard initialTracks={initialTracks} />
          </div>

          {/* 站点展示卡片：摄影集（自动静默轮换相册 RSS 照片）& 画稿册 */}
          {PROJECTS.map((project) =>
            project.id === 'photography' ? (
              <GalleryShowcaseCard
                key={project.id}
                project={project}
                initialPhotos={initialGalleryPhotos}
              />
            ) : (
              <a
                key={project.id}
                id={`md3e-site-${project.id}`}
                href={project.link}
                target="_blank"
                rel="noopener noreferrer"
                className="md3e-showcase-card md3e-scroll-card lg:col-span-4"
              >
                <img
                  src={project.image}
                  alt={project.name}
                  width={640}
                  height={420}
                  loading="lazy"
                  decoding="async"
                  className="md3e-showcase-img"
                />
                {/* Scrim for guaranteed WCAG AAA contrast */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(to top, rgb(12 18 32 / 0.88) 0%, rgb(12 18 32 / 0.36) 54%, rgb(12 18 32 / 0.14) 100%)',
                  }}
                />

                <div className="relative z-10 flex items-center justify-between p-5">
                  <span className="font-mono-num inline-flex items-center gap-1.5 rounded-full bg-[rgb(12_18_32/0.58)] px-3 py-1 text-[0.72rem] font-semibold tracking-[0.1em] text-[#eef3ff] uppercase backdrop-blur-md">
                    <SectionBadgeIcon kind="commissions" />
                    <span>{project.tag}</span>
                  </span>
                </div>

                <div className="relative z-10 flex items-end justify-between gap-3 p-5 pt-10">
                  <div className="min-w-0">
                    <div className="font-mono-num text-[0.72rem] tracking-wider text-[#c9d8ff] uppercase">
                      {project.subtitle}
                    </div>
                    <h3 className="font-display mt-0.5 text-2xl font-bold tracking-[-0.02em] text-white">
                      {project.name}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-sm text-[#dbe5ff]/90">
                      {project.description}
                    </p>
                  </div>

                  <span className="md3e-showcase-fab" aria-hidden="true">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </a>
            )
          )}
        </section>

        {/* ============================================================
            ROW 3：近期文章分组列表（WRITING）
            标题、按钮文案与 RSS 地址在 app/data.ts 的 WRITING_SECTION / RSS_URL 修改
           ============================================================ */}
        <section
          id="writing"
          aria-labelledby="writing-heading"
          className="mt-2"
        >
          <div className="md3e-scroll-card mb-4 flex flex-wrap items-end justify-between gap-4 px-1">
            <div>
              <span className="font-mono-num inline-flex items-center gap-1.5 text-[0.72rem] font-semibold tracking-[0.14em] text-[var(--md-primary)] uppercase">
                <SectionBadgeIcon kind="writing" />
                <span>{WRITING_SECTION.eyebrow}</span>
              </span>
              <h2
                id="writing-heading"
                className="font-display mt-1 text-2xl font-extrabold tracking-[-0.025em] text-[var(--md-on-surface)] sm:text-[1.75rem]"
              >
                {WRITING_SECTION.heading}
              </h2>
            </div>

            <div className="flex items-center gap-4">
              {/* 右侧装饰性汉字水印（在 app/data.ts 的 PROFILE.watermarkPinyin / watermarkHanzi 修改） */}
              <div
                aria-hidden="true"
                className="hidden flex-col items-end leading-none select-none sm:flex"
                style={{
                  color:
                    'color-mix(in oklab, var(--md-primary) 20%, transparent)',
                }}
              >
                <span className="font-mono-num text-[0.68rem] tracking-wider">
                  {PROFILE.watermarkPinyin}
                </span>
                <span className="font-display text-3xl font-extrabold tracking-tight">
                  {PROFILE.watermarkHanzi}
                </span>
              </div>

              <a
                id="md3e-all-posts-btn"
                href={PROFILE.blogUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[2.5rem] items-center gap-1.5 rounded-full bg-[var(--md-secondary-container)] px-4 text-sm font-semibold text-[var(--md-on-secondary-container)] no-underline transition-colors hover:bg-[var(--md-primary-container)] hover:text-[var(--md-on-primary-container)]"
              >
                <span>{WRITING_SECTION.allPostsLabel}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {posts.length > 0 ? (
            <div className="md3e-grouped-list">
              {posts.map((post, idx) => (
                <a
                  key={post.link}
                  href={post.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="md3e-grouped-item md3e-scroll-card group"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <span className="font-mono-num inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--md-surface-high)] text-xs font-semibold text-[var(--md-primary)] transition-colors group-hover:bg-[var(--md-primary)] group-hover:text-[var(--md-on-primary)]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="truncate text-[0.98rem] font-semibold text-[var(--md-on-surface)] transition-colors group-hover:text-[var(--md-primary)]">
                      {post.title}
                    </span>
                  </div>

                  <div className="flex shrink-0 items-center gap-2.5">
                    <time
                      dateTime={post.pubDate}
                      className="font-mono-num rounded-full bg-[var(--md-surface-container)] px-2.5 py-1 text-xs font-medium text-[var(--md-on-surface-variant)]"
                    >
                      {formatPostDate(post.pubDate)}
                    </time>
                    <ArrowUpRight className="h-4 w-4 text-[var(--md-outline)] transition-colors duration-200 group-hover:text-[var(--md-primary)]" />
                  </div>
                </a>
              ))}
            </div>
          ) : (
            <div className="md3e-card md3e-scroll-card p-6 text-sm text-[var(--md-on-surface-variant)]">
              {WRITING_SECTION.emptyHint}
            </div>
          )}
        </section>
      </main>

      {/* ============================================================
          页脚区域：版权声明与右侧备案号/说明文案（已预留底部悬浮工具栏安全间距）
          右侧文案与链接可在 app/data.ts 的 SITE_CONFIG.footerNote / footerNoteUrl 修改
         ============================================================ */}
      <footer className="md3e-scroll-card mt-12 flex flex-wrap items-center justify-between gap-2 px-2 text-xs text-[var(--md-on-surface-variant)]">
        <span>
          © {new Date().getFullYear()} {PROFILE.name} · {PROFILE.aliases}
        </span>
        {SITE_CONFIG.footerNote ? (
          SITE_CONFIG.footerNoteUrl ? (
            <a
              href={SITE_CONFIG.footerNoteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono-num text-[var(--md-on-surface-variant)] no-underline opacity-85 transition-colors hover:text-[var(--md-primary)] hover:opacity-100"
            >
              {SITE_CONFIG.footerNote}
            </a>
          ) : (
            <span className="font-mono-num opacity-80">
              {SITE_CONFIG.footerNote}
            </span>
          )
        ) : null}
      </footer>

      {/* 底部渐进滚动模糊柔光遮罩（托住悬浮底栏，滚到页底时自动消隐） */}
      <div className="bottom-scroll-veil" aria-hidden="true" />

      {/* MD3E 底部悬浮导航与主题工具栏 */}
      <FloatingToolbar />
    </div>
  )
}
