'use client'

import { useEffect, useState } from 'react'
import { AppleMusicListening } from '@/components/apple-music-listening'
import { Parallax } from '@/components/parallax'
import {
  EMAIL,
  PROFILE,
  PROJECTS,
  SCF_API_URL,
  SOCIAL_LINKS,
  type BlogPostItem,
  type EnrichedMusicTrack,
} from './data'

function ArrowUpRightIcon({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M4.5 11.5L11.5 4.5" />
      <path d="M5.75 4.5H11.5V10.25" />
    </svg>
  )
}

function MailIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="20" height="16" x="2" y="4" rx="3" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  )
}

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

export default function Personal({
  initialTracks,
  initialPosts,
}: {
  initialTracks: EnrichedMusicTrack[]
  initialPosts: BlogPostItem[]
}) {
  const [posts, setPosts] = useState<BlogPostItem[]>(initialPosts)

  // Optional background RSS refresh:
  // - If SCF_API_URL is set (Static HTML + Tencent Cloud SCF), refreshes from SCF Function URL.
  // - Otherwise attempts same-origin /api/rss (works on Cloudflare Workers / SSR; silently ignored on pure static export).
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
        // Static HTML keeps SSG-baked initialPosts
      }
    }

    refreshFeed()
    return () => {
      cancelled = true
    }
  }, [])

  // Progressive enhancement fallback ONLY for legacy browsers without CSS Scroll-Driven Animations
  useEffect(() => {
    if (typeof window === 'undefined' || typeof CSS === 'undefined') return

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches
    if (reducedMotion) return

    const cleanups: Array<() => void> = []

    // 1. Element bottom reveal fallback if view() timeline is unsupported
    if (
      !CSS.supports('(animation-timeline: view()) and (animation-range: entry)')
    ) {
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const el = entry.target as HTMLElement
            const p = Math.min(1, entry.intersectionRatio * 1.25)
            el.style.opacity = String(0.2 + p * 0.8)
            el.style.scale = String(0.94 + p * 0.06)
          }
        },
        {
          threshold: [0, 0.2, 0.4, 0.6, 0.8, 1],
        }
      )
      document.querySelectorAll('.md3e-reveal').forEach((el) => {
        observer.observe(el)
      })
      cleanups.push(() => observer.disconnect())
    }

    // 2. Bottom veil hide-at-end fallback if scroll(root) timeline is unsupported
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
          veil.dataset.atBottom = remaining < 48 ? 'true' : 'false'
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
    <main id="main-content" className="flex flex-col gap-14 md:gap-20">
      {/* 1. Editorial Bio + Apple Music Listening + Action Pills */}
      <section aria-label="关于我" className="flex flex-col gap-6">
        <div className="md3e-reveal space-y-3.5 text-[0.98rem] text-[var(--md-sys-color-on-surface-variant)]">
          <p>
            我是{' '}
            <strong className="font-semibold text-[var(--md-sys-color-on-surface)]">
              Cysime
            </strong>
            ，也可以叫我{' '}
            <strong className="font-semibold text-[var(--md-sys-color-on-surface)]">
              Yukiakari / 雪明
            </strong>
            ，是个喜欢 Hi-Fi 与流行乐、摄影、摆弄电子产品、玩电子游戏以及出门瞎转悠的普通上班族。
          </p>
          <p>曾经在非洲做土木工程，现在在广州从事医药行业的工作。</p>
          <p>
            日常的文字记录在
            <a
              id="bio-blog-chip"
              href={PROFILE.blogUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="md3e-inline-chip"
            >
              <span>博客</span>
              <ArrowUpRightIcon className="h-3 w-3 opacity-80" />
            </a>
            ，快门留下的瞬间整理在
            <a
              id="bio-gallery-chip"
              href={PROFILE.galleryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="md3e-inline-chip"
            >
              <span>摄影相册</span>
              <ArrowUpRightIcon className="h-3 w-3 opacity-80" />
            </a>
            ，也可以通过下方的渠道随时找到我。
          </p>
        </div>

        {/* cai.im-inspired Apple Music Listening Row */}
        <div className="md3e-reveal">
          <AppleMusicListening initialTracks={initialTracks} />
        </div>

        {/* Contact & Social Pills with cai.im Parallax Lift Hover */}
        <div
          id="contact-pills"
          className="md3e-reveal flex flex-wrap items-center gap-3 pt-1"
        >
          <Parallax>
            <a
              id="pill-email"
              href={`mailto:${EMAIL}`}
              className="md3e-pill md3e-pill--primary"
            >
              <MailIcon />
              <span>{EMAIL}</span>
            </a>
          </Parallax>

          {SOCIAL_LINKS.map((social) => (
            <Parallax key={social.id}>
              <a
                id={`pill-${social.id}`}
                href={social.link}
                target="_blank"
                rel="noopener noreferrer"
                className="md3e-pill"
              >
                <span>{social.label}</span>
                <ArrowUpRightIcon className="h-3.5 w-3.5 opacity-70" />
              </a>
            </Parallax>
          ))}
        </div>
      </section>

      {/* 2. Sites / Creations Section */}
      <section id="sites-section" aria-labelledby="sites-heading">
        <div className="md3e-reveal mb-4 flex items-baseline justify-between">
          <h2 id="sites-heading" className="md3e-section-label">
            我的站点 · Sites
          </h2>
        </div>

        <div className="md3e-hover-list">
          <div className="md3e-hover-highlight" aria-hidden="true">
            <div />
          </div>
          {PROJECTS.map((project) => (
            <a
              key={project.id}
              id={`site-row-${project.id}`}
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
              className="md3e-list-row md3e-reveal group"
            >
              <div className="flex w-full min-w-0 items-center gap-3 transition-transform duration-300 motion-safe:lg:group-hover:scale-[1.02]">
                <img
                  src={project.image}
                  alt={project.name}
                  width={52}
                  height={37}
                  loading="lazy"
                  decoding="async"
                  className="md3e-site-thumb"
                />
                <span className="shrink-0 font-semibold text-[var(--md-sys-color-on-surface)] transition-colors duration-300 group-hover:text-[var(--md-sys-color-primary)]">
                  {project.name}
                </span>
                <span className="truncate text-sm text-[var(--md-sys-color-on-surface-variant)]">
                  {project.description}
                </span>
                <span className="md3e-dotted-leader" aria-hidden="true" />
                <span className="md3e-mono-meta hidden sm:inline">
                  {project.tag}
                </span>
                <ArrowUpRightIcon className="h-3.5 w-3.5 shrink-0 text-[var(--md-sys-color-outline)] transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--md-sys-color-primary)]" />
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* 3. Recent Blog Posts Section (with cai.im Watermark & Per-Row Bottom Scroll Blur) */}
      <section id="writing-section" aria-labelledby="writing-heading">
        <div className="md3e-reveal mb-3 flex items-end justify-between">
          <h2 id="writing-heading" className="md3e-section-label">
            近期文章 · Writing
          </h2>
          <div className="md3e-watermark" aria-hidden="true">
            <span className="font-mono text-[0.7rem] tracking-wider">
              {PROFILE.watermarkPinyin}
            </span>
            <span className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              {PROFILE.watermarkHanzi}
            </span>
          </div>
        </div>

        {posts.length > 0 ? (
          <div className="md3e-hover-list">
            <div className="md3e-hover-highlight" aria-hidden="true">
              <div />
            </div>
            {posts.map((post) => (
              <a
                key={post.link}
                href={post.link}
                target="_blank"
                rel="noopener noreferrer"
                className="md3e-list-row md3e-reveal group"
              >
                <div className="flex w-full min-w-0 items-center gap-3 transition-transform duration-300 motion-safe:lg:group-hover:scale-[1.02]">
                  <span className="truncate font-medium text-[var(--md-sys-color-on-surface)] transition-colors duration-300 group-hover:text-[var(--md-sys-color-primary)]">
                    {post.title}
                  </span>
                  <span className="md3e-dotted-leader" aria-hidden="true" />
                  <time
                    dateTime={post.pubDate}
                    className="md3e-mono-meta"
                  >
                    {formatPostDate(post.pubDate)}
                  </time>
                </div>
              </a>
            ))}
          </div>
        ) : (
          <p className="md3e-reveal py-2 text-sm text-[var(--md-sys-color-on-surface-variant)]">
            暂时无法加载近期文章列表，可直接前往博客阅读。
          </p>
        )}

        <div className="md3e-reveal mt-4">
          <a
            id="all-posts-link"
            href={PROFILE.blogUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-1.5 px-1 py-1 text-sm font-medium text-[var(--md-sys-color-on-surface-variant)] transition-colors hover:text-[var(--md-sys-color-primary)]"
          >
            <span>访问博客阅读全部文章</span>
            <span
              aria-hidden="true"
              className="inline-block transition-transform duration-200 group-hover:translate-x-1"
            >
              →
            </span>
          </a>
        </div>
      </section>
    </main>
  )
}
