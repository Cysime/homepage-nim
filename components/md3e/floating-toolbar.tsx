'use client'

import { useEffect, useRef, useState } from 'react'

const NAV_ITEMS = [
  { id: 'overview', label: '概览' },
  { id: 'writing', label: '博客' },
] as const

export function FloatingToolbar() {
  const toolbarRef = useRef<HTMLDivElement>(null)
  const [activeSection, setActiveSection] = useState<string>('overview')

  // Section scroll-spy across Overview and Blog
  useEffect(() => {
    const sections = NAV_ITEMS.map((item) =>
      document.getElementById(item.id)
    ).filter((el): el is HTMLElement => Boolean(el))
    if (sections.length === 0) return

    const syncByScroll = () => {
      const writingEl = document.getElementById('writing')
      if (!writingEl) return
      const rect = writingEl.getBoundingClientRect()
      const atBottom =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 48
      if (atBottom || rect.top <= window.innerHeight * 0.42) {
        setActiveSection('writing')
      } else {
        setActiveSection('overview')
      }
    }

    syncByScroll()
    window.addEventListener('scroll', syncByScroll, { passive: true })
    window.addEventListener('resize', syncByScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', syncByScroll)
      window.removeEventListener('resize', syncByScroll)
    }
  }, [])

  // Modern Web Guidance: Roving tabindex fallback when native focusgroup is unavailable
  useEffect(() => {
    const bar = toolbarRef.current
    if (!bar || 'focusGroup' in HTMLElement.prototype) return

    const getItems = () => Array.from(bar.querySelectorAll<HTMLElement>('a'))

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

  return (
    <div className="md3e-dock-wrap">
      <nav
        ref={toolbarRef}
        id="md3e-floating-toolbar"
        aria-label="页面导航"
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
      </nav>
    </div>
  )
}
