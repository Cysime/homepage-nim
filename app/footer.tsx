'use client'

import { useCallback, useEffect, useState } from 'react'
import { PROFILE } from './data'

type ThemeMode = 'system' | 'light' | 'dark'

function applyColorScheme(mode: ThemeMode) {
  if (typeof document === 'undefined') return
  const meta = document.querySelector('meta[name="color-scheme"]')
  const contentValue = mode === 'system' ? 'light dark' : mode
  if (meta) {
    meta.setAttribute('content', contentValue)
  }
  if (mode === 'system') {
    delete document.documentElement.dataset.theme
  } else {
    document.documentElement.dataset.theme = mode
  }
}

export function Footer() {
  const [mode, setMode] = useState<ThemeMode>('system')

  useEffect(() => {
    try {
      const saved = localStorage.getItem('color-scheme')
      if (saved === 'light' || saved === 'dark') {
        setMode(saved)
        applyColorScheme(saved)
      } else {
        setMode('system')
        applyColorScheme('system')
      }
    } catch {
      // Ignore storage access errors
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key !== 'color-scheme') return
      const next: ThemeMode =
        e.newValue === 'light' || e.newValue === 'dark' ? e.newValue : 'system'
      setMode(next)
      applyColorScheme(next)
    }

    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const selectTheme = useCallback((next: ThemeMode) => {
    setMode(next)
    applyColorScheme(next)
    try {
      if (next === 'system') {
        localStorage.removeItem('color-scheme')
      } else {
        localStorage.setItem('color-scheme', next)
      }
    } catch {
      // Ignore storage errors
    }
  }, [])

  return (
    <footer
      id="site-footer"
      className="md3e-reveal mt-20 flex flex-wrap items-center justify-between gap-4 pt-6 text-xs text-[var(--md-sys-color-on-surface-variant)]"
      style={{
        borderTop:
          '1px solid color-mix(in oklab, var(--md-sys-color-outline-variant) 55%, transparent)',
      }}
    >
      <div className="flex items-center gap-2">
        <span>© {new Date().getFullYear()} {PROFILE.name}</span>
        <span aria-hidden="true" className="opacity-45">
          ·
        </span>
        <span className="font-mono text-[0.75rem] opacity-80">Yukiakari</span>
      </div>

      <div
        id="theme-switcher"
        role="radiogroup"
        aria-label="色彩主题切换"
        className="md3e-theme-group"
      >
        <button
          id="theme-btn-light"
          type="button"
          role="radio"
          aria-checked={mode === 'light'}
          aria-label="浅色模式"
          title="浅色模式"
          onClick={() => selectTheme('light')}
          className="md3e-theme-btn"
        >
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
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
          </svg>
        </button>

        <button
          id="theme-btn-system"
          type="button"
          role="radio"
          aria-checked={mode === 'system'}
          aria-label="跟随系统主题"
          title="跟随系统"
          onClick={() => selectTheme('system')}
          className="md3e-theme-btn"
        >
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
            <rect x="2" y="3" width="20" height="14" rx="2" />
            <path d="M8 21h8M12 17v4" />
          </svg>
        </button>

        <button
          id="theme-btn-dark"
          type="button"
          role="radio"
          aria-checked={mode === 'dark'}
          aria-label="深色模式"
          title="深色模式"
          onClick={() => selectTheme('dark')}
          className="md3e-theme-btn"
        >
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
            <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
          </svg>
        </button>
      </div>
    </footer>
  )
}
