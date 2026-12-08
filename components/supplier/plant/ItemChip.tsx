'use client'

import { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, type Dispatch, type ReactNode, type SetStateAction } from 'react'

/** Which item's tooltip is open, as `layer:item`; one at a time across the drawing */
export type OpenTip = string | null
export const TipContext = createContext<{ open: OpenTip; setOpen: Dispatch<SetStateAction<OpenTip>> } | null>(null)

/** Space kept between a tooltip and the viewport's edges, and under the nav */
const EDGE = 16
const NAV = 72

type Props = {
  /** `layer:item`, unique in the drawing */
  tipKey: string
  name: string
  tip?: string
  /** Its mono code on the drawing, e.g. E2 (the layer's letter and the item's place) */
  code: string
  /** On one of our (blue) blocks */
  dark: boolean
  /** Set beside the item (the line cameras: their leader, or the renders themselves on phones) */
  after?: ReactNode
  /** On the list item (the line cameras' item grows to carry its leader to the block's edge) */
  className?: string
}

// Dense (founder): 36px on the drawing, and 44px touch targets on phones for
// the items that are buttons (those with a tooltip); the rest stay 36px there
const CHIP = 't-small inline-flex min-h-9 items-center gap-1.5 border px-2'
const TOUCH = 'min-h-11 md:min-h-9'
const LIGHT = 'border-blue-deep/60 bg-white text-ink'
/** Solid blocks on the deep blue: --blue-signal, white text 6.2:1 */
const DARK = 'border-blue-signal bg-blue-signal text-on-dark'
const CODE = 't-micro tabular-nums opacity-70'

/**
 * One item on a layer. With a `tip`, a button that shows its one line in a
 * tooltip: on hover with a mouse, on keyboard focus, and on tap (a second tap,
 * a tap elsewhere or Escape closes it). Only one is open at a time. The panel
 * is kept clear of the viewport's edges and flips below the item when there is
 * no room above it.
 */
export function ItemChip({ tipKey, name, code, tip, dark, after, className = '' }: Props) {
  const ctx = useContext(TipContext)
  const tipId = `${useId()}-tip`
  const wrap = useRef<HTMLLIElement>(null)
  const panel = useRef<HTMLSpanElement>(null)
  const pointer = useRef<string | null>(null)
  const isOpen = ctx?.open === tipKey

  const open = () => ctx?.setOpen(tipKey)
  const close = () => ctx?.setOpen((cur) => (cur === tipKey ? null : cur))

  // Place the panel: shift it sideways to stay inside the viewport, and below
  // the item if it would run under the nav. Written to the DOM, no render.
  useLayoutEffect(() => {
    const el = panel.current
    const anchor = wrap.current
    if (!isOpen || !el || !anchor) return
    const a = anchor.getBoundingClientRect()
    const w = el.offsetWidth
    const h = el.offsetHeight
    const vw = document.documentElement.clientWidth
    let dx = 0
    if (a.left + w > vw - EDGE) dx = vw - EDGE - (a.left + w)
    if (a.left + dx < EDGE) dx = EDGE - a.left
    el.style.setProperty('--dx', `${Math.round(dx)}px`)
    el.toggleAttribute('data-below', a.top - h < NAV)
  }, [isOpen])

  // While open: Escape, or a press anywhere else, closes it
  useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') ctx?.setOpen((cur) => (cur === tipKey ? null : cur))
    }
    const onDown = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) ctx?.setOpen((cur) => (cur === tipKey ? null : cur))
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown)
    }
  }, [isOpen, ctx, tipKey])

  if (!tip) {
    return (
      <li className={`flex items-center ${className}`}>
        <span className={`${CHIP} ${dark ? DARK : LIGHT}`}>
          <span aria-hidden className={CODE}>
            {code}
          </span>
          {name}
        </span>
        {after}
      </li>
    )
  }

  return (
    <li
      ref={wrap}
      className={`relative flex items-center ${className}`}
      onPointerEnter={(e) => e.pointerType === 'mouse' && open()}
      onPointerLeave={(e) => e.pointerType === 'mouse' && close()}
    >
      <button
        type="button"
        aria-describedby={tipId}
        data-open={isOpen ? '' : undefined}
        className={`${CHIP} ${TOUCH} ${dark ? DARK : LIGHT} transition-colors duration-[var(--t-fast)] ${
          dark ? 'hover:border-white data-[open]:border-white data-[open]:bg-white data-[open]:text-blue-deep' : 'data-[open]:bg-ink data-[open]:text-white'
        }`}
        onPointerDown={(e) => {
          pointer.current = e.pointerType
        }}
        // Keyboard focus opens it; a press is handled by the click
        onFocus={() => pointer.current === null && open()}
        onBlur={(e) => {
          pointer.current = null
          if (!wrap.current?.contains(e.relatedTarget as Node | null)) close()
        }}
        onClick={(e) => {
          const kind = e.detail === 0 ? 'keyboard' : (pointer.current ?? 'mouse')
          pointer.current = null
          if (kind === 'mouse') open()
          else ctx?.setOpen((cur) => (cur === tipKey ? null : tipKey))
        }}
      >
        <span aria-hidden className={CODE}>
          {code}
        </span>
        <span>{name}</span>
        {/* a plus mark, the sheet's own sign: there is more; a minus while open */}
        <svg aria-hidden width="9" height="9" viewBox="0 0 9 9" className="shrink-0">
          <path d={isOpen ? 'M0 4.5h9' : 'M4.5 0v9M0 4.5h9'} stroke="currentColor" strokeWidth="1" shapeRendering="crispEdges" />
        </svg>
      </button>
      {after}
      {/* The bridge (pb-2 / pt-2) keeps the pointer inside while it moves onto the panel */}
      <span
        ref={panel}
        id={tipId}
        role="tooltip"
        hidden={!isOpen}
        data-tone="light"
        className="absolute bottom-full left-0 z-30 w-max max-w-[min(20rem,calc(100vw-2rem))] pb-2 data-[below]:top-full data-[below]:bottom-auto data-[below]:pt-2 data-[below]:pb-0"
        style={{ translate: 'var(--dx, 0px) 0' }}
      >
        <span className="t-small block border border-line-strong bg-white px-3 py-2 text-ink">{tip}</span>
      </span>
    </li>
  )
}
