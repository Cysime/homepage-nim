import type { SocialLink } from '@/app/data'

function SocialIcon({ id }: { id: string }) {
  switch (id) {
    case 'blog':
      return (
        <svg
          width="15"
          height="15"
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
          width="15"
          height="15"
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
          width="15"
          height="15"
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
          width="14"
          height="14"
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

export function ConnectedSocialGroup({ links }: { links: SocialLink[] }) {
  return (
    <div
      id="md3e-social-group"
      role="group"
      aria-label="社交与外部链接"
      className="md3e-connected-group"
    >
      {links.map((social) => (
        <a
          key={social.id}
          id={`md3e-social-${social.id}`}
          href={social.link}
          target="_blank"
          rel="noopener noreferrer"
          className="md3e-connected-btn"
        >
          <SocialIcon id={social.id} />
          <span>{social.label}</span>
        </a>
      ))}
    </div>
  )
}
