'use client'

import { useRef, type KeyboardEvent } from 'react'
import { site } from '@/content/site'
import type { View } from '@/lib/view'
import { useView } from './ViewProvider'

const OPTIONS: readonly View[] = ['oem', 'supplier']

/**
 * The OEM / Supplier toggle (founder, supplier round): a rectangular segmented
 * control at the top-right of the hero, on the content edge one gutter below
 * the nav. A radio group: Tab reaches the chosen segment, the arrow keys move
 * the choice (and the view) along, Home and End jump to the ends.
 *
 * It sits outside the two view panels, so it stays put (and keeps focus) while
 * the page below it fades from one view to the other. The chosen segment is
 * styled from `data-view` on <html>, so it is right on first paint; without
 * JavaScript it is not shown, as it could not change anything.
 */
export function ViewToggle({ className = '' }: { className?: string }) {
  const t = site.viewToggle
  // `view` is 'oem' while hydrating (as on the server), then the view on screen:
  // aria-checked and the tab stop follow it; the look comes from CSS from the start.
  const { view, setView } = useView()
  const buttons = useRef<(HTMLButtonElement | null)[]>([])

  const choose = (v: View, focus = false) => {
    setView(v)
    if (focus) buttons.current[OPTIONS.indexOf(v)]?.focus()
  }

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const at = OPTIONS.indexOf(view)
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
    let next: number | null = null
    if (step) next = (at + step + OPTIONS.length) % OPTIONS.length
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = OPTIONS.length - 1
    if (next === null) return
    e.preventDefault()
    choose(OPTIONS[next], true)
  }

  return (
    <div
      role="radiogroup"
      aria-label={t.label}
      onKeyDown={onKey}
      data-tone="dark"
      className={`hidden js:flex border border-white/40 bg-blue-night/55 text-on-dark ${className}`}
    >
      {OPTIONS.map((v, i) => (
        <button
          key={v}
          ref={(el) => {
            buttons.current[i] = el
          }}
          type="button"
          role="radio"
          aria-checked={view === v}
          tabIndex={view === v ? 0 : -1}
          data-segment={v}
          onClick={() => choose(v)}
          className="ua-segment t-label relative min-h-11 px-4 transition-colors duration-[var(--t-fast)] ease-out focus-visible:outline-2 focus-visible:-outline-offset-4 md:px-5 [&+&]:border-l [&+&]:border-white/40"
        >
          {v === 'oem' ? (
            t.oem
          ) : (
            <>
              <span className="md:hidden">{t.supplierShort}</span>
              <span className="hidden md:inline">{t.supplier}</span>
            </>
          )}
        </button>
      ))}
      {/* Checked look from the attribute set before paint, so the server markup is right for either view */}
      <style href="ua-view-toggle" precedence="default">{`
        .ua-segment { color: var(--on-dark); }
        .ua-segment:hover { background: rgb(255 255 255 / 0.1); }
        .ua-segment:focus-visible { outline-color: var(--white); }
        html:not([data-view='supplier']) .ua-segment[data-segment='oem'],
        html[data-view='supplier'] .ua-segment[data-segment='supplier'] {
          background: var(--white);
          color: var(--blue-night);
        }
        html:not([data-view='supplier']) .ua-segment[data-segment='oem']:focus-visible,
        html[data-view='supplier'] .ua-segment[data-segment='supplier']:focus-visible {
          outline-color: var(--blue-signal);
        }
      `}</style>
    </div>
  )
}

