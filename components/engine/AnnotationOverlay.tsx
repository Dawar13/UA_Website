'use client'

import { cubicBezier } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import type { HighlightColour, Region } from '@/content/site'
import { useReducedMotion } from '@/lib/useReducedMotion'

// Panel 03 annotation (CLAUDE.md 6.5). A cursor travels to each region in
// turn; on arrival the region's outline draws, then fills at 18%. No text is
// ever drawn on the image. Driven by one requestAnimationFrame timeline that
// writes transform, opacity and stroke-dashoffset straight to the DOM, so
// nothing re-renders while it runs.

const START_DELAY = 320 // let the drawing finish dissolving in first
const CURSOR_IN = 180
/** Travel time grows with distance, like a hand: about 500ms on average */
const TRAVEL_BASE = 370
const TRAVEL_PER_WIDTH = 300
/** Outline starts as the cursor settles onto the corner */
const OUTLINE_LEAD = 70
const OUTLINE = 300
const FILL = 200
const PAUSE = 250
const CURSOR_OUT = 320
const FILL_OPACITY = 0.18
/** Where the cursor appears, on the drawing (0 to 1) */
const CURSOR_START: [number, number] = [0.5, 0.74]

const easeInOut = cubicBezier(0.65, 0, 0.35, 1)
const easeOut = cubicBezier(0.16, 1, 0.3, 1)

type Item = { region: Region; colour: HighlightColour }
type Props = {
  items: readonly Item[]
  /** Width over height of the drawing this overlay sits on */
  aspect: number
  /** Rising edge starts a fresh run; falling edge stops it where it is */
  play: boolean
}

type Track = { start: number; dur: number; run: (p: number) => void; done?: boolean }

const colourVar = (c: HighlightColour) => `var(--hl-${c})`

export function AnnotationOverlay({ items, aspect, play }: Props) {
  const reduced = useReducedMotion()
  const root = useRef<HTMLDivElement>(null)
  const cursor = useRef<HTMLDivElement>(null)
  const outlines = useRef<(SVGPathElement | null)[]>([])
  const fills = useRef<(SVGRectElement | null)[]>([])
  const sizeRef = useRef({ w: 0, h: 0 })
  const [size, setSize] = useState<{ w: number; h: number } | null>(null)

  useEffect(() => {
    const el = root.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => {
      const { width: w, height: h } = entry.contentRect
      sizeRef.current = { w, h }
      setSize((s) => (s && s.w === w && s.h === h ? s : { w, h }))
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const ready = size !== null && size.w > 0
  const animated = !reduced

  useEffect(() => {
    if (!play || !animated || !ready) return
    const cur = cursor.current
    if (!cur) return

    const place = (x: number, y: number, extra = 0) => {
      const { w, h } = sizeRef.current
      cur.style.transform = `translate3d(${x * w + extra}px, ${y * h + extra}px, 0)`
    }

    // Fresh run: clear any highlights left from the last visit.
    outlines.current.forEach((p) => p && (p.style.strokeDashoffset = '1'))
    fills.current.forEach((r) => r && (r.style.opacity = '0'))
    cur.style.opacity = '0'
    place(CURSOR_START[0], CURSOR_START[1])

    const tracks: Track[] = []
    let t = START_DELAY
    tracks.push({ start: t, dur: CURSOR_IN, run: (p) => (cur.style.opacity = String(easeOut(p))) })

    let from = CURSOR_START
    items.forEach(({ region: [x, y, w, h] }, i) => {
      // Land on the bottom-right corner, where the outline starts.
      const to: [number, number] = [x + w, y + h]
      // Work in drawing-width units so curvature and timing match what is seen.
      const dx = to[0] - from[0]
      const dy = (to[1] - from[1]) / aspect
      const dist = Math.hypot(dx, dy)
      const travel = TRAVEL_BASE + TRAVEL_PER_WIDTH * dist
      // A slight arc, always to the same side, varying a little hop to hop.
      const bend = 0.1 + 0.035 * (i % 3)
      const ctrl: [number, number] = [
        (from[0] + to[0]) / 2 + dy * bend,
        (from[1] + to[1]) / 2 - dx * bend * aspect,
      ]
      const a = from
      tracks.push({
        start: t,
        dur: travel,
        run: (p) => {
          const e = easeInOut(p)
          const u = 1 - e
          place(u * u * a[0] + 2 * u * e * ctrl[0] + e * e * to[0], u * u * a[1] + 2 * u * e * ctrl[1] + e * e * to[1])
        },
      })
      const outlineStart = t + travel - OUTLINE_LEAD
      tracks.push({
        start: outlineStart,
        dur: OUTLINE,
        run: (p) => {
          const o = outlines.current[i]
          if (o) o.style.strokeDashoffset = String(1 - easeInOut(p))
        },
      })
      const filled = outlineStart + OUTLINE
      tracks.push({
        start: filled,
        dur: FILL,
        run: (p) => {
          const f = fills.current[i]
          if (f) f.style.opacity = String(FILL_OPACITY * easeOut(p))
        },
      })
      t = filled + PAUSE
      from = to
    })

    // The hand leaves: a short drift away while the cursor fades.
    const last = from
    tracks.push({
      start: t,
      dur: CURSOR_OUT,
      run: (p) => {
        const e = easeOut(p)
        place(last[0], last[1], 18 * e)
        cur.style.opacity = String(1 - e)
      },
    })

    let raf = 0
    let t0 = -1
    const tick = (now: number) => {
      if (t0 < 0) t0 = now
      const elapsed = now - t0
      let pending = false
      for (const tr of tracks) {
        if (tr.done) continue
        if (elapsed < tr.start) {
          pending = true
          continue
        }
        const p = Math.min(1, (elapsed - tr.start) / tr.dur)
        tr.run(p)
        if (p >= 1) tr.done = true
        else pending = true
      }
      if (pending) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [play, animated, ready, items, aspect])

  // Pixel geometry for the animated layer, snapped so 1px strokes stay crisp.
  const px = (n: number) => Math.round(n) + 0.5

  return (
    <div ref={root} aria-hidden className="pointer-events-none absolute inset-0">
      <svg className="absolute inset-0 h-full w-full overflow-visible" fill="none">
        {/* Final state, shown without JavaScript and with reduced motion */}
        <g data-reveal style={{ opacity: animated ? 0 : 1 }}>
          {items.map(({ region: [x, y, w, h], colour }, i) => (
            <rect
              key={i}
              x={`${x * 100}%`}
              y={`${y * 100}%`}
              width={`${w * 100}%`}
              height={`${h * 100}%`}
              style={{ fill: colourVar(colour), fillOpacity: FILL_OPACITY, stroke: colourVar(colour) }}
              strokeWidth={1}
            />
          ))}
        </g>

        {animated && ready && size
          ? items.map(({ region: [x, y, w, h], colour }, i) => {
              const l = px(x * size.w)
              const tp = px(y * size.h)
              const r = px((x + w) * size.w)
              const b = px((y + h) * size.h)
              return (
                <g key={i}>
                  <rect
                    ref={(el) => {
                      fills.current[i] = el
                    }}
                    x={l}
                    y={tp}
                    width={r - l}
                    height={b - tp}
                    style={{ fill: colourVar(colour), opacity: 0 }}
                  />
                  {/* Drawn from the bottom-right corner, where the cursor lands */}
                  <path
                    ref={(el) => {
                      outlines.current[i] = el
                    }}
                    d={`M${r} ${b}H${l}V${tp}H${r}Z`}
                    pathLength={1}
                    strokeDasharray="1 1"
                    style={{ stroke: colourVar(colour), strokeDashoffset: 1 }}
                    strokeWidth={1}
                    strokeLinejoin="miter"
                  />
                </g>
              )
            })
          : null}
      </svg>

      {animated ? (
        <div ref={cursor} className="absolute left-0 top-0 will-change-transform" style={{ opacity: 0 }}>
          <CursorArrow />
        </div>
      ) : null}
    </div>
  )
}

/** Pointer arrow, tip at the element's origin: white with a 1px night-blue outline */
function CursorArrow() {
  return (
    <svg width="13" height="19" viewBox="0 0 13 19" className="-translate-x-[1.5px] -translate-y-[1.5px]">
      <path
        d="M1.5 1.5V15.3L4.9 12.1L7.3 17.6L9.6 16.6L7.2 11.2H11.8Z"
        style={{ fill: 'var(--white)', stroke: 'var(--blue-night)' }}
        strokeWidth="1"
        strokeLinejoin="miter"
      />
    </svg>
  )
}
