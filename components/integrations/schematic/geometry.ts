// ---------------------------------------------------------------------------
// Integration schematic: pure layout. Every position is computed from the
// groups array in content/site.ts, so adding or removing a system re-flows the
// drawing and updates the count, with no other change.
//
// All measures are whole pixels. A line on pixel row r is drawn at r + 0.5 so
// every 1px hairline lands on one row of device pixels. Text is IBM Plex Mono,
// whose advance is 0.6em, so widths are computed from the character count.
//
// Heights depend only on the data, never on the width: names wrap by a fixed
// character count, not by the space available, so the server's markup (laid
// out at a default width) is already the right height and never shifts the page.
// ---------------------------------------------------------------------------

import type { Direction } from '@/content/site'

export const FS = 12 // every label in the drawing
export const ADV = FS * 0.6 // Plex Mono advance width
export const TRACK = FS * 0.08 // t-label tracking
export const AL = 7 // arrowhead length
export const AW = 3.5 // arrowhead half width

/** Shared measures for the group blocks, in every orientation */
export const S = {
  row: 22, // one system row
  line: 14, // each extra line of a wrapped name
  head: 24, // the header row: tag square and group name
  tag: 15, // tag square
  textX: 22, // a block's tag or terminal column to its text
  endGap: 16, // longest name to the terminal, when the terminal is at the end of the row
  term: 5, // terminal square
  wire: 12, // terminal to rail
  gap: 14, // between two groups in a column
  port: 7, // engine port square
  inset: 18, // engine title inset
  titleLead: 16, // engine title line pitch
} as const

export type SchematicGroup = {
  tag: string
  name: string
  direction: Direction
  side: 'left' | 'right'
  systems: readonly string[]
  /** Accessible name, e.g. "ERP and accounts, reads and writes, 7 systems" */
  label: string
}

/** Everything the drawing shows, prepared on the server from site.integrations */
export type SchematicData = {
  groups: readonly SchematicGroup[]
  engine: readonly string[]
  dimension: string
  /** Title block rows, already filled in: count and sheet number */
  titleBlock: readonly string[]
  /** Accessible name of the whole drawing */
  label: string
  closing: string
}

export const monoW = (s: string) => s.length * ADV
export const labelW = (s: string) => (s.length ? s.length * (ADV + TRACK) - TRACK : 0)

/**
 * Wraps a name longer than `max` characters at the space nearest its middle
 * that keeps the first line within `max` (recursively, for very long names).
 * A fixed character count, never the width available, so heights stay fixed.
 */
export function wrapName(name: string, max: number): string[] {
  if (name.length <= max) return [name]
  const mid = name.length / 2
  let best = -1
  for (let i = 1; i < name.length - 1; i++) {
    if (name[i] === ' ' && i <= max && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i
  }
  if (best < 0) return [name]
  return [name.slice(0, best), ...wrapName(name.slice(best + 1), max)]
}

// ---------------------------------------------------------------------------
// Group block
// ---------------------------------------------------------------------------

export type RowG = {
  name: string
  lines: string[]
  /** top pixel row */
  y: number
  /** height, hairline included (on its last pixel row) */
  h: number
  /** pixel row of the terminal's centre and the lead: the first line's centre */
  c: number
}

/**
 * One group: header row, then a row per system, terminals on the side facing
 * the engine (`end`: right-hand end of the row; `start`: left-hand end), a
 * rail joining the terminals, and a trunk from the rail's midpoint.
 */
export type BlockG = {
  group: SchematicGroup
  facing: 'start' | 'end'
  /** hairlines span pixel columns [x0, x1) */
  x0: number
  x1: number
  top: number
  bottom: number
  /** header text and row text */
  headX: number
  textX: number
  termX: number
  rows: RowG[]
  /** rail pixel column */
  rail: number
  railTop: number
  railBottom: number
  /** trunk pixel row: the rail's midpoint */
  mid: number
}

export const blockHeight = (systems: readonly string[], max: number) =>
  S.head + systems.reduce((h, s) => h + S.row + (wrapName(s, max).length - 1) * S.line, 0)

function block(group: SchematicGroup, top: number, x0: number, x1: number, facing: 'start' | 'end', max: number): BlockG {
  let y = top + S.head
  const rows = group.systems.map((name) => {
    const lines = wrapName(name, max)
    const h = S.row + (lines.length - 1) * S.line
    const r: RowG = { name, lines, y, h, c: y + 10 }
    y += h
    return r
  })
  const railTop = rows[0]?.c ?? top + S.head + 10
  const railBottom = rows[rows.length - 1]?.c ?? railTop
  return {
    group,
    facing,
    x0,
    x1,
    top,
    bottom: y,
    headX: x0 + S.textX,
    textX: facing === 'end' ? x0 : x0 + S.textX,
    termX: facing === 'end' ? x1 - S.term : x0,
    rows,
    rail: facing === 'end' ? x1 + S.wire : x0 - 1 - S.wire,
    railTop,
    railBottom,
    // every row height is even, so the midpoint is a whole pixel row
    mid: (railTop + railBottom) / 2,
  }
}

/** Width a block needs for its longest line and its header */
function blockWidth(groups: readonly SchematicGroup[], facing: 'start' | 'end', max: number) {
  let w = 0
  for (const g of groups) {
    w = Math.max(w, S.textX + labelW(g.name.toUpperCase()))
    for (const s of g.systems) {
      for (const line of wrapName(s, max)) {
        w = Math.max(w, facing === 'end' ? monoW(line) + S.endGap + S.term : S.textX + monoW(line))
      }
    }
  }
  return Math.ceil(w)
}

// ---------------------------------------------------------------------------
// Title block, bottom-right in every orientation
// ---------------------------------------------------------------------------

export const TB = { row: 20, pad: 10 } as const

export type TitleBlockG = { x: number; y: number; w: number; h: number; rows: readonly string[] }

function titleBlock(rows: readonly string[], right: number, top: number): TitleBlockG {
  const w = 2 * Math.ceil((Math.max(...rows.map((r) => labelW(r.toUpperCase()))) + 2 * TB.pad) / 2)
  return { x: right - w, y: top, w, h: rows.length * TB.row + 1, rows }
}

// ---------------------------------------------------------------------------
// Wide, from 1024px: A, B and C on the left, D, E and F on the right, the
// engine in the centre. Groups are paired by position (A with D, B with E,
// C with F) in bands; each band is as tall as its taller group and both are
// centred in it, so paired rails share a midpoint and every trunk is one
// straight horizontal line, with no jog. The engine spans the full height of
// the bands, with a port wherever a trunk meets it.
// ---------------------------------------------------------------------------

export const WIDE = {
  /** Home section at 1440px (columns 5 to 12): the server render */
  defaultW: 856,
  /** Narrowest width laid out at full size; below it the drawing scales down */
  minW: 832,
  /** Names longer than this wrap (none do today: the longest is 39) */
  maxChars: 40,
  /** Trunk length, rail to port: never shorter than this */
  trunkMin: 36,
  /** Engine width: a share of the drawing, within limits; the trunks take the rest */
  engineShare: 0.18,
  engineMin: 136,
  engineMax: 240,
  /** last group to the dimension line, and the extension lines' offset from the drawing */
  dimGap: 26,
  extGap: 6,
  extOver: 6,
  /** dimension line to the title block */
  tbGap: 18,
  /** white gap around the dimension label */
  labelGap: 12,
} as const

export type Port = { x: number; y: number; tag: string; side: 'left' | 'right' }

export type WideLayout = {
  W: number
  H: number
  blocks: BlockG[]
  /** engine pixel box: columns [eL, eR), rows [eT, eB) */
  eL: number
  eR: number
  eT: number
  eB: number
  ports: Port[]
  groupsBottom: number
  dimY: number
  tb: TitleBlockG
}

export function layoutWide(data: Pick<SchematicData, 'groups' | 'titleBlock'>, width: number): WideLayout {
  const W = Math.max(WIDE.minW, Math.round(width))
  const left = data.groups.filter((g) => g.side === 'left')
  const right = data.groups.filter((g) => g.side === 'right')
  const max = WIDE.maxChars

  // Both columns share one width, so the drawing is symmetrical about its centre
  const col = Math.max(blockWidth(left, 'end', max), blockWidth(right, 'start', max))
  // Rails on the quarter lines when there is room, else as close in as the text allows
  const railL = Math.max(col + S.wire, Math.round(W / 4))
  const x1L = railL - S.wire
  const x0R = W - x1L
  const railR = W - 1 - railL

  // The engine, centred, stays a slim block at any width; the trunks take the rest
  const target = Math.min(WIDE.engineMax, Math.max(WIDE.engineMin, Math.round(W * WIDE.engineShare)))
  let eL = Math.max(Math.floor((W - target) / 2), railL + 1 + WIDE.trunkMin)
  if (W - 2 * eL < WIDE.engineMin) eL = Math.floor((W - WIDE.engineMin) / 2)
  const eR = W - eL

  // Bands
  const blocks: BlockG[] = []
  const ports: Port[] = []
  let y = 0
  const n = Math.max(left.length, right.length)
  for (let i = 0; i < n; i++) {
    const hl = left[i] ? blockHeight(left[i].systems, max) : 0
    const hr = right[i] ? blockHeight(right[i].systems, max) : 0
    const band = Math.max(hl, hr)
    if (left[i]) {
      const b = block(left[i], y + (band - hl) / 2, 0, x1L, 'end', max)
      blocks.push(b)
      ports.push({ x: eL, y: b.mid, tag: b.group.tag, side: 'left' })
    }
    if (right[i]) {
      const b = block(right[i], y + (band - hr) / 2, x0R, W, 'start', max)
      blocks.push(b)
      ports.push({ x: eR - 1, y: b.mid, tag: b.group.tag, side: 'right' })
    }
    y += band + S.gap
  }
  // In the data's order (A to F), which is also the keyboard's
  blocks.sort((a, b) => data.groups.indexOf(a.group) - data.groups.indexOf(b.group))
  const groupsBottom = y - S.gap
  const dimY = groupsBottom + WIDE.dimGap
  const tb = titleBlock(data.titleBlock, W, dimY + WIDE.tbGap)
  // The engine's top meets the top of the first tag squares; its foot, the last hairline
  const eT = (S.head - 1 - S.tag) / 2
  return { W, H: tb.y + tb.h, blocks, eL, eR, eT, eB: groupsBottom, ports, groupsBottom, dimY, tb }
}

// ---------------------------------------------------------------------------
// Stacked, below 1024px: the engine across the top, a bus down the left edge
// of each column from a port on the engine's foot, and the groups hanging off
// it in order, each joined by a short trunk with its direction mark. Phones
// have one column, A to F. Tablets have two, A to C and D to F, like the wide
// drawing's sides, and the title block takes the room beneath the shorter one.
// ---------------------------------------------------------------------------

export const STACK = {
  /** Server render: the content box at 360px (phone) and at 768px (tablet) */
  defaultW: { 1: 296, 2: 656 },
  /** Narrowest widths laid out at full size; below them the drawing scales down */
  minW: { 1: 280, 2: 656 },
  /**
   * Names longer than this wrap, by character count and never by the width
   * available, so each arrangement's height is the same at every width. Text
   * starts 76px in, so 28 characters (202px) fit a 280px column with room to
   * spare, and 32 (230px) a tablet column (316px at 768px wide).
   */
  maxChars: { 1: 28, 2: 32 },
  engineH: 80,
  bus: 12, // bus pixel column, from the column's left edge
  trunk: 28, // bus to the group rail: room for an arrowhead each way
  first: 28, // engine foot to the first group
  gutter: 24, // between the two tablet columns
  tbGap: 24, // last group to the title block
} as const

export type StackLayout = {
  W: number
  H: number
  cols: 1 | 2
  blocks: BlockG[]
  /** bus pixel column and its last row, one per column */
  buses: { x: number; bottom: number }[]
  engineH: number
  tb: TitleBlockG
  /** bottom of the groups, for the closing line */
  groupsBottom: number
}

export function layoutStacked(data: Pick<SchematicData, 'groups' | 'titleBlock'>, width: number, cols: 1 | 2): StackLayout {
  const W = Math.max(STACK.minW[cols], Math.round(width))
  const max = STACK.maxChars[cols]
  const columns = cols === 1 ? [data.groups] : [data.groups.filter((g) => g.side === 'left'), data.groups.filter((g) => g.side === 'right')]
  const colW = cols === 1 ? W : Math.floor((W - STACK.gutter) / 2)
  const blocks: BlockG[] = []
  const buses: { x: number; bottom: number }[] = []
  const bottoms: number[] = []

  columns.forEach((groups, i) => {
    const cx = i === 0 ? 0 : W - colW
    const bus = cx + STACK.bus
    const rail = bus + 1 + STACK.trunk
    const x0 = rail + 1 + S.wire
    const x1 = cx + colW
    let y = STACK.engineH + STACK.first
    let last = y
    for (const g of groups) {
      const b = block(g, y, x0, x1, 'start', max)
      blocks.push(b)
      last = b.mid
      y = b.bottom + S.gap
    }
    buses.push({ x: bus, bottom: last })
    bottoms.push(y - S.gap)
  })

  const groupsBottom = Math.max(...bottoms)
  // Tablets: the title block sits under the shorter right column, its foot on
  // the left column's last hairline, when it fits there
  const tbH = data.titleBlock.length * TB.row + 1
  const inColumn = cols === 2 && bottoms[1] + STACK.tbGap + tbH <= bottoms[0]
  const tb = titleBlock(data.titleBlock, W, inColumn ? groupsBottom - tbH : groupsBottom + STACK.tbGap)
  return { W, H: Math.max(groupsBottom, tb.y + tb.h), cols, blocks, buses, engineH: STACK.engineH, tb, groupsBottom }
}
