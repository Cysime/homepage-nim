'use client'

import { useEffect, useId, useRef, useState } from 'react'

export function SplitEmailButton({ email }: { email: string }) {
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const popoverId = `email-actions-${rawId}`
  const anchorName = `--email-split-${rawId}`
  const popoverRef = useRef<HTMLDivElement>(null)
  const [expanded, setExpanded] = useState(false)
  const [statusMessage, setStatusMessage] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const el = popoverRef.current
    if (!el) return
    const onToggle = (event: Event) => {
      const toggleEvent = event as ToggleEvent
      setExpanded(toggleEvent.newState === 'open')
    }
    el.addEventListener('toggle', onToggle)
    return () => el.removeEventListener('toggle', onToggle)
  }, [])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(email)
      setCopied(true)
      setStatusMessage(`已复制邮箱地址 ${email}`)
      setTimeout(() => setCopied(false), 2200)
      popoverRef.current?.hidePopover?.()
    } catch {
      setStatusMessage('复制失败，请手动复制邮箱地址')
    }
  }

  return (
    <div className="relative inline-flex items-center">
      <div
        className="md3e-split-btn"
        style={{ anchorName } as React.CSSProperties}
      >
        <a
          id="md3e-email-primary"
          href={`mailto:${email}`}
          className="md3e-split-leading"
        >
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
            <rect width="20" height="16" x="2" y="4" rx="3" />
            <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
          </svg>
          <span>{copied ? '已复制邮箱 ✓' : email}</span>
        </a>

        <button
          id="md3e-email-menu-btn"
          type="button"
          className="md3e-split-trailing"
          aria-label="更多邮箱操作"
          aria-expanded={expanded}
          title="更多邮箱操作"
          popoverTarget={popoverId}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
      </div>

      {/* Native Popover action group tethered via CSS Anchor Positioning */}
      <div
        ref={popoverRef}
        id={popoverId}
        popover="auto"
        className="md3e-popover md3e-popover--below min-w-[13.5rem]"
        style={{ positionAnchor: anchorName } as React.CSSProperties}
      >
        <button
          id="md3e-copy-email-action"
          type="button"
          onClick={handleCopy}
          className="md3e-popover-action"
        >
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
            <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
            <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
          </svg>
          <span>复制 {email}</span>
        </button>
        <a
          href={`mailto:${email}`}
          onClick={() => popoverRef.current?.hidePopover?.()}
          className="md3e-popover-action"
        >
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
            <path d="M22 2 11 13" />
            <path d="m22 2-7 20-4-9-9-4Z" />
          </svg>
          <span>打开邮件客户端</span>
        </a>
      </div>

      <p role="status" className="sr-only">
        {statusMessage}
      </p>
    </div>
  )
}
