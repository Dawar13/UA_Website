'use client'

import { useRef, type KeyboardEvent } from 'react'
import { CURRENCIES } from '@/content/roiConfig'
import { site } from '@/content/site'
import { CURRENCY_KEYS, rateParts, type CurrencyKey } from '@/lib/roi'
import { setCurrency, useCurrency } from './currency'

/** `{n}`-style placeholders in the copy */
function fill(template: string, vars: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => vars[k] ?? '')
}

/**
 * The ROI calculator's currency toggle (founder: "a currency toggle in blue ...
 * INR, USD, JPY"): a rectangular segmented control in signal blue, the chosen
 * segment solid blue with white text, the others white with blue text, all on
 * 1px blue lines. A radio group like the view toggle: one tab stop, the arrow
 * keys move the choice, Home and End jump to the ends; the 2px focus ring is
 * drawn 4px inside the segment (white on the blue one).
 *
 * Shared by both views (components/roi/currency.ts). With USD or JPY chosen, a
 * muted note states the rate the figures were converted at (content/roiConfig.ts).
 * Without JavaScript it is not shown, as it could not change anything.
 */
export function CurrencyToggle({ id, className = '' }: { id: string; className?: string }) {
  const t = site.roi.ui.currency
  const currency = useCurrency()
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const noteId = `${id}-rate`
  const rate = currency === 'INR' ? null : rateParts(CURRENCIES[currency])

  const choose = (c: CurrencyKey, focus = false) => {
    setCurrency(c)
    if (focus) buttons.current[CURRENCY_KEYS.indexOf(c)]?.focus()
  }

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const at = CURRENCY_KEYS.indexOf(currency)
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
    let next: number | null = null
    if (step) next = (at + step + CURRENCY_KEYS.length) % CURRENCY_KEYS.length
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = CURRENCY_KEYS.length - 1
    if (next === null) return
    e.preventDefault()
    choose(CURRENCY_KEYS[next], true)
  }

  return (
    <div className={`hidden js:flex items-center gap-x-3 md:gap-x-4 lg:flex-col lg:items-end lg:gap-y-1.5 ${className}`}>
      <div
        role="radiogroup"
        aria-label={t.label}
        aria-describedby={rate ? noteId : undefined}
        onKeyDown={onKey}
        className="flex flex-none border border-blue-signal bg-white"
      >
        {CURRENCY_KEYS.map((c, i) => {
          const on = c === currency
          return (
            <button
              key={c}
              ref={(el) => {
                buttons.current[i] = el
              }}
              type="button"
              role="radio"
              aria-checked={on}
              tabIndex={on ? 0 : -1}
              data-surface={on ? 'dark' : undefined}
              onClick={() => choose(c)}
              className={`t-label min-h-9 whitespace-nowrap px-3 transition-colors duration-[var(--t-fast)] ease-out focus-visible:outline-2 focus-visible:-outline-offset-4 pointer-coarse:min-h-11 [&+&]:border-l [&+&]:border-blue-signal ${
                on ? 'bg-blue-signal text-white focus-visible:outline-white' : 'bg-white text-blue-signal hover:text-blue-night focus-visible:outline-blue-signal'
              }`}
            >
              <span aria-hidden>{CURRENCIES[c].symbol}</span> {c}
              <span className="sr-only">, {t.names[c]}</span>
            </button>
          )
        })}
      </div>
      {rate ? (
        <p id={noteId} className="t-micro min-w-0 bg-white text-ink-muted lg:text-right">
          {fill(t.rate, rate)}
        </p>
      ) : null}
    </div>
  )
}
