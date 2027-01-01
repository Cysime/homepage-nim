'use client'

import { useCallback, useEffect, useState, type MouseEvent } from 'react'
import { ShapeAvatar } from '@/components/md3e/shape-avatar'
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
  type GalleryPhotoItem,
} from './data'

type ResolvedTheme = 'light' | 'dark'

const THEME_STORAGE_KEY = 'md3e-theme'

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

function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined') return 'light'
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light'
}

function readValidOverride(sys: ResolvedTheme): ResolvedTheme | null {
  try {
    localStorage.removeItem('color-scheme')
    localStorage.removeItem('md3e-seed')
    const raw = localStorage.getItem(THEME_STORAGE_KEY)
    if (!raw) return null
    const [ov, savedSys] = raw.split(':')
    if ((ov === 'light' || ov === 'dark') && savedSys === sys && ov !== sys) {
      return ov
    }
    localStorage.removeItem(THEME_STORAGE_KEY)
  } catch {
    // Ignore storage errors
  }
  return null
}

function applyThemeOverride(mode: ResolvedTheme | null) {
  if (typeof document === 'undefined') return
  const meta = document.querySelector('meta[name="color-scheme"]')
  if (mode) {
    if (meta) meta.setAttribute('content', mode)
    document.documentElement.dataset.theme = mode
  } else {
    if (meta) meta.setAttribute('content', 'light dark')
    delete document.documentElement.dataset.theme
  }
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

function SocialInlineIcon({ id }: { id: string }) {
  switch (id) {
    case 'mail':
      return (
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect width="20" height="16" x="2" y="4" rx="2" />
          <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </svg>
      )
    case 'blog':
      return (
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
        </svg>
      )
    case 'telegram':
      return (
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m22 2-7 20-4-9-9-4Z" />
          <path d="M22 2 11 13" />
        </svg>
      )
    case 'weibo':
      return (
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M8.5 14.5c1 1.5 2.5 2 4.5 1.5 2-.5 3.5-2 3-3.5-.4-1.2-2-1.5-3.2-1.2 1-.9 1.2-2.2.3-2.8-1-.7-2.8-.2-4.1 1-1.3 1.2-1.8 3.2-.5 5Z" />
        </svg>
      )
    default:
      return null
  }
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

/** 页眉右上角本地时钟 + 集成深浅色切换（点击右侧太阳/月亮图标切换） */
function BrowserClockThemeChip() {
  const [clock, setClock] = useState<{
    text: string
    utcOffset: string
  } | null>(null)
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>('light')
  const [announcement, setAnnouncement] = useState('')

  useEffect(() => {
    const update = () => {
      const now = new Date()
      const hh = now.getHours()
      const mm = now.getMinutes()
      setClock({
        text: `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`,
        utcOffset: formatUtcOffset(now),
      })
    }
    update()
    const id = window.setInterval(update, 30_000)
    return () => window.clearInterval(id)
  }, [])

  // Follow device prefers-color-scheme by default & whenever OS appearance changes;
  // manual toggle overrides only until the user toggles back or OS appearance changes.
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')

    const syncFromSystem = () => {
      const sys: ResolvedTheme = mq.matches ? 'dark' : 'light'
      const override = readValidOverride(sys)
      applyThemeOverride(override)
      setResolvedTheme(override ?? sys)
    }

    syncFromSystem()

    const onSystemChange = (ev: MediaQueryListEvent) => {
      const nextSys: ResolvedTheme = ev.matches ? 'dark' : 'light'
      try {
        localStorage.removeItem(THEME_STORAGE_KEY)
      } catch {
        // Ignore storage errors
      }
      applyThemeOverride(null)
      setResolvedTheme(nextSys)
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key === THEME_STORAGE_KEY) {
        syncFromSystem()
      }
    }

    mq.addEventListener('change', onSystemChange)
    window.addEventListener('storage', onStorage)
    return () => {
      mq.removeEventListener('change', onSystemChange)
      window.removeEventListener('storage', onStorage)
    }
  }, [])

  const toggleTheme = useCallback(
    (e: MouseEvent<HTMLButtonElement>) => {
      const sys = getSystemTheme()
      const next: ResolvedTheme = resolvedTheme === 'dark' ? 'light' : 'dark'
      const override: ResolvedTheme | null = next === sys ? null : next

      const commit = () => {
        setResolvedTheme(next)
        applyThemeOverride(override)
        setAnnouncement(next === 'dark' ? '已切换为深色模式' : '已切换为浅色模式')
        try {
          if (override) {
            localStorage.setItem(THEME_STORAGE_KEY, `${override}:${sys}`)
          } else {
            localStorage.removeItem(THEME_STORAGE_KEY)
          }
        } catch {
          // Ignore storage errors
        }
      }

      const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches

      if (
        !reducedMotion &&
        typeof document !== 'undefined' &&
        'startViewTransition' in document
      ) {
        const rect = e.currentTarget.getBoundingClientRect()
        const x = rect.left + rect.width / 2
        const y = rect.top + rect.height / 2
        const endRadius = Math.hypot(
          Math.max(x, window.innerWidth - x),
          Math.max(y, window.innerHeight - y)
        )

        const vt = (
          document as Document & {
            startViewTransition: (cb: () => void) => { ready: Promise<void> }
          }
        ).startViewTransition(() => {
          commit()
        })

        vt.ready
          .then(() => {
            document.documentElement.animate(
              {
                clipPath: [
                  `circle(0px at ${x}px ${y}px)`,
                  `circle(${endRadius}px at ${x}px ${y}px)`,
                ],
              },
              {
                duration: 420,
                easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                pseudoElement: '::view-transition-new(root)',
              }
            )
          })
          .catch(() => {
            // Skipped gracefully
          })
      } else {
        commit()
      }
    },
    [resolvedTheme]
  )

  const themeTitle =
    resolvedTheme === 'dark'
      ? '深色模式（点击切换浅色）'
      : '浅色模式（点击切换深色）'

  return (
    <>
      <div
        className="inline-flex items-center gap-2 rounded-full bg-[var(--md-surface-low)] py-1 pr-1.5 pl-3.5 text-xs font-medium text-[var(--md-on-surface-variant)]"
        aria-label="当前本地时间与深浅色切换"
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
          </>
        ) : null}

        <span
          aria-hidden="true"
          className="h-3.5 w-px bg-[var(--md-outline-variant)] opacity-60"
        />

        <button
          id="md3e-theme-toggle"
          type="button"
          onClick={toggleTheme}
          aria-pressed={resolvedTheme === 'dark'}
          aria-label={themeTitle}
          title={themeTitle}
          className="md3e-clock-theme-btn"
        >
          {resolvedTheme === 'dark' ? (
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
              <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
            </svg>
          ) : (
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
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
            </svg>
          )}
        </button>
      </div>

      <p role="status" className="sr-only">
        {announcement}
      </p>
    </>
  )
}

/** 简介下方的轻量化联系邮箱与社交链接（链接在 app/data.ts 的 EMAIL / SOCIAL_LINKS 修改） */
function InlineSocialBar() {
  const [copied, setCopied] = useState(false)

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(EMAIL)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      // Clipboard API unavailable
    }
  }, [])

  return (
    <nav
      id="md3e-inline-socials"
      aria-label="联系方式与社交平台"
      className="md3e-inline-links border-t border-[var(--md-outline-variant)]/35 pt-4"
    >
      <div className="md3e-inline-email">
        <a
          id="md3e-social-email"
          href={`mailto:${EMAIL}`}
          className="md3e-inline-link font-mono-num"
        >
          <SocialInlineIcon id="mail" />
          <span>{EMAIL}</span>
        </a>
        <button
          id="md3e-copy-email"
          type="button"
          onClick={handleCopyEmail}
          aria-label={copied ? '已复制邮箱地址' : '复制邮箱地址'}
          title={copied ? '已复制' : '复制邮箱地址'}
          className="md3e-inline-copy"
        >
          {copied ? (
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M20 6 9 17l-5-5" />
            </svg>
          ) : (
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
              <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
            </svg>
          )}
        </button>
      </div>

      {SOCIAL_LINKS.map((social) => (
        <a
          key={social.id}
          id={`md3e-social-${social.id}`}
          href={social.link}
          target="_blank"
          rel="noopener noreferrer"
          className="md3e-inline-link"
        >
          <SocialInlineIcon id={social.id} />
          <span>{social.label}</span>
          <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
        </a>
      ))}
    </nav>
  )
}

export default function Personal({
  initialPosts,
  initialGalleryPhotos,
}: {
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
          页眉区域：左侧双域名（自动高亮当前访问域名）+ 右侧访客本地时钟与深浅色切换
          如需修改域名文案，请编辑 app/data.ts 中的 SITE_CONFIG.headerDomains
         ============================================================ */}
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <DomainBrandPill />

        <BrowserClockThemeChip />
      </header>

      <main id="main-content" className="flex flex-1 flex-col gap-6 sm:gap-7">
        {/* ============================================================
            ROW 1：左侧个人简介与社交链接（7 列）+ 右侧摄影集/画稿册上下叠排（5 列）
            资料、链接与卡片文案均在 app/data.ts 的 PROFILE / SOCIAL_LINKS / PROJECTS 中修改
           ============================================================ */}
        <section
          id="overview"
          aria-label="个人简介与作品集"
          className="grid grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-12"
        >
          {/* 左侧：个人简介卡片（含底部轻量化邮箱与社交链接） */}
          <article className="md3e-card flex h-full flex-col justify-between gap-6 overflow-hidden p-6 sm:p-8 lg:col-span-7">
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

            <div className="relative z-10">
              <InlineSocialBar />
            </div>
          </article>

          {/* 右侧：摄影集（自动静默轮换相册 RSS 照片）& 画稿册上下叠排 */}
          <div
            id="sites"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1 lg:grid-rows-2"
          >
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
                  className="md3e-showcase-link md3e-scroll-card"
                >
                  <article className="md3e-showcase-card">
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
                      className="pointer-events-none absolute inset-0 z-[1]"
                      style={{
                        background:
                          'linear-gradient(to top, rgb(12 18 32 / 0.9) 0%, rgb(12 18 32 / 0.42) 52%, rgb(12 18 32 / 0.14) 100%)',
                      }}
                    />

                    <div className="md3e-showcase-header">
                      <span className="font-mono-num inline-flex items-center gap-1.5 rounded-full bg-[rgb(12_18_32/0.58)] px-2.5 py-0.5 text-[0.68rem] font-semibold tracking-[0.1em] text-[#eef3ff] uppercase backdrop-blur-md">
                        <SectionBadgeIcon kind="commissions" />
                        <span>{project.tag}</span>
                      </span>
                    </div>

                    <div className="md3e-showcase-body">
                      <div className="min-w-0">
                        <div className="font-mono-num text-[0.68rem] tracking-wider text-[#c9d8ff] uppercase">
                          {project.subtitle}
                        </div>
                        <h3 className="md3e-showcase-title font-display mt-0.5 font-bold tracking-[-0.02em] text-white">
                          {project.name}
                        </h3>
                        <p className="mt-0.5 line-clamp-1 text-xs text-[#dbe5ff]/90 sm:text-[0.82rem]">
                          {project.description}
                        </p>
                      </div>

                      <span className="md3e-showcase-fab" aria-hidden="true">
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </div>
                  </article>
                </a>
              )
            )}
          </div>
        </section>

        {/* ============================================================
            ROW 2：博客文章分组列表（WRITING / 博客）
            标题、按钮文案与 RSS 地址在 app/data.ts 的 WRITING_SECTION / RSS_URL 修改
           ============================================================ */}
        <section
          id="writing"
          aria-labelledby="writing-heading"
          className="mt-1"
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
          © {new Date().getFullYear()} {PROFILE.name}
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

      {/* MD3E 底部悬浮导航栏（概览 / 博客） */}
      <FloatingToolbar />
    </div>
  )
}
