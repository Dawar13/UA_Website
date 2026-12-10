// ---------------------------------------------------------------------------
// Glowing cells (founder, fourth round): on every blue surface, a grid of
// small squares, invisible at rest. The cell under a fine pointer lights in
// signal blue and the four beside it more faintly, a small cross like the
// crosshair of the hero and footer; each lit cell holds, then fades, so a
// moving pointer leaves a short trail of boxes. Fills and opacity only: no
// blur, no shadow. First built for the integration engine block; this is the
// shared engine behind every surface (SvgGlowCells inside drawings, GlowLayer
// over HTML surfaces).
// ---------------------------------------------------------------------------

/** Cell side and the gap between cells, px */
export const CELL = 14
export const GAP = 2
export const PITCH = CELL + GAP

/** Peak strength of the signal-blue fill: the cell under the pointer, and the four beside it */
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

/** A surface's box in the layer's own units, with an optional top-right chamfer */
export type GlowBox = { x: number; y: number; w: number; h: number; chamfer?: number }

/**
 * The cells' fill utility: --blue-signal everywhere, except the Supplier view's
 * plant diagram sky, timeline card and integration engine block, and the OEM
 * Engine stage's halftone sky, whose cells are --hover-orange (founder).
 */
export type GlowFill = 'fill-blue-signal' | 'fill-hover-orange'

type Grid = { cols: number; rows: number; x0: number; y0: number }

/** Whole cells only, centred in the box, at least one gap clear of every edge */
export function gridFor({ x, y, w, h }: GlowBox): Grid {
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
 * The box's outline with its chamfer moved one gap further in, so the cells
 * the cut crosses keep the same clearance from the diagonal as from the sides
 * (and take a small chamfer of their own).
 */
export function clipFor({ x, y, w, h, chamfer: c = 0 }: GlowBox) {
  const d = c ? GAP * Math.SQRT2 : 0
  return `M${x} ${y}H${x + w - c - d}L${x + w} ${y + c + d}V${y + h}H${x}Z`
}

/**
 * True when the pointer is over `host` itself as a surface: the nearest
 * element marked with a tone or a surface is the host. So the Engine section
 * does not light under its white drawing sheets (marked light), and a surface
 * inside another one (the blueprint inside the Engine section) lights alone.
 */
export function onSurface(target: EventTarget | null, host: Element) {
  const el = target instanceof Element ? target.closest('[data-surface], [data-tone]') : null
  return el === host
}

export type GlowTarget = {
  /** Receives pointermove and pointerleave: events bubble to it from everything above the cells */
  host: Element
  /** The SVG group the cells are drawn into */
  layer: SVGGElement
  /** The box, read once a frame (an HTML surface can resize) */
  box: () => GlowBox
  /** Client coordinates to the layer's own, built once a frame so both ends of a segment share it */
  toLocal: () => ((cx: number, cy: number) => [number, number]) | null
  /** Light only for events that pass (default: all) */
  accept?: (e: PointerEvent) => boolean
}

/**
 * Wires the effect to one surface and returns its teardown. The pointer is
 * handled at most once a frame: the path since the last frame is sampled every
 * half cell, each sample lights its cell and the four beside it, and every cell
 * keeps the brighter of what it shows and what it is given. Cells are SVG
 * rects from a small pool, made as they light and reused when they fade. No
 * React state changes per move.
 *
 * Each cell's fade is a Web Animation of its fill-opacity, which on an
 * unstroked rect looks exactly like opacity but stays a paint-only change.
 * Animating `opacity` gives every lit cell its own effect node and compositing
 * candidate; in traces of a fast sweep that made layerisation and commits
 * several times heavier (spikes past 50ms), where fill-opacity kept every
 * stage's 99th percentile to a few milliseconds (CLAUDE.md 6.8).
 */
export function attachGlow({ host, layer, box, toLocal, accept }: GlowTarget): () => void {
  type Lit = { el: SVGRectElement; anim: Animation; peak: number; t0: number }
  // Keyed by column and row, so a resize that changes the column count cannot alias cells
  const key = (c: number, r: number) => r * 4096 + c
  const lit = new Map<number, Lit>()
  const pool: SVGRectElement[] = []
  // This frame's candidates: cell key to [x, y, peak, age]
  const want = new Map<number, [number, number, number, number]>()

  const take = () => {
    const el = pool.pop()
    if (el) return el
    const r = document.createElementNS(SVG_NS, 'rect')
    r.setAttribute('width', String(CELL))
    r.setAttribute('height', String(CELL))
    r.style.fillOpacity = '0'
    layer.appendChild(r)
    return r
  }

  const light = (k: number, cx: number, cy: number, peak: number, age: number, now: number) => {
    const was = lit.get(k)
    if (was) {
      // keep whichever is brighter now
      if (was.peak * left(now - was.t0) >= peak * left(age)) return
      was.anim.cancel()
    }
    const el = was?.el ?? take()
    if (!was) {
      el.setAttribute('x', String(cx))
      el.setAttribute('y', String(cy))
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
      if (lit.get(k)?.anim !== anim) return
      lit.delete(k)
      pool.push(el)
    }
    lit.set(k, { el, anim, peak, t0: now - age })
  }

  const run = (from: Pt | null, to: Pt) => {
    const map = toLocal()
    if (!map) return
    const b = box()
    const { cols, rows, x0, y0 } = gridFor(b)
    if (!cols || !rows) return
    // The cut corner: points with X - Y beyond this are outside the box
    const cut = b.chamfer ? b.x + b.w - b.chamfer - b.y : Infinity

    const offer = (c: number, r: number, peak: number, age: number) => {
      if (c < 0 || r < 0 || c >= cols || r >= rows) return
      const k = key(c, r)
      const had = want.get(k)
      if (!had || had[2] * left(had[3]) < peak * left(age)) want.set(k, [x0 + c * PITCH, y0 + r * PITCH, peak, age])
    }
    const sample = (px: number, py: number, age: number) => {
      if (px < b.x || px >= b.x + b.w || py < b.y || py >= b.y + b.h || px - py > cut) return
      const c = Math.min(cols - 1, Math.max(0, Math.floor((px - x0) / PITCH)))
      const r = Math.min(rows - 1, Math.max(0, Math.floor((py - y0) / PITCH)))
      offer(c, r, PEAK, age)
      offer(c - 1, r, PEAK_SIDE, age)
      offer(c + 1, r, PEAK_SIDE, age)
      offer(c, r - 1, PEAK_SIDE, age)
      offer(c, r + 1, PEAK_SIDE, age)
    }

    want.clear()
    const [tx, ty] = map(to.x, to.y)
    if (from) {
      const [fx, fy] = map(from.x, from.y)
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
    want.forEach(([cx, cy, peak, age], k) => light(k, cx, cy, peak, age, now))
  }

  // Client coordinates and event time; prev is the point handled last frame
  type Pt = { x: number; y: number; t: number }
  let prev: Pt | null = null
  let next: Pt | null = null
  let frame = 0

  const tick = () => {
    frame = 0
    const to = next
    if (!to) return
    const from = prev
    prev = to
    next = null
    run(from, to)
  }

  const reset = () => {
    cancelAnimationFrame(frame)
    frame = 0
    prev = null
    next = null
  }

  const onMove = (e: Event) => {
    const p = e as PointerEvent
    if (p.pointerType === 'touch') return
    // Off the surface (onto a white sheet, say): stop, so no segment is drawn across it later
    if (accept && !accept(p)) return reset()
    next = { x: p.clientX, y: p.clientY, t: p.timeStamp }
    if (!frame) frame = requestAnimationFrame(tick)
  }

  host.addEventListener('pointermove', onMove, { passive: true })
  // Lit cells simply finish fading
  host.addEventListener('pointerleave', reset)
  return () => {
    reset()
    host.removeEventListener('pointermove', onMove)
    host.removeEventListener('pointerleave', reset)
    lit.forEach((l) => l.anim.cancel())
    layer.replaceChildren()
  }
}
