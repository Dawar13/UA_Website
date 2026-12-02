import type { ImageKey } from '@/content/site'
import { imageSet } from '@/lib/images'
import { FRAME_H, type Rect } from '../geometry'

// Panel 07's composition, in the engine's frame units (the pane is 1 wide and
// 0.75 tall), so it holds at every frame size and nothing is measured except
// the pixel snapping of the hairlines. Read left to right: the stack of
// drawings, the parts database, the shop floor's dashboard; the data flows
// back from right to left.
//
// Every sheet is a frame-sized card with the same transform origin (the
// frame's centre), posed by one transform:
//   translate3d(G) scale3d(s) rotateY(ry) rotateX(rx) translate3d(offset)
// and seen through the scene's perspective, whose origin is also the frame's
// centre. `project` repeats that maths, so the connector leaves just clear of
// the stack's right-hand edges, on the height of the front sheet's middle, and
// the captions clear the stack.

/** Perspective distance, in frame widths (CSS: cqw of the composition) */
export const PERSPECTIVE = 1.0

/** Where the sheets come to rest: centre (frame units), scale, and the two tilts in degrees */
export const POSE = { cx: 0.22, cy: 0.37, scale: 0.39, ry: -38, rx: 6 }

/** Sheets in the stack behind the front one */
export const BEHIND = 4

/**
 * Each sheet behind the front one steps back by this much: up and to the left
 * in the sheet's own plane, and back in depth, which draws it towards the
 * frame's centre, so the edges of the stack show above and to the right of
 * the front sheet. Frame widths, before the pose's scale.
 */
export const STEP = { x: -0.085, y: -0.06, z: -0.11 } as const

/** The icons: centre x and width in frame widths; `anchor` is where the connector meets them, as a share of their height */
export const DATABASE = { image: 'icon-database' as ImageKey, cx: 0.562, w: 0.112, anchor: 0.5 }
export const MONITOR = { image: 'icon-monitor' as ImageKey, cx: 0.83, w: 0.19, anchor: 0.42 }

/** Clear gap between a connector's end marker and what it joins, in frame widths */
export const PORT_GAP = 0.018
/** Captions sit this far under the lowest item, in frame widths */
export const CAPTION_GAP = 0.034

type V3 = [number, number, number]
const rad = (d: number) => (d * Math.PI) / 180

/** A point on a sheet (frame units), offset in its own plane and depth, to where it is seen in the frame */
export function project(point: [number, number], offset: V3 = [0, 0, 0]): [number, number] {
  let x = point[0] - 0.5 + offset[0]
  let y = point[1] - FRAME_H / 2 + offset[1]
  let z = offset[2]
  // rotateX, then rotateY (the rightmost function applies first)
  const a = rad(POSE.rx)
  ;[y, z] = [y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)]
  const b = rad(POSE.ry)
  ;[x, z] = [x * Math.cos(b) + z * Math.sin(b), -x * Math.sin(b) + z * Math.cos(b)]
  x = x * POSE.scale + POSE.cx - 0.5
  y = y * POSE.scale + POSE.cy - FRAME_H / 2
  z = z * POSE.scale
  const f = PERSPECTIVE / (PERSPECTIVE - z)
  return [0.5 + x * f, FRAME_H / 2 + y * f]
}

/** Offset of the k-th sheet behind the front one (k = 0 is the front sheet) */
export function stepOffset(k: number): V3 {
  return [STEP.x * k, STEP.y * k, STEP.z * k]
}

/** Box round everything a sheet covers once posed */
function sheetBounds(k: number): Rect {
  const corners = [
    [0, 0],
    [1, 0],
    [1, FRAME_H],
    [0, FRAME_H],
  ].map((c) => project(c as [number, number], stepOffset(k)))
  const xs = corners.map((c) => c[0])
  const ys = corners.map((c) => c[1])
  const x = Math.min(...xs)
  const y = Math.min(...ys)
  return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y }
}

/** Where the k-th sheet's right edge crosses the height y (frame units) */
function rightEdgeAt(k: number, y: number): number {
  const [x0, y0] = project([1, 0], stepOffset(k))
  const [x1, y1] = project([1, FRAME_H], stepOffset(k))
  const t = Math.min(1, Math.max(0, (y - y0) / (y1 - y0)))
  return x0 + t * (x1 - x0)
}

function union(rects: Rect[]): Rect {
  const x = Math.min(...rects.map((r) => r.x))
  const y = Math.min(...rects.map((r) => r.y))
  const r = Math.max(...rects.map((r) => r.x + r.w))
  const b = Math.max(...rects.map((r) => r.y + r.h))
  return { x, y, w: r - x, h: b - y }
}

function iconRect(icon: typeof DATABASE, row: number): Rect {
  const s = imageSet(icon.image)
  const h = (icon.w * s.height) / s.width
  return { x: icon.cx - icon.w / 2, y: row - icon.anchor * h, w: icon.w, h }
}

/**
 * The composition for a number of sheets behind the front one. The row the
 * connectors run on is the height of the front sheet's near edge, at its middle.
 */
export function archiveLayout(behind: number) {
  const row = project([1, FRAME_H / 2])[1]
  // The connector leaves from the right of whichever sheet reaches furthest along the row
  const reach = Math.max(...Array.from({ length: behind + 1 }, (_, k) => rightEdgeAt(k, row)))
  const stack = union(Array.from({ length: behind + 1 }, (_, k) => sheetBounds(k)))
  const database = iconRect(DATABASE, row)
  const monitor = iconRect(MONITOR, row)
  const captionY = Math.max(stack.y + stack.h, database.y + database.h, monitor.y + monitor.h) + CAPTION_GAP
  return {
    row,
    stack,
    database,
    monitor,
    /** Connectors, left to right, as [from x, to x] on the row: the markers sit on the ends */
    links: [
      [reach + PORT_GAP, database.x - PORT_GAP],
      [database.x + database.w + PORT_GAP, monitor.x - PORT_GAP],
    ] as [number, number][],
    captions: {
      stack: { x: stack.x + stack.w / 2, y: captionY },
      database: { x: DATABASE.cx, y: captionY },
      monitor: { x: MONITOR.cx, y: captionY },
    },
  }
}

const pct = (n: number) => `${+(n * 100).toFixed(4)}%`

/**
 * The CSS transform for a sheet: flat (t = 0, today's crop filling the frame)
 * or posed (t = 1) and stepped back by `offset`. Both ends list the same
 * functions, so the browser interpolates each one and never decomposes a matrix.
 */
export function sheetTransform(posed: boolean, offset: V3 = [0, 0, 0]): string {
  if (!posed) return 'translate3d(0%, 0%, 0px) scale3d(1, 1, 1) rotateY(0deg) rotateX(0deg) translate3d(0%, 0%, 0cqw)'
  const g = `translate3d(${pct(POSE.cx - 0.5)}, ${pct((POSE.cy - FRAME_H / 2) / FRAME_H)}, 0px)`
  const s = `scale3d(${POSE.scale}, ${POSE.scale}, ${POSE.scale})`
  const r = `rotateY(${POSE.ry}deg) rotateX(${POSE.rx}deg)`
  const o = `translate3d(${pct(offset[0])}, ${pct(offset[1] / FRAME_H)}, ${+(offset[2] * 100).toFixed(4)}cqw)`
  return `${g} ${s} ${r} ${o}`
}
