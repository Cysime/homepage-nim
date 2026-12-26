import { SOCIAL_SECTION, type SocialLink } from '@/app/data'
import { SplitEmailButton } from './split-email-button'

function SocialIcon({ id }: { id: string }) {
  switch (id) {
    case 'blog':
      return (
        <svg
          width="16"
          height="16"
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
          width="16"
          height="16"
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
          width="16"
          height="16"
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
    case 'x':
      return (
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      )
    default:
      return null
  }
}

export function SocialConnectCard({
  email,
  links,
}: {
  email: string
  links: SocialLink[]
}) {
  return (
    <section
      id="md3e-social-card"
      aria-labelledby="social-card-heading"
      className="md3e-card md3e-card--connect flex h-full flex-col justify-between gap-5 p-6 sm:p-7"
    >
      {/* 社交卡片标题与副标题（文案在 app/data.ts 的 SOCIAL_SECTION 修改） */}
      <div>
        <span className="font-mono-num inline-flex items-center gap-1.5 text-[0.72rem] font-semibold tracking-[0.14em] text-[var(--md-primary)] uppercase">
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
            <path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8" />
          </svg>
          <span>{SOCIAL_SECTION.eyebrow}</span>
        </span>
        <h2
          id="social-card-heading"
          className="font-display mt-1 text-xl font-bold tracking-[-0.02em] text-[var(--md-on-surface)]"
        >
          {SOCIAL_SECTION.heading}
        </h2>
        <p className="mt-1 text-sm text-[var(--md-on-surface-variant)]">
          {SOCIAL_SECTION.description}
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <SplitEmailButton email={email} />

        <div
          role="group"
          aria-label="社交平台链接"
          className="md3e-social-grid"
        >
          {links.map((social) => (
            <a
              key={social.id}
              id={`md3e-social-${social.id}`}
              href={social.link}
              target="_blank"
              rel="noopener noreferrer"
              className="md3e-social-tile group"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--md-surface-container)] text-[var(--md-primary)] transition-colors group-hover:bg-[var(--md-primary)] group-hover:text-[var(--md-on-primary)]">
                  <SocialIcon id={social.id} />
                </span>
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold leading-tight">
                    {social.label}
                  </div>
                  {social.handle ? (
                    <div className="truncate text-[0.72rem] opacity-70">
                      {social.handle}
                    </div>
                  ) : null}
                </div>
              </div>
              <span
                aria-hidden="true"
                className="hidden shrink-0 text-xs opacity-50 transition-opacity group-hover:opacity-100 sm:inline"
              >
                ↗
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
