import Link from 'next/link'
import { PROFILE } from './data'

export function Header() {
  return (
    <header id="site-header" className="md3e-reveal mb-9 flex flex-col gap-5">
      <div className="flex items-center gap-4">
        <Link
          id="hero-avatar-link"
          href="/"
          className="md3e-avatar-wrap shrink-0"
          aria-label={`${PROFILE.name} 主页`}
        >
          <img
            src={PROFILE.avatar}
            alt={`${PROFILE.name} (${PROFILE.aliases}) 头像`}
            width={60}
            height={60}
            fetchPriority="high"
            decoding="async"
            className="md3e-avatar-img"
          />
        </Link>

        <div className="min-w-0">
          <h1
            id="hero-title"
            className="text-xl font-bold tracking-[-0.02em] text-[var(--md-sys-color-on-surface)] sm:text-[1.35rem]"
          >
            {PROFILE.name}
          </h1>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-[var(--md-sys-color-on-surface-variant)]">
            <span className="font-medium text-[var(--md-sys-color-primary)]">
              aka. {PROFILE.aliases}
            </span>
            <span aria-hidden="true" className="opacity-45">
              ·
            </span>
            <span>{PROFILE.tagline}</span>
          </p>
        </div>
      </div>
    </header>
  )
}
