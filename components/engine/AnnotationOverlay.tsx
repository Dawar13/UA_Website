'use client'

import { cubicBezier } from 'motion/react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { HighlightColour, Region } from '@/content/site'
import { useReducedMotion } from '@/lib/useReducedMotion'

// Panel 03 annotation (CLAUDE.md 6.5): a highlighter pen goes over the six
// features in turn. Each band is translucent ink in the region's colour, a
// little taller than the feature, with chisel-cut, slightly ragged ends drawn
// as geometry, multiplied onto the sheet so the linework shows through. It is
// wiped on from where the pen lands (the left, or the bottom for upright
// text) by a scale from that end. No text is ever drawn on the image. One
// requestAnimationFrame timeline writes the transforms straight to the DOM, so
// nothing re-renders while it runs; the whole pass takes about 0.9s.

/** Let the drawing start dissolving in first */
const START_DELAY = 140
/** Start to start, between bands */
const GAP = 105
/** A short band takes WIPE_MIN, a long one up to WIPE_MAX: the pen moves at a steady hand's pace */
const WIPE_MIN = 160
const WIPE_MAX = 220
const WIPE_LONG = 180 // px of band that takes WIPE_MAX
/** Ink strength, varied a little band to band */
const STRENGTH = 0.36
/** Nominal width for the server render, before the overlay is measured */
const NOMINAL_W = 1000

/** Lands quickly, eases off as the pen lifts */
const stroke = cubicBezier(0.33, 0, 0.2, 1)

type Item = { region: Region; colour: HighlightColour }
type Props = {
  items: readonly Item[]
  /** Width over height of the drawing this overlay sits on */
  aspect: number
  /** Rising edge starts a fresh pass; a pass under way finishes after the falling edge */
  play: boolean
}

type Band = { d: string; origin: string; axis: 'X' | 'Y'; length: number; opacity: number }

const colourVar = (c: HighlightColour) => `var(--hl-${c})`
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
const f2 = (n: number) => Math.round(n * 100) / 100
/** Repeatable jitter in [0, 1) for band `i`, channel `k`: integer hashing, so server and browser agree to the bit */
const rand = (i: number, k: number) => {
  let h = Math.imul(i + 1, 374761393) ^ Math.imul(k + 1, 668265263)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  h ^= h >>> 16
  return (h >>> 0) / 4294967296
}

/**
 * The band over one region, in px of a W by H overlay. Laid out along the
 * stroke (s, from where the pen lands) and across it (c): a parallelogram
 * with a chisel slant at both ends, a slight bulge where the pen lands, a
 * ragged tail where it lifts, and faintly bowed long edges.
 */
function band([x, y, w, h]: Region, i: number, W: number, H: number): Band {
  const l = x * W
  const t = y * H
  const r = (x + w) * W
  const b = (y + h) * H
  const upright = b - t > r - l
  const along = upright ? b - t : r - l
  const across = upright ? r - l : b - t
  const padC = clamp(across * 0.22, 2, 3.5)
  const padS = 2
  const c0 = (upright ? l : t) - padC
  const c1 = (upright ? r : b) + padC
  const cross = c1 - c0
  // s runs from the landing end: rightwards, or upwards for upright text
  const s0 = upright ? -(b + padS) : l - padS
  const s1 = s0 + along + 2 * padS
  const slant = clamp(cross * 0.28, 1.5, 4)
  const bulge = 0.4 + rand(i, 1) * 0.8
  const tail = 0.6 + rand(i, 2) * 1.2
  const bowTop = (rand(i, 3) - 0.4) * 0.9
  const bowBot = (rand(i, 4) - 0.6) * 0.9
  const pts: [number, number][] = [
    [s0 + slant, c0],
    [s0 + (s1 - s0) * 0.48, c0 + bowTop],
    [s1, c0 + 0.3],
    [s1 + tail, c0 + cross * 0.42],
    [s1 - slant * 0.35, c0 + cross * 0.7],
    [s1 - slant, c1],
    [s0 + (s1 - s0) * 0.55, c1 + bowBot],
    [s0, c1],
    [s0 - bulge, c0 + cross * 0.5],
  ]
  const map = ([s, c]: [number, number]) => (upright ? `${f2(c)} ${f2(-s)}` : `${f2(s)} ${f2(c)}`)
  const mid = (c0 + c1) / 2
  return {
    d: `M${pts.map(map).join('L')}Z`,
    origin: upright ? `${f2(mid)}px ${f2(-s0)}px` : `${f2(s0)}px ${f2(mid)}px`,
    axis: upright ? 'Y' : 'X',
    length: s1 - s0,
    opacity: Math.round((STRENGTH + (rand(i, 5) - 0.5) * 0.06) * 1000) / 1000,
  }
}

export function AnnotationOverlay({ items, aspect, play }: Props) {
  const reduced = useReducedMotion()
  const root = useRef<HTMLDivElement>(null)
  const bandEls = useRef<(SVGPathElement | null)[]>([])
  const [size, setSize] = useState<{ w: number; h: number } | null>(null)

  useEffect(() => {
    const el = root.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => {
      const { width: w, height: h } = entry.contentRect
      setSize((s) => (s && s.w === w && s.h === h ? s : { w, h }))
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const ready = size !== null && size.w > 0
  // Without JavaScript, and with reduced motion, every band is simply shown.
  const live = ready && !reduced
  const W = ready ? size.w : NOMINAL_W
  const H = ready ? size.h : NOMINAL_W / aspect
  const bands = items.map(({ region }, i) => band(region, i, W, H))
  const bandsRef = useRef(bands)
  bandsRef.current = bands

  // Once measured, the bands wait for the pen: hidden before the first pass
  // (and before paint, so a sheet already in view never flashes them).
  useLayoutEffect(() => {
    bandEls.current.forEach((el, i) => {
      if (el) el.style.transform = live ? `scale${bandsRef.current[i].axis}(0)` : 'none'
    })
  }, [live])

  // One pass per entry. A pass that has started runs to its end even if the
  // panel is left meanwhile, so the outgoing sheet never freezes mid-stroke.
  const raf = useRef(0)
  useEffect(() => () => cancelAnimationFrame(raf.current), [])
  useEffect(() => {
    if (!play || !live) return
    cancelAnimationFrame(raf.current)
    const els = bandEls.current
    const list = bandsRef.current
    // Fresh pass: clear the bands left from the last visit.
    els.forEach((el, i) => el && (el.style.transform = `scale${list[i].axis}(0)`))
    const tracks = list.map((bd, i) => ({
      start: START_DELAY + i * GAP,
      dur: WIPE_MIN + (WIPE_MAX - WIPE_MIN) * Math.min(1, bd.length / WIPE_LONG),
      done: false,
    }))

    let t0 = -1
    const tick = (now: number) => {
      if (t0 < 0) t0 = now
      const elapsed = now - t0
      let pending = false
      tracks.forEach((tr, i) => {
        if (tr.done) return
        if (elapsed < tr.start) {
          pending = true
          return
        }
        const p = Math.min(1, (elapsed - tr.start) / tr.dur)
        const el = els[i]
        if (el) el.style.transform = p >= 1 ? 'none' : `scale${list[i].axis}(${stroke(p)})`
        if (p >= 1) tr.done = true
        else pending = true
      })
      if (pending) raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
  }, [play, live, items, aspect])

  return (
    <div ref={root} aria-hidden className="pointer-events-none absolute inset-0">
      {/* Multiplied onto the sheet, like ink: the linework stays black under the colour */}
      <svg
        viewBox={`0 0 ${f2(W)} ${f2(H)}`}
        className="absolute inset-0 h-full w-full overflow-visible"
        style={{ mixBlendMode: 'multiply' }}
      >
        {items.map(({ colour }, i) => (
          <path
            key={i}
            ref={(el) => {
              bandEls.current[i] = el
            }}
            d={bands[i].d}
            style={{
              fill: colourVar(colour),
              fillOpacity: bands[i].opacity,
              transformBox: 'view-box',
              transformOrigin: bands[i].origin,
            }}
          />
        ))}
      </svg>
    </div>
  )
}
