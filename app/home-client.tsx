'use client'

import { useEffect, useState } from 'react'
import { ShapeAvatar } from '@/components/md3e/shape-avatar'
import { SplitEmailButton } from '@/components/md3e/split-email-button'
import { ConnectedSocialGroup } from '@/components/md3e/connected-social-group'
import { ExpressiveMusicCard } from '@/components/md3e/expressive-music-card'
import { FloatingToolbar } from '@/components/md3e/floating-toolbar'
import {
  EMAIL,
  PROFILE,
  PROJECTS,
  SCF_API_URL,
  SOCIAL_LINKS,
  type BlogPostItem,
  type EnrichedMusicTrack,
} from './data'

const INTERESTS = [
  'Hi-Fi',
  '流行乐',
  '摄影',
  '电子产品',
  '电子游戏',
  '出门瞎转悠',
]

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

function GuangzhouClockChip() {
  const [clock, setClock] = useState<{ text: string; isDay: boolean } | null>(
    null
  )

  useEffect(() => {
    const update = () => {
      try {
        const now = new Date()
        const parts = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Shanghai',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }).formatToParts(now)
        const hh = Number(parts.find((p) => p.type === 'hour')?.value ?? '12')
        const mm = parts.find((p) => p.type === 'minute')?.value ?? '00'
        setClock({
          text: `${String(hh).padStart(2, '0')}:${mm}`,
          isDay: hh >= 6 && hh < 19,
        })
      } catch {
        setClock(null)
      }
    }
    update()
    const id = window.setInterval(update, 30_000)
    return () => window.clearInterval(id)
  }, [])

  return (
    <div
      className="inline-flex items-center gap-2 rounded-full bg-[var(--md-surface-low)] px-3.5 py-1.5 text-xs font-medium text-[var(--md-on-surface-variant)]"
      aria-label="广州当地时间"
    >
      <span
        aria-hidden="true"
        className="h-2 w-2 rounded-full bg-[var(--md-primary)]"
      />
      <span>广州 · UTC+8</span>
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
}: {
  initialTracks: EnrichedMusicTrack[]
  initialPosts: BlogPostItem[]
}) {
  const [posts, setPosts] = useState<BlogPostItem[]>(initialPosts)

  // Optional background RSS refresh (SCF -> same-origin /api/rss -> SSG fallback)
  useEffect(() => {
    let cancelled = false

    async function refreshFeed() {
      try {
        const endpoint = SCF_API_URL
          ? SCF_API_URL.includes('?')
            ? `${SCF_API_URL}&type=rss`
            : `${SCF_API_URL}?type=rss`
          : '/api/rss'
        const res = await fetch(endpoint)
        if (!res.ok) return
        const data = (await res.json()) as
          | BlogPostItem[]
          | { posts?: BlogPostItem[] }
        const fresh = Array.isArray(data) ? data : data.posts || []
        if (!cancelled && fresh.length > 0) {
          setPosts(fresh)
        }
      } catch {
        // Pure static export keeps SSG-baked initialPosts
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
    if (
      CSS.supports('(animation-timeline: view()) and (animation-range: entry)')
    ) {
      return
    }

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

    document.querySelectorAll<HTMLElement>('.md3e-scroll-card').forEach((el) => {
      el.style.opacity = '0'
      el.style.translate = '0 18px'
      el.style.transition = 'opacity 420ms ease-out, translate 480ms ease-out'
      observer.observe(el)
    })

    return () => observer.disconnect()
  }, [posts.length])

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[68rem] flex-col px-4 pt-6 pb-32 sm:px-6 sm:pt-10 lg:px-8">
      {/* Ambient Top Strip */}
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2.5 rounded-full bg-[var(--md-surface-low)] px-3.5 py-1.5 text-xs font-semibold text-[var(--md-on-surface)]">
          <span className="font-mono-num text-[var(--md-primary)]">
            cysi.me
          </span>
          <span aria-hidden="true" className="opacity-35">
            /
          </span>
          <span className="text-[var(--md-on-surface-variant)]">
            {PROFILE.aliases}
          </span>
        </div>

        <GuangzhouClockChip />
      </header>

      <main id="main-content" className="flex flex-1 flex-col gap-5 sm:gap-6">
        {/* ============================================================
            ROW 1: HERO IDENTITY CARD (7 cols) + MD3E MUSIC CARD (5 cols)
           ============================================================ */}
        <section
          id="overview"
          aria-label="个人简介与正在听"
          className="grid grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-12"
        >
          {/* Hero Identity Card */}
          <article className="md3e-card md3e-card--hero flex flex-col justify-between gap-7 overflow-hidden p-6 sm:p-8 lg:col-span-7">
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
                    className="font-display text-3xl font-extrabold tracking-[-0.03em] text-[var(--md-on-surface)] sm:text-[2.45rem] sm:leading-[1.08]"
                  >
                    {PROFILE.name}
                  </h1>
                  <p className="mt-1.5 text-sm font-medium text-[var(--md-on-surface-variant)]">
                    {PROFILE.tagline}
                  </p>
                </div>
              </div>

              <p className="max-w-[54ch] text-[0.98rem] leading-[1.75] text-[var(--md-on-surface-variant)]">
                我是{' '}
                <strong className="font-semibold text-[var(--md-on-surface)]">
                  Cysime
                </strong>
                ，也可以叫我{' '}
                <strong className="font-semibold text-[var(--md-on-surface)]">
                  Yukiakari / 雪明
                </strong>
                ，是个喜欢 Hi-Fi 与流行乐、摄影、摆弄电子产品、玩电子游戏以及出门瞎转悠的普通上班族。日常的文字记录在博客，快门留下的瞬间整理在摄影相册。
              </p>
            </div>

            {/* Expressive Action Row: MD3E Split Button + Connected Social Group */}
            <div className="relative z-10 flex flex-wrap items-center gap-3 pt-1">
              <SplitEmailButton email={EMAIL} />
              <ConnectedSocialGroup links={SOCIAL_LINKS} />
            </div>
          </article>

          {/* Android 16 / Pixel MD3E Music Card */}
          <div className="lg:col-span-5">
            <ExpressiveMusicCard initialTracks={initialTracks} />
          </div>
        </section>

        {/* ============================================================
            ROW 2: STORY TILE (4 cols) + SITES SHOWCASE CARDS (4 + 4 cols)
           ============================================================ */}
        <section
          id="sites"
          aria-labelledby="sites-heading"
          className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2 lg:grid-cols-12"
        >
          <h2 id="sites-heading" className="sr-only">
            关于我与我的站点
          </h2>

          {/* Story & Interests Bento Tile */}
          <article className="md3e-card md3e-card--story md3e-scroll-card flex flex-col justify-between gap-6 p-6 sm:p-7 md:col-span-2 lg:col-span-4">
            <div>
              <span className="font-mono-num text-[0.72rem] font-semibold tracking-[0.14em] uppercase opacity-75">
                JOURNEY · 轨迹
              </span>

              <ol className="mt-4 flex flex-col gap-3.5">
                <li className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-1.5 flex h-3 w-3 shrink-0 rounded-full border-2 border-[var(--md-secondary)] bg-transparent"
                  />
                  <div>
                    <div className="text-xs font-semibold opacity-70">曾经</div>
                    <div className="font-display text-base font-bold">
                      非洲 · 土木工程
                    </div>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-1.5 flex h-3 w-3 shrink-0 rounded-full bg-[var(--md-primary)] shadow-[0_0_0_4px_color-mix(in_oklab,var(--md-primary)_22%,transparent)]"
                  />
                  <div>
                    <div className="text-xs font-semibold opacity-70">现在</div>
                    <div className="font-display text-base font-bold">
                      广州 · 医药行业
                    </div>
                  </div>
                </li>
              </ol>
            </div>

            <div>
              <div className="mb-2.5 text-xs font-semibold opacity-75">
                日常兴趣
              </div>
              <div className="flex flex-wrap gap-1.5">
                {INTERESTS.map((item) => (
                  <span key={item} className="md3e-assist-chip">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </article>

          {/* Showcase Photo Cards: 摄影集 & 画稿册 */}
          {PROJECTS.map((project) => (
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
                <span className="rounded-full bg-[rgb(16_22_36/0.6)] px-3 py-1 text-xs font-semibold tracking-wide text-[#e5ecff] backdrop-blur-md">
                  {project.tag}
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
          ))}
        </section>

        {/* ============================================================
            ROW 3: MD3E GROUPED LIST CARD — WRITING / RECENT POSTS
           ============================================================ */}
        <section
          id="writing"
          aria-labelledby="writing-heading"
          className="md3e-scroll-card mt-2"
        >
          <div className="mb-4 flex flex-wrap items-end justify-between gap-4 px-1">
            <div>
              <span className="font-mono-num text-[0.72rem] font-semibold tracking-[0.14em] text-[var(--md-primary)] uppercase">
                WRITING · 近期文章
              </span>
              <h2
                id="writing-heading"
                className="font-display mt-1 text-2xl font-extrabold tracking-[-0.025em] text-[var(--md-on-surface)] sm:text-[1.75rem]"
              >
                来自博客的最新记录
              </h2>
            </div>

            <div className="flex items-center gap-4">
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
                <span>全部文章</span>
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
                  className="md3e-grouped-item group"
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
                    <ArrowUpRight className="h-4 w-4 text-[var(--md-outline)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--md-primary)]" />
                  </div>
                </a>
              ))}
            </div>
          ) : (
            <div className="md3e-card p-6 text-sm text-[var(--md-on-surface-variant)]">
              暂时无法加载近期文章列表，可直接前往博客阅读。
            </div>
          )}
        </section>
      </main>

      {/* Quiet Editorial Footer with safe clearance above Floating Toolbar */}
      <footer className="mt-12 flex flex-wrap items-center justify-between gap-2 px-2 text-xs text-[var(--md-on-surface-variant)]">
        <span>
          © {new Date().getFullYear()} {PROFILE.name} · {PROFILE.aliases}
        </span>
        <span className="font-mono-num opacity-80">
          Crafted with Material 3 Expressive
        </span>
      </footer>

      {/* MD3E Floating Bottom Toolbar */}
      <FloatingToolbar />
    </div>
  )
}
