'use client'

import { useCallback, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { UNIT_TEXT } from '@/content/roiConfig'
import {
  fieldFromShown,
  fieldToShown,
  formatFieldIn,
  isMoneyUnit,
  moneyParts,
  parseNumber,
  type CurrencyDef,
  type InputDef,
  type UnitKey,
} from '@/lib/roi'
import { useReducedMotion } from '@/lib/useReducedMotion'
import styles from './roi.module.css'

/** The count-up on every value (founder): about 300ms, none with reduced motion */
export const COUNT_MS = 300

/**
 * Runs `write` with a number that counts from the last value shown to `value`
 * over COUNT_MS (ease-out cubic), straight to the DOM: no React state per frame.
 * An interrupted count carries on from where it is.
 */
function useCountUp(value: number, write: (n: number) => void) {
  const reduced = useReducedMotion()
  const shown = useRef(value)
  // A new `write` (another currency) rewrites the number on screen at once
  const written = useRef(write)
  useLayoutEffect(() => {
    if (written.current === write) return
    written.current = write
    write(shown.current)
  }, [write])
  useLayoutEffect(() => {
    const write = written.current
    const from = shown.current
    if (reduced || from === value) {
      shown.current = value
      write(value)
      return
    }
    const start = performance.now()
    let raf = requestAnimationFrame(function tick(now) {
      const t = Math.min(1, (now - start) / COUNT_MS)
      const n = from + (value - from) * (1 - Math.pow(1 - t, 3))
      shown.current = n
      write(n)
      if (t < 1) raf = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(raf)
    // `written` is a ref; `write` only touches refs and pure formatters
  }, [value, reduced])
}

/**
 * A money amount in the chosen currency, `₹8.5 lakh`, `₹2.7 crore`, `$1.4M`
 * or `¥690K`, counting up on change (the value is always rupees). The text
 * React renders is frozen at the first value (the server's, in INR), so React
 * never writes over the count; the hook owns the text after that, and a change
 * of currency rewrites it at once. The unit is set in `unitClassName`, after a
 * space for lakh and crore and straight after the number for K, M and B.
 */
export function CountMoney({
  value,
  currency,
  unitClassName = '',
}: {
  value: number
  currency: CurrencyDef
  unitClassName?: string
}) {
  const amountRef = useRef<HTMLSpanElement>(null)
  const gapRef = useRef<HTMLSpanElement>(null)
  const unitRef = useRef<HTMLSpanElement>(null)
  const [first] = useState(() => moneyParts(value, currency))
  const write = useCallback(
    (n: number) => {
      const p = moneyParts(n, currency)
      if (amountRef.current) amountRef.current.textContent = `${p.sign}${p.symbol}${p.amount}`
      if (gapRef.current) gapRef.current.textContent = p.gap
      if (unitRef.current) unitRef.current.textContent = p.unit
    },
    [currency],
  )
  useCountUp(value, write)
  return (
    <>
      <span ref={amountRef}>{`${first.sign}${first.symbol}${first.amount}`}</span>
      <span ref={gapRef}>{first.gap}</span>
      <span ref={unitRef} className={unitClassName}>
        {first.unit}
      </span>
    </>
  )
}

/** How a unit shows in a field in this currency: before and after the number, and read aloud */
export function unitText(unit: UnitKey, currency: CurrencyDef): { prefix?: string; suffix?: string; spoken: string } {
  const own = isMoneyUnit(unit) ? currency.fields?.[unit] : undefined
  return own ? { prefix: currency.symbol, suffix: own.suffix, spoken: own.spoken } : UNIT_TEXT[unit]
}

/** Any number as text, counting up on change */
export function CountText({ value, format }: { value: number; format: (n: number) => string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [first] = useState(() => format(value))
  const write = useCallback(
    (n: number) => {
      if (ref.current) ref.current.textContent = format(n)
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )
  useCountUp(value, write)
  return <span ref={ref}>{first}</span>
}

/* ------------------------------------------------------------------------
   One input
   ------------------------------------------------------------------------ */

/**
 * A labelled number field with its unit: a micro label over a 32px box (44px on
 * touch), on the row's track grid (`span` tracks from 1024px). While the visitor
 * types, the field keeps their text and every valid number goes straight to the
 * formula; on leaving it shows the value in Indian grouping. A money field shows
 * the chosen currency's unit (`$ 3.26 M` for ₹30 crore): `value` and what
 * `onCommit` receives stay in the input's ₹ unit. An edited field has
 * a signal-blue outline, and a 5px blue square and the reset control at the
 * box's left end, so the right-aligned number never moves. In an unchecked row
 * the label and number turn muted and the outline fades to the faint hairline.
 */
export function InputField({
  id,
  def,
  value,
  currency,
  edited,
  dim,
  span,
  editedText,
  resetLabel,
  onCommit,
  onReset,
}: {
  id: string
  def: InputDef
  /** In the input's own unit (₹ crore, ₹ lakh, rupees, percent...) */
  value: number
  currency: CurrencyDef
  edited: boolean
  dim: boolean
  span: number
  editedText: string
  resetLabel: string
  onCommit: (n: number) => void
  onReset: () => void
}) {
  const [text, setText] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const unit = unitText(def.unit, currency)
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') e.currentTarget.blur()
  }
  return (
    <div className={styles.field} style={{ '--span': span } as CSSProperties}>
      <label
        htmlFor={id}
        className={`${styles.fieldLabel} t-micro transition-colors duration-[var(--t-fast)] ${dim ? 'text-ink-muted' : 'text-ink'}`}
      >
        {def.label}
        {def.hint ? <span className={`${styles.fieldHint} text-ink-muted`}> {def.hint}</span> : null}
        {unit.spoken ? <span className="sr-only">, {unit.spoken}</span> : null}
        {edited ? <span className="sr-only">, {editedText}</span> : null}
      </label>
      <div
        className={`${styles.fieldBox} flex items-center gap-1 border bg-white pr-2 font-mono text-[0.8125rem] transition-colors duration-[var(--t-fast)] focus-within:border-blue-signal focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-blue-signal ${
          edited ? 'border-blue-signal pl-1.5' : `pl-2 hover:border-ink ${dim ? 'border-line' : 'border-line-strong'}`
        }`}
      >
        {edited ? (
          <>
            <span aria-hidden className="size-[5px] flex-none bg-blue-signal" />
            <button
              type="button"
              aria-label={resetLabel}
              title={resetLabel}
              onClick={() => {
                onReset()
                setText(null)
                inputRef.current?.focus()
              }}
              className={`${styles.fieldReset} text-blue-signal transition-colors duration-[var(--t-fast)] hover:text-blue-night focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-signal`}
            >
              <ResetIcon />
            </button>
          </>
        ) : null}
        {unit.prefix ? (
          <span aria-hidden className="flex-none text-ink-muted">
            {unit.prefix}
          </span>
        ) : null}
        <input
          ref={inputRef}
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          spellCheck={false}
          value={text ?? formatFieldIn(fieldToShown(value, def.unit, currency), def.unit, currency)}
          onChange={(e) => {
            setText(e.target.value)
            const n = parseNumber(e.target.value)
            if (n !== null) onCommit(fieldFromShown(n, def.unit, currency))
          }}
          onBlur={() => setText(null)}
          onKeyDown={onKeyDown}
          className={`h-full w-full min-w-0 bg-transparent text-right tabular-nums outline-none ${dim ? 'text-ink-muted' : 'text-ink'}`}
        />
        {unit.suffix ? (
          <span aria-hidden className="flex-none text-[0.6875rem] text-ink-muted">
            {unit.suffix}
          </span>
        ) : null}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------------
   Icons, drawn on a 12px grid with 1px strokes
   ------------------------------------------------------------------------ */

/** Anticlockwise open circle arrow: back to the default */
export function ResetIcon({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden width="12" height="12" viewBox="0 0 12 12" fill="none" className={className}>
      <path d="M4 2.54A4 4 0 1 0 8.83 3.17" stroke="currentColor" strokeWidth="1" />
      <path d="M8.83 5.67V3.17H11.33" stroke="currentColor" strokeWidth="1" />
    </svg>
  )
}
