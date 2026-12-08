'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import {
  VIEW_ATTR,
  VIEW_STORAGE_KEY,
  currentView,
  urlForView,
  viewFromSearch,
  type View,
} from '@/lib/view'

/** --t-fast: the page fades out over this before the view changes, then back in over --t-base */
const FADE_OUT_MS = 180
const SWAP_ATTR = 'data-view-swap'

type SwitchOptions = {
  /** How the URL records the change: a new history entry (a choice), in place, or not at all (Back/Forward) */
  history?: 'push' | 'replace' | 'none'
  /** Scroll to this element id once the new view shows */
  scrollTo?: string
  /** Fade the page (default); off on load */
  fade?: boolean
  /** Render the new panel synchronously (default); not from an effect, where React is already committing */
  sync?: boolean
}

type ViewContextValue = {
  /**
   * The view on screen. 'oem' during hydration on every page, so components can
   * render it without a mismatch; the real view follows straight after. Visible
   * differences that must be right on first paint use `data-only` instead.
   */
  view: View
  /** Views whose panel has been rendered live (hydrated or rendered on the client) */
  live: ReadonlySet<View>
  /** The visitor's choice: a new history entry, remembered, with a short fade */
  setView: (view: View) => void
}

const BOTH: ReadonlySet<View> = new Set<View>(['oem', 'supplier'])

const ViewContext = createContext<ViewContextValue>({ view: 'oem', live: BOTH, setView: () => {} })

export const useView = () => useContext(ViewContext)

function remember(view: View) {
  try {
    localStorage.setItem(VIEW_STORAGE_KEY, view)
  } catch {
    // Storage blocked (private mode, policy): the URL still carries the choice
  }
}

/** The view panel (components/view/ViewPanel.tsx) holding an element, if any */
function viewOf(el: Element | null): View | null {
  const panel = el?.closest<HTMLElement>('[data-view-panel]')
  const v = panel?.dataset.viewPanel
  return v === 'oem' || v === 'supplier' ? v : null
}

const hashTarget = () => {
  const id = decodeURIComponent(location.hash.slice(1))
  return id ? document.getElementById(id) : null
}

/**
 * Holds the OEM / Supplier view (lib/view.ts) for the whole site: the nav, the
 * toggle in the hero, and the two view panels on the home page.
 *
 * - A choice (setView) adds a history entry with `?for=supplier` (none for OEM),
 *   is remembered in localStorage, and swaps the page under a short fade.
 * - Back and Forward restore the view their entry was made in.
 * - A link to a section that lives in the other view (the footer's links, say)
 *   switches to that view and then scrolls to it.
 */
export function ViewProvider({ children }: { children: ReactNode }) {
  const [view, setViewState] = useState<View>('oem')
  // Server: both panels render. Client: only the view chosen before paint is hydrated.
  const [live, setLive] = useState<ReadonlySet<View>>(() => (typeof window === 'undefined' ? BOTH : new Set([currentView()])))
  const timer = useRef(0)

  const switchTo = useCallback((next: View, { history = 'push', scrollTo, fade = true, sync = true }: SwitchOptions = {}) => {
    const root = document.documentElement
    window.clearTimeout(timer.current)

    if (history !== 'none') {
      const url = urlForView(next, location.href, scrollTo ? `#${scrollTo}` : undefined)
      if (url !== location.href) window.history[history === 'push' ? 'pushState' : 'replaceState'](window.history.state, '', url)
    }
    remember(next)

    const commit = () => {
      const apply = () => {
        if (next === 'supplier') root.setAttribute(VIEW_ATTR, 'supplier')
        else root.removeAttribute(VIEW_ATTR)
        setLive((s) => (s.has(next) ? s : new Set([...s, next])))
        setViewState(next)
      }
      // Synchronously, so the panel is rendered live while it is shown: components
      // that measure themselves on mount never measure a hidden panel.
      if (sync) flushSync(apply)
      else apply()
      if (scrollTo) document.getElementById(scrollTo)?.scrollIntoView()
    }

    const changing = currentView() !== next
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!changing || !fade || still) {
      commit()
      root.removeAttribute(SWAP_ATTR)
      return
    }
    root.setAttribute(SWAP_ATTR, '')
    timer.current = window.setTimeout(() => {
      commit()
      // One frame at the new view's first paint, then fade it in
      requestAnimationFrame(() => root.removeAttribute(SWAP_ATTR))
    }, FADE_OUT_MS)
  }, [])

  useEffect(() => {
    // Settle the view chosen before paint: the URL always says it from here on,
    // and a hash that names a section in the other view wins over the rest.
    const chosen = currentView()
    const target = hashTarget()
    const owner = viewOf(target)
    if (owner && owner !== chosen) switchTo(owner, { history: 'replace', scrollTo: target!.id, fade: false, sync: false })
    else switchTo(chosen, { history: 'replace', fade: false, sync: false })

    // Back and Forward: the URL is the record of the view
    const onPop = () => {
      const v = viewFromSearch(location.search) ?? 'oem'
      if (v !== currentView()) switchTo(v, { history: 'none' })
    }
    // An in-page link to a section that is in the other view
    const onHash = () => {
      const t = hashTarget()
      const v = viewOf(t)
      if (t && v && v !== currentView()) switchTo(v, { history: 'replace', scrollTo: t.id })
    }
    window.addEventListener('popstate', onPop)
    window.addEventListener('hashchange', onHash)
    return () => {
      window.removeEventListener('popstate', onPop)
      window.removeEventListener('hashchange', onHash)
      window.clearTimeout(timer.current)
    }
  }, [switchTo])

  const value = useMemo<ViewContextValue>(() => ({ view, live, setView: (v: View) => switchTo(v) }), [view, live, switchTo])
  return <ViewContext.Provider value={value}>{children}</ViewContext.Provider>
}
