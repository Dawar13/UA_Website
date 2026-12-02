import type { CSSProperties } from 'react'
import type { DrawingKey } from '@/content/site'
import { imageSet } from '@/lib/images'

// Geometry of the engine's visual pane. Everything is laid out in "frame
// units": the pane is 1 wide and 0.75 tall (the fixed 4:3 frame), so every
// rectangle converts to percentages and nothing has to be measured. Because
// the layout is known exactly, shared transitions (01 to 02) are a plain FLIP
// between two known rectangles, and the annotation overlay sits exactly on
// the drawing's painted box.

export const FRAME_H = 3 / 4

export type Rect = { x: number; y: number; w: number; h: number }

/** The white sheet's working area: a small, even inset inside the frame */
export const SHEET_INSET = 0.04
export const SHEET: Rect = { x: SHEET_INSET, y: SHEET_INSET, w: 1 - 2 * SHEET_INSET, h: FRAME_H - 2 * SHEET_INSET }

/** Gap between cells of the 2 by 2 grid and the side-by-side pair */
export const CELL_GAP = 0.024

export function aspectOf(key: DrawingKey): number {
  const s = imageSet(key)
  return s.width / s.height
}

/** Largest rectangle of the given aspect that fits inside `box`, centred (object-fit: contain) */
export function contain(box: Rect, aspect: number): Rect {
  if (box.w / box.h > aspect) {
    const w = box.h * aspect
    return { x: box.x + (box.w - w) / 2, y: box.y, w, h: box.h }
  }
  const h = box.w / aspect
  return { x: box.x, y: box.y + (box.h - h) / 2, w: box.w, h }
}

/** 2 by 2 grid cells inside the sheet, in reading order */
export function gridCells(box: Rect = SHEET, gap = CELL_GAP): Rect[] {
  const w = (box.w - gap) / 2
  const h = (box.h - gap) / 2
  return [
    [0, 0],
    [1, 0],
    [0, 1],
    [1, 1],
  ].map(([c, r]) => ({ x: box.x + c * (w + gap), y: box.y + r * (h + gap), w, h }))
}

/** Two cells side by side inside the sheet (panel 04 lays them out with `pairRow`) */
export function pairCells(box: Rect = SHEET, gap = CELL_GAP): [Rect, Rect] {
  const w = (box.w - gap) / 2
  return [
    { x: box.x, y: box.y, w, h: box.h },
    { x: box.x + w + gap, y: box.y, w, h: box.h },
  ]
}

/** A rectangle in frame units as absolute-position percentages of the frame */
export function rectStyle(r: Rect): CSSProperties {
  return rectStyleIn(r, FRAME_H)
}

/** The same for a frame of any height `H` (in width units): the taller phone frames */
export function rectStyleIn(r: Rect, H: number): CSSProperties {
  return {
    position: 'absolute',
    left: `${r.x * 100}%`,
    top: `${(r.y / H) * 100}%`,
    width: `${r.w * 100}%`,
    height: `${(r.h / H) * 100}%`,
  }
}

/* ------------------------------------------------------------------------ */
/* Panel 04: the matched pair                                                 */
/* ------------------------------------------------------------------------ */

/** Depth kept under the side-by-side pair for the comparison node, in frame units */
export const MATCH_ZONE = 0.125
/** Band between the stacked pair (phones) that holds the comparison node, in width units */
export const STACK_ZONE = 0.125

/**
 * Where panel 04's two sheets sit, in width units (the frame is 1 wide and
 * `H` tall), and the band kept for the comparison node: under the pair when
 * the sheets are side by side, between them when they are stacked.
 */
export type PairLayout = {
  kind: 'row' | 'stack'
  H: number
  rects: [Rect, Rect]
  zone: { y: number; h: number }
}

/** Side by side in the 4:3 frame, the pair and its node centred together on the sheet */
export function pairRow(aspects: readonly [number, number]): PairLayout {
  const cells = pairCells()
  const fitted = aspects.map((a, i) => contain(cells[i], a))
  const h = Math.max(...fitted.map((r) => r.h))
  const top = SHEET.y + (SHEET.h - h - MATCH_ZONE) / 2
  const [a, b] = fitted.map((r) => ({ ...r, y: top + (h - r.h) / 2 }))
  return { kind: 'row', H: FRAME_H, rects: [a, b], zone: { y: top + h, h: MATCH_ZONE } }
}

/** Phones: one sheet above the other at the frame's full working width, the node between them */
export function pairStack(aspects: readonly [number, number]): PairLayout {
  const w = 1 - 2 * SHEET_INSET
  const heights = aspects.map((a) => w / a)
  const cell = Math.max(...heights)
  const H = 2 * SHEET_INSET + 2 * cell + STACK_ZONE
  const [a, b] = heights.map((dh, i) => ({
    x: SHEET_INSET,
    y: SHEET_INSET + i * (cell + STACK_ZONE) + (cell - dh) / 2,
    w,
    h: dh,
  }))
  return { kind: 'stack', H, rects: [a, b], zone: { y: SHEET_INSET + cell, h: STACK_ZONE } }
}

/**
 * Transform (Motion x, y, scale) that carries an element laid out at `from`
 * onto `to`. Both rectangles share an aspect ratio, so the scale is uniform.
 * Translations are percentages of the element's own box, so the result holds
 * at every pane size.
 */
export function flip(from: Rect, to: Rect): { x: string; y: string; scale: number } {
  const dx = to.x + to.w / 2 - (from.x + from.w / 2)
  const dy = to.y + to.h / 2 - (from.y + from.h / 2)
  return { x: `${(dx / from.w) * 100}%`, y: `${(dy / from.h) * 100}%`, scale: to.w / from.w }
}

/**
 * A drawing shown as a detail: the contained drawing enlarged by `zoom` with
 * `focus` (0 to 1 on the drawing) at the centre of the frame. Laid out at its
 * full enlarged size so the browser rasterises it sharp, then clipped by the frame.
 */
export function detailRect(aspect: number, focus: [number, number], zoom: number): Rect {
  const base = contain(SHEET, aspect)
  const w = base.w * zoom
  const h = base.h * zoom
  return { x: 0.5 - focus[0] * w, y: FRAME_H / 2 - focus[1] * h, w, h }
}
