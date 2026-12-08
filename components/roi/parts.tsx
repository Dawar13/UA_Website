'use client'

import { useCallback, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { UNIT_TEXT } from '@/content/roiConfig'
import { formatField, inrParts, parseNumber, type InputDef } from '@/lib/roi'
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
  useLayoutEffect(() => {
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
    // `write` only touches refs and pure formatters
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, reduced])
}

/**
 * A rupee amount, `₹8.5 lakh` or `₹2.7 crore`, counting up on change. The text
 * React renders is frozen at the first value (the server's), so React never
 * writes over the count; the hook owns the text after that.
 */
export function CountInr({ value, unitClassName = '' }: { value: number; unitClassName?: string }) {
  const amountRef = useRef<HTMLSpanElement>(null)
  const unitRef = useRef<HTMLSpanElement>(null)
  const [first] = useState(() => inrParts(value))
  const write = useCallback((n: number) => {
    const p = inrParts(n)
    if (amountRef.current) amountRef.current.textContent = `${p.sign}₹${p.amount}`
    if (unitRef.current) unitRef.current.textContent = p.unit
  }, [])
  useCountUp(value, write)
  return (
    <>
      <span ref={amountRef}>{`${first.sign}₹${first.amount}`}</span>{' '}
      <span ref={unitRef} className={unitClassName}>
        {first.unit}
      </span>
    </>
  )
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
 * A labelled number field with its unit. While the visitor types, the field
 * keeps their text and every valid number goes straight to the formula; on
 * leaving it shows the value in Indian grouping. An edited field carries a
 * small signal-blue mark and the reset control beside it.
 */
export function InputField({
  id,
  def,
  value,
  edited,
  dim,
  editedText,
  resetLabel,
  onCommit,
  onReset,
}: {
  id: string
  def: InputDef
  value: number
  edited: boolean
  dim: boolean
  editedText: string
  resetLabel: string
  onCommit: (n: number) => void
  onReset: () => void
}) {
  const [text, setText] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const unit = UNIT_TEXT[def.unit]
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') e.currentTarget.blur()
  }
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={`relative t-small ${dim ? 'text-ink-muted' : 'text-ink'} ${styles.fieldLabel}`}>
        {edited ? (
          <span aria-hidden className="absolute -left-3 top-[0.8rem] size-[5px] -translate-y-1/2 bg-blue-signal md:top-[1.05rem]" />
        ) : null}
        {def.label}
        {unit.spoken ? <span className="sr-only">, {unit.spoken}</span> : null}
        {edited ? <span className="sr-only">, {editedText}</span> : null}
        {def.hint ? <span className="t-micro mt-0.5 block text-ink-muted">{def.hint}</span> : null}
      </label>
      <div
        className={`${styles.fieldBox} flex h-8 items-center gap-1.5 border bg-white px-2 font-mono text-[0.8125rem] transition-colors duration-[var(--t-fast)] focus-within:border-blue-signal focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-blue-signal ${
          edited ? 'border-blue-signal' : 'border-line-strong hover:border-ink'
        }`}
      >
        {unit.prefix ? (
          <span aria-hidden className="text-ink-muted">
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
          value={text ?? formatField(value)}
          onChange={(e) => {
            setText(e.target.value)
            const n = parseNumber(e.target.value)
            if (n !== null) onCommit(n)
          }}
          onBlur={() => setText(null)}
          onKeyDown={onKeyDown}
          className={`h-full w-full min-w-0 bg-transparent text-right tabular-nums outline-none ${dim ? 'text-ink-muted' : 'text-ink'}`}
        />
        {unit.suffix ? (
          <span aria-hidden className="text-[0.75rem] text-ink-muted">
            {unit.suffix}
          </span>
        ) : null}
      </div>
      <div className={styles.fieldReset}>
        {edited ? (
          <button
            type="button"
            aria-label={resetLabel}
            title={resetLabel}
            onClick={() => {
              onReset()
              setText(null)
              inputRef.current?.focus()
            }}
            className="grid size-8 place-items-center text-ink-muted transition-colors duration-[var(--t-fast)] hover:text-blue-signal"
          >
            <ResetIcon />
          </button>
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

/** Plus that closes to a minus: its upright scales away (transform only) */
export function PlusMinus({ open }: { open: boolean }) {
  return (
    <svg aria-hidden width="10" height="10" viewBox="0 0 10 10" fill="none" className="flex-none">
      <path d="M0 5h10" stroke="currentColor" strokeWidth="1" />
      <path
        d="M5 0v10"
        stroke="currentColor"
        strokeWidth="1"
        className="transition-transform duration-[var(--t-fast)] ease-out [transform-box:fill-box] [transform-origin:center]"
        style={{ transform: open ? 'scaleY(0)' : 'scaleY(1)' }}
      />
    </svg>
  )
}
