'use client'

import { m } from 'motion/react'
import { memo, useEffect, useId, useRef } from 'react'
import { usePointerFine } from '@/lib/usePointerFine'
import { useReducedMotion } from '@/lib/useReducedMotion'
import { TL, fade } from './parts'

// ---------------------------------------------------------------------------
// Glowing cells on the engine block (founder): a grid of small squares inside
// the block, invisible at rest. The cell under a fine pointer lights in signal
// blue and the four beside it more faintly, a small cross like the crosshair
// of the hero and footer; each lit cell then fades out, so a moving pointer
// leaves a short trail of boxes. Fills and opacity only: no blur, no shadow.
// ---------------------------------------------------------------------------

/** Cell side and the gap between cells, px (the SVG's own units) */
const CELL = 14
const GAP = 2
const PITCH = CELL + GAP

/** Peak opacity of the signal-blue fill: the cell under the pointer, and the four beside it */
const PEAK = 1
const PEAK_SIDE = 0.35

/**
 * Each lit cell holds its peak for HOLD_MS, so the cell under a moving pointer
 * reads solid (and is not restarted every frame), then fades to nothing over
 * FADE_MS, easing out (cubic).
 */
const HOLD_MS = 80
const FADE_MS = 640
const LIFE_MS = HOLD_MS + FADE_MS
const FADE_EASE = 'cubic-bezier(0.33, 1, 0.68, 1)'
/** How much of its peak a cell shows at this age (ms): the same curve, closed form */
const left = (age: number) => {
  if (age <= HOLD_MS) return 1
  if (age >= LIFE_MS) return 0
  return (1 - (age - HOLD_MS) / FADE_MS) ** 3
}

/** A fast sweep is sampled every half cell, so it leaves no gaps */
const STEP = PITCH / 2
/** The time a segment between two frames stands for, at most (ms): later samples are younger */
const MAX_SEGMENT_MS = 34

const SVG_NS = 'http://www.w3.org/2000/svg'

export type EngineCellsProps = { x: number; y: number; w: number; h: number; chamfer: number }

type Grid = { cols: number; rows: number; x0: number; y0: number }

/** Whole cells only, centred in the block, at least one gap clear of every edge */
function gridFor(w: number, h: number, x: number, y: number): Grid {
  const cols = Math.max(0, Math.floor((w - GAP) / PITCH))
  const rows = Math.max(0, Math.floor((h - GAP) / PITCH))
  return {
    cols,
    rows,
    x0: x + Math.floor((w - (cols * PITCH - GAP)) / 2),
    y0: y + Math.floor((h - (rows * PITCH - GAP)) / 2),
  }
}

/**
 * The block's outline with its chamfer moved one gap further in, so the cells
 * the cut crosses keep the same clearance from the diagonal as from the sides
 * (and take a small chamfer of their own).
 */
function clipFor(x: number, y: number, w: number, h: number, c: number) {
  const d = GAP * Math.SQRT2
  return `M${x} ${y}H${x + w - c - d}L${x + w} ${y + c + d}V${y + h}H${x}Z`
}

/**
 * Mounted inside the engine's group, after its fill and before its title and
 * ports, so the cells sit between them. Renders nothing on the server, on
 * touch and with reduced motion; where the effect can run, an empty group is
 * mounted after hydration and filled from a small pool of cells as they light.
 *
 * The pointer is read on the drawing's own <svg> (the title and ports above
 * the cells would otherwise take it) and handled at most once a frame: the
 * path since the last frame is sampled every half cell, each sample lights its
 * cell and the four beside it, and every cell keeps the brighter of what it
 * shows and what it is given. No React state changes per move.
 *
 * Each cell's fade is a Web Animation of its fill-opacity, which on an
 * unstroked rect looks exactly like opacity but stays a paint-only change.
 * Animating `opacity` gives every lit SVG cell its own effect node and
 * compositing candidate; in traces of a fast sweep that made layerisation and
 * commits several times heavier (spikes past 50ms), where fill-opacity kept
 * every stage's 99th percentile to a few milliseconds.
 */
export const EngineCells = memo(function EngineCells({ x, y, w, h, chamfer }: EngineCellsProps) {
  const fine = usePointerFine()
  const reduced = useReducedMotion()
  const enabled = fine && !reduced
  const layer = useRef<SVGGElement>(null)
  const clipId = `engine-cells-${useId().replace(/[^\w-]/g, '')}`

  useEffect(() => {
    const g = layer.current
    const svg = g?.ownerSVGElement
    if (!enabled || !g || !svg) return

    const { cols, rows, x0, y0 } = gridFor(w, h, x, y)
    if (!cols || !rows) return
    // The cut corner: points with X - Y beyond this are outside the block
    const cut = x + w - chamfer - y

    type Lit = { el: SVGRectElement; anim: Animation; peak: number; t0: number }
    const lit = new Map<number, Lit>()
    const pool: SVGRectElement[] = []
    // This frame's candidates: cell index to [peak, age]
    const want = new Map<number, [number, number]>()

    const take = () => {
      const el = pool.pop()
      if (el) return el
      const r = document.createElementNS(SVG_NS, 'rect')
      r.setAttribute('width', String(CELL))
      r.setAttribute('height', String(CELL))
      r.style.fillOpacity = '0'
      g.appendChild(r)
      return r
    }

    const light = (i: number, peak: number, age: number, now: number) => {
      const was = lit.get(i)
      if (was) {
        // keep whichever is brighter now
        if (was.peak * left(now - was.t0) >= peak * left(age)) return
        was.anim.cancel()
      }
      const el = was?.el ?? take()
      if (!was) {
        el.setAttribute('x', String(x0 + (i % cols) * PITCH))
        el.setAttribute('y', String(y0 + Math.floor(i / cols) * PITCH))
      }
      const anim = el.animate(
        [
          { fillOpacity: peak, offset: 0 },
          { fillOpacity: peak, offset: HOLD_MS / LIFE_MS, easing: FADE_EASE },
          { fillOpacity: 0, offset: 1 },
        ],
        LIFE_MS,
      )
      if (age > 0) anim.currentTime = age
      anim.onfinish = () => {
        if (lit.get(i)?.anim !== anim) return
        lit.delete(i)
        pool.push(el)
      }
      lit.set(i, { el, anim, peak, t0: now - age })
    }

    const offer = (c: number, r: number, peak: number, age: number) => {
      if (c < 0 || r < 0 || c >= cols || r >= rows) return
      const i = r * cols + c
      const had = want.get(i)
      if (!had || had[0] * left(had[1]) < peak * left(age)) want.set(i, [peak, age])
    }

    const sample = (px: number, py: number, age: number) => {
      if (px < x || px >= x + w || py < y || py >= y + h || px - py > cut) return
      const c = Math.min(cols - 1, Math.max(0, Math.floor((px - x0) / PITCH)))
      const r = Math.min(rows - 1, Math.max(0, Math.floor((py - y0) / PITCH)))
      offer(c, r, PEAK, age)
      offer(c - 1, r, PEAK_SIDE, age)
      offer(c + 1, r, PEAK_SIDE, age)
      offer(c, r - 1, PEAK_SIDE, age)
      offer(c, r + 1, PEAK_SIDE, age)
    }

    // Client coordinates and event time; prev is the point handled last frame
    let prev: { x: number; y: number; t: number } | null = null
    let next: { x: number; y: number; t: number } | null = null
    let frame = 0

    const run = () => {
      frame = 0
      const to = next
      if (!to) return
      const from = prev
      prev = to
      next = null
      // Both ends are mapped with this frame's matrix, so a scroll between frames never draws a streak
      const ctm = svg.getScreenCTM()
      if (!ctm) return
      const k = ctm.inverse()
      const tx = k.a * to.x + k.c * to.y + k.e
      const ty = k.b * to.x + k.d * to.y + k.f
      want.clear()
      if (from) {
        const fx = k.a * from.x + k.c * from.y + k.e
        const fy = k.b * from.x + k.d * from.y + k.f
        const n = Math.max(1, Math.ceil(Math.hypot(tx - fx, ty - fy) / STEP))
        const span = Math.min(MAX_SEGMENT_MS, Math.max(0, to.t - from.t))
        for (let s = 1; s <= n; s++) {
          const u = s / n
          sample(fx + (tx - fx) * u, fy + (ty - fy) * u, (1 - u) * span)
        }
      } else {
        sample(tx, ty, 0)
      }
      if (!want.size) return
      const now = performance.now()
      want.forEach(([peak, age], i) => light(i, peak, age, now))
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      next = { x: e.clientX, y: e.clientY, t: e.timeStamp }
      if (!frame) frame = requestAnimationFrame(run)
    }
    // Lit cells simply finish fading
    const onLeave = () => {
      cancelAnimationFrame(frame)
      frame = 0
      prev = null
      next = null
    }

    svg.addEventListener('pointermove', onMove, { passive: true })
    svg.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(frame)
      svg.removeEventListener('pointermove', onMove)
      svg.removeEventListener('pointerleave', onLeave)
      lit.forEach((l) => l.anim.cancel())
      g.replaceChildren()
    }
  }, [enabled, x, y, w, h, chamfer])

  if (!enabled) return null

  return (
    // Lands with the engine's fill, so nothing lights over a block that is not there yet
    <m.g variants={fade} custom={{ d: TL.engine, t: 0.36 }} aria-hidden pointerEvents="none">
      <clipPath id={clipId}>
        <path d={clipFor(x, y, w, h, chamfer)} />
      </clipPath>
      <g ref={layer} clipPath={`url(#${clipId})`} className="fill-blue-signal" />
    </m.g>
  )
})
