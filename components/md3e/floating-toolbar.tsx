'use client'

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type MouseEvent,
} from 'react'

type ResolvedTheme = 'light' | 'dark'
type SeedKey = 'cobalt' | 'azure' | 'indigo'

const NAV_ITEMS = [
  { id: 'overview', label: '概览' },
  { id: 'sites', label: '站点' },
  { id: 'writing', label: '文章' },
] as const

const SEED_OPTIONS: Array<{
  key: SeedKey
  label: string
  swatches: [string, string, string, string]
}> = [
  {
    key: 'cobalt',
    label: '矢车菊蓝',
    swatches: ['#5880E8', '#D8E2FF', '#2890F8', '#161B26'],
  },
  {
    key: 'azure',
    label: '晴空冰蓝',
    swatches: ['#2890F8', '#CDE5FF', '#008A8A', '#131C26'],
  },
  {
    key: 'indigo',
    label: '暮色靛蓝',
    swatches: ['#5E6CE6', '#DFE0FF', '#9B5CA6', '#171928'],
  },
]

const THEME_STORAGE_KEY = 'md3e-theme'

function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined') return 'light'
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light'
}

function readValidOverride(sys: ResolvedTheme): ResolvedTheme | null {
  try {
    localStorage.removeItem('color-scheme')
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

function applySeed(seed: SeedKey) {
  if (typeof document === 'undefined') return
  document.documentElement.dataset.seed = seed
}

export function FloatingToolbar() {
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const seedPopoverId = `md3e-seed-popover-${rawId}`
  const seedAnchorName = `--md3e-seed-btn-${rawId}`

  const toolbarRef = useRef<HTMLDivElement>(null)
  const seedPopoverRef = useRef<HTMLDivElement>(null)

  const [activeSection, setActiveSection] = useState<string>('overview')
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>('light')
  const [seed, setSeed] = useState<SeedKey>('cobalt')
  const [seedOpen, setSeedOpen] = useState(false)
  const [announcement, setAnnouncement] = useState('')

  // Follow device prefers-color-scheme by default & whenever OS appearance changes;
  // manual toggle overrides only until the user toggles back or OS appearance changes.
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')

    const syncFromSystem = () => {
      const sys: ResolvedTheme = mq.matches ? 'dark' : 'light'
      const override = readValidOverride(sys)
      applyThemeOverride(override)
      setResolvedTheme(override ?? sys)

      try {
        const savedSeed = localStorage.getItem('md3e-seed')
        if (
          savedSeed === 'cobalt' ||
          savedSeed === 'azure' ||
          savedSeed === 'indigo'
        ) {
          setSeed(savedSeed)
          applySeed(savedSeed)
        }
      } catch {
        // Ignore storage errors
      }
    }

    syncFromSystem()

    // Whenever the device switches between light and dark mode, follow the device immediately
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
      if (
        e.key === 'md3e-seed' &&
        (e.newValue === 'cobalt' ||
          e.newValue === 'azure' ||
          e.newValue === 'indigo')
      ) {
        setSeed(e.newValue)
        applySeed(e.newValue)
      }
    }

    mq.addEventListener('change', onSystemChange)
    window.addEventListener('storage', onStorage)
    return () => {
      mq.removeEventListener('change', onSystemChange)
      window.removeEventListener('storage', onStorage)
    }
  }, [])

  useEffect(() => {
    const el = seedPopoverRef.current
    if (!el) return
    const onToggle = (e: Event) => {
      setSeedOpen((e as ToggleEvent).newState === 'open')
    }
    el.addEventListener('toggle', onToggle)
    return () => el.removeEventListener('toggle', onToggle)
  }, [])

  // Section scroll-spy
  useEffect(() => {
    const sections = NAV_ITEMS.map((item) =>
      document.getElementById(item.id)
    ).filter((el): el is HTMLElement => Boolean(el))
    if (sections.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id)
        }
      },
      {
        rootMargin: '-22% 0px -50% 0px',
        threshold: [0.1, 0.35, 0.65],
      }
    )

    sections.forEach((sec) => observer.observe(sec))
    return () => observer.disconnect()
  }, [])

  // Modern Web Guidance: Roving tabindex fallback when native focusgroup is unavailable
  useEffect(() => {
    const bar = toolbarRef.current
    if (!bar || 'focusGroup' in HTMLElement.prototype) return

    const getItems = () =>
      Array.from(bar.querySelectorAll<HTMLElement>('a, button')).filter(
        (el) => !el.closest('[popover]')
      )

    const items = getItems()
    items.forEach((el, idx) => {
      el.tabIndex = idx === 0 ? 0 : -1
    })

    const onFocusIn = (e: FocusEvent) => {
      const target = e.target as HTMLElement | null
      const currentItems = getItems()
      if (target && currentItems.includes(target)) {
        currentItems.forEach((el) => {
          el.tabIndex = el === target ? 0 : -1
        })
      }
    }

    const onKeyDown = (e: KeyboardEvent) => {
      const currentItems = getItems()
      const activeIdx = currentItems.indexOf(
        document.activeElement as HTMLElement
      )
      if (activeIdx === -1) return

      const rtl = getComputedStyle(bar).direction === 'rtl'
      let nextIdx = -1

      if (e.key === 'ArrowRight') {
        nextIdx =
          (activeIdx + (rtl ? -1 : 1) + currentItems.length) %
          currentItems.length
      } else if (e.key === 'ArrowLeft') {
        nextIdx =
          (activeIdx + (rtl ? 1 : -1) + currentItems.length) %
          currentItems.length
      } else if (e.key === 'Home') {
        nextIdx = 0
      } else if (e.key === 'End') {
        nextIdx = currentItems.length - 1
      } else {
        return
      }

      e.preventDefault()
      currentItems[nextIdx]?.focus()
    }

    bar.addEventListener('focusin', onFocusIn)
    bar.addEventListener('keydown', onKeyDown)
    return () => {
      bar.removeEventListener('focusin', onFocusIn)
      bar.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  // Direct 2-way toggle: Light <-> Dark (automatically clears override when matching device theme)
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

  const selectSeed = useCallback((nextSeed: SeedKey, label: string) => {
    setSeed(nextSeed)
    applySeed(nextSeed)
    setAnnouncement(`已切换动态蓝调为${label}`)
    try {
      localStorage.setItem('md3e-seed', nextSeed)
    } catch {
      // Ignore storage errors
    }
    seedPopoverRef.current?.hidePopover?.()
  }, [])

  const themeTitle =
    resolvedTheme === 'dark' ? '切换到浅色模式' : '切换到深色模式'

  return (
    <>
      <div className="md3e-dock-wrap">
        <div
          ref={toolbarRef}
          id="md3e-floating-toolbar"
          role="toolbar"
          aria-label="页面导航与外观控制"
          className="md3e-dock"
          {...({ focusgroup: 'toolbar wrap' } as Record<string, string>)}
        >
          <div role="group" aria-label="页面分区" className="md3e-dock-nav">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  data-active={isActive ? 'true' : 'false'}
                  aria-current={isActive ? 'location' : undefined}
                  onClick={() => setActiveSection(item.id)}
                  className="md3e-dock-item"
                >
                  <span>{item.label}</span>
                </a>
              )
            })}
          </div>

          <span
            role="separator"
            aria-orientation="vertical"
            className="md3e-dock-sep"
          />

          <div
            role="group"
            aria-label="主题与动态色彩"
            className="flex items-center gap-1"
          >
            <button
              id="md3e-theme-toggle"
              type="button"
              onClick={toggleTheme}
              className="md3e-dock-icon-btn"
              aria-label={themeTitle}
              title={themeTitle}
            >
              {resolvedTheme === 'dark' ? (
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                </svg>
              ) : (
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
                </svg>
              )}
            </button>

            <button
              id="md3e-seed-trigger"
              type="button"
              className="md3e-dock-icon-btn"
              aria-label="切换雪明动态蓝调色板"
              aria-expanded={seedOpen}
              title="雪明动态蓝调色板"
              style={{ anchorName: seedAnchorName } as React.CSSProperties}
              popoverTarget={seedPopoverId}
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
                <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
                <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
                <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
                <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Material You 4-Quadrant Dynamic Seed Picker Popover */}
      <div
        ref={seedPopoverRef}
        id={seedPopoverId}
        popover="auto"
        className="md3e-popover md3e-popover--above min-w-[15rem]"
        style={{ positionAnchor: seedAnchorName } as React.CSSProperties}
      >
        <div className="px-3 pt-1.5 pb-2.5 text-[0.7rem] font-semibold tracking-wider whitespace-nowrap text-[var(--md-outline)] uppercase">
          Yukiakari 动态色板
        </div>
        <div
          role="radiogroup"
          aria-label="选择动态蓝调种子色"
          className="flex items-center justify-between gap-4 px-3 pb-2"
        >
          {SEED_OPTIONS.map((opt) => (
            <div
              key={opt.key}
              className="flex shrink-0 flex-col items-center gap-1.5"
            >
              <button
                id={`md3e-seed-${opt.key}`}
                type="button"
                role="radio"
                aria-checked={seed === opt.key}
                aria-label={opt.label}
                title={opt.label}
                onClick={() => selectSeed(opt.key, opt.label)}
                className="md3e-seed-swatch"
              >
                <span style={{ backgroundColor: opt.swatches[0] }} />
                <span style={{ backgroundColor: opt.swatches[1] }} />
                <span style={{ backgroundColor: opt.swatches[2] }} />
                <span style={{ backgroundColor: opt.swatches[3] }} />
              </button>
              <span className="text-[0.72rem] font-medium whitespace-nowrap text-[var(--md-on-surface-variant)]">
                {opt.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      <p role="status" className="sr-only">
        {announcement}
      </p>
    </>
  )
}
