// ---------------------------------------------------------------------------
// Integration schematic: pure layout. Every position is computed from the
// groups array in content/site.ts, so adding or removing a system re-flows the
// drawing and updates the count, with no other change.
//
// All measures are whole pixels. A line on pixel row r is drawn at r + 0.5 so
// every 1px hairline lands on one row of device pixels. Text is IBM Plex Mono,
// whose advance is 0.6em at every weight, so widths are computed from the
// character count.
//
// Heights depend only on the data, never on the width: names wrap by a fixed
// character count, not by the space available, so the server's markup (laid
// out at a default width) is already the right height and never shifts the page.
// ---------------------------------------------------------------------------

import type { GlowFill } from '@/components/glow/glowCore'
import type { Direction } from '@/content/site'
import type { LogoMark } from '@/lib/images'

/**
 * Type sizes in the drawing, px (founder, fourth round: bigger, with bolder
 * group titles). Weights and tracking are in parts.tsx, by role.
 */
export const T = {
  /** System names, weight 400 */
  name: 14,
  /** Group titles and their tag letters, weight 600, capitals, tracked */
  group: 14,
  /** Group titles on phones: TRADE AND CLASSIFICATION at 14px (227px) would pass the 216px the column gives it */
  groupPhone: 13,
  /** Engine title and port letters, weight 600 */
  title: 14,
  /** Dimension label and title block, weight 500, tracked */
  note: 13,
} as const

/** Plex Mono advance, label tracking and cap height, in em */
export const ADV = 0.6
export const TRACK = 0.08
export const CAP = 0.698
export const AL = 7 // arrowhead length
export const AW = 3.5 // arrowhead half width

/** Shared measures for the group blocks, in every orientation */
export const S = {
  row: 24, // one system row: even, so rail midpoints stay on whole pixel rows
  line: 16, // each extra line of a wrapped name: even, for the same reason
  head: 26, // the header row: tag square and group name
  tag: 17, // tag square
  textX: 26, // a block's tag or terminal column to its text
  endGap: 18, // longest name to the terminal, when the terminal is at the end of the row
  term: 5, // terminal square
  wire: 12, // terminal to rail
  gap: 14, // between two groups in a column
  logoGap: 10, // a name's first line to its logo
  port: 7, // engine port square
  inset: 18, // engine title inset
  titleLead: 18, // engine title line pitch
} as const

/** A system's name and, where it has one, its logo (founder: small, after the name) */
export type SchematicSystem = { name: string; logo?: LogoMark }

export type SchematicGroup = {
  tag: string
  name: string
  direction: Direction
  side: 'left' | 'right'
  systems: readonly SchematicSystem[]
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
  /** The engine block's glowing cells: blue, or orange in the Supplier view */
  glow: GlowFill
}

/** Width of mono text at `fs` px, and of tracked label text (no tracking after the last letter) */
export const monoW = (s: string, fs: number) => s.length * fs * ADV
export const labelW = (s: string, fs: number) => (s.length ? s.length * fs * (ADV + TRACK) - fs * TRACK : 0)

/** The baseline that centres capitals at `fs` px on `centre` (a continuous coordinate), to the whole pixel */
export const capBase = (centre: number, fs: number) => Math.round(centre + (CAP * fs) / 2)

/** Baselines from the top of a row and of a header: capitals centred on the area above the hairline */
export const rowBase = capBase((S.row - 1) / 2, T.name)
export const headBase = (fs: number) => capBase((S.head - 1) / 2, fs)
/** Pixel row of a header's centre: the tag square is centred on it */
export const headMidOf = (top: number) => top + S.head / 2 - 1

/**
 * Wraps a name longer than `max` characters at the space nearest its middle
 * that keeps the first line within `max` (recursively, for very long names).
 * Only ordinary spaces break: a no-break space in the data holds words together.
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

/**
 * The engine's title in capitals: each line of the copy kept whole where it
 * fits the block's inner width, else broken between words. Only the lines
 * change with the width; the engine's height comes from the groups.
 */
export function wrapTitle(lines: readonly string[], maxW: number): string[] {
  const out: string[] = []
  for (const line of lines) {
    let cur = ''
    for (const word of line.toUpperCase().split(' ')) {
      const next = cur ? `${cur} ${word}` : word
      if (cur && labelW(next, T.title) > maxW) {
        out.push(cur)
        cur = word
      } else cur = next
    }
    if (cur) out.push(cur)
  }
  return out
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
  /** the logo's top-left, centred on the first line and right-aligned in the block (see logoRight) */
  logo?: { mark: LogoMark; x: number; y: number }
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
  /** the group title's size */
  headFs: number
  /** the group title in capitals, one entry per line (stacked arrangements wrap a long one) */
  headLines: string[]
  /** the header's height, its strong hairline included: S.head, plus S.line per extra title line */
  headH: number
  rows: RowG[]
  /** rail pixel column */
  rail: number
  railTop: number
  railBottom: number
  /** trunk pixel row: the rail's midpoint */
  mid: number
}

const rowH = (lines: number) => S.row + (lines - 1) * S.line
/** The first line's centre row, from the top of its row */
const ROW_C = S.row / 2 - 1

/**
 * A system's lines. A name with a logo wraps a few characters shorter, so its
 * first line leaves the logo room; like every wrap, it depends on the data only.
 */
export const systemLines = (s: SchematicSystem, max: number) =>
  wrapName(s.name, s.logo ? max - Math.ceil((s.logo.w + S.logoGap) / (T.name * ADV)) : max)

/** Width of a system's widest line, its logo and the gap before it included */
const systemW = (s: SchematicSystem, max: number) =>
  Math.max(...systemLines(s, max).map((line, i) => monoW(line, T.name) + (i === 0 && s.logo ? S.logoGap + s.logo.w : 0)))

/**
 * Logos share one right edge in a block: where the longest name would end, before
 * the terminal (facing end), or the block's outer edge (facing start).
 */
const logoRight = (x1: number, facing: 'start' | 'end') => (facing === 'end' ? x1 - S.term - S.endGap : x1)

export const blockHeight = (systems: readonly SchematicSystem[], max: number, headLines = 1) =>
  S.head + (headLines - 1) * S.line + systems.reduce((h, s) => h + rowH(systemLines(s, max).length), 0)

function block(
  group: SchematicGroup,
  top: number,
  x0: number,
  x1: number,
  facing: 'start' | 'end',
  max: number,
  headFs: number,
  headMax = Infinity,
): BlockG {
  const headLines = wrapName(group.name.toUpperCase(), headMax)
  const headH = S.head + (headLines.length - 1) * S.line
  let y = top + headH
  const rows = group.systems.map((s) => {
    const lines = systemLines(s, max)
    const h = rowH(lines.length)
    const c = y + ROW_C
    const r: RowG = { name: s.name, lines, y, h, c }
    // logo heights are odd, so a logo centred on the line's centre row sits on whole pixels
    if (s.logo) r.logo = { mark: s.logo, x: logoRight(x1, facing) - s.logo.w, y: c - (s.logo.h - 1) / 2 }
    y += h
    return r
  })
  const railTop = rows[0]?.c ?? top + headH + ROW_C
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
    headFs,
    headLines,
    headH,
    rows,
    rail: facing === 'end' ? x1 + S.wire : x0 - 1 - S.wire,
    railTop,
    railBottom,
    // every row height is even, so the midpoint is a whole pixel row
    mid: (railTop + railBottom) / 2,
  }
}

/** Width a block needs for its longest line and its header */
function blockWidth(groups: readonly SchematicGroup[], facing: 'start' | 'end', max: number, headFs: number) {
  let w = 0
  for (const g of groups) {
    w = Math.max(w, S.textX + labelW(g.name.toUpperCase(), headFs))
    for (const s of g.systems) {
      const sw = systemW(s, max)
      w = Math.max(w, facing === 'end' ? sw + S.endGap + S.term : S.textX + sw)
    }
  }
  return Math.ceil(w)
}

// ---------------------------------------------------------------------------
// Title block, bottom-right in every orientation
// ---------------------------------------------------------------------------

export const TB = { row: 20, pad: 10 } as const

/** Baseline of row i's text, from the block's top: capitals centred between its hairlines */
export const tbBase = (i: number) => capBase(i * TB.row + TB.row / 2 + 0.5, T.note)

export type TitleBlockG = { x: number; y: number; w: number; h: number; rows: readonly string[] }

function titleBlock(rows: readonly string[], right: number, top: number): TitleBlockG {
  const w = 2 * Math.ceil((Math.max(...rows.map((r) => labelW(r.toUpperCase(), T.note))) + 2 * TB.pad) / 2)
  return { x: right - w, y: top, w, h: rows.length * TB.row + 1, rows }
}

// ---------------------------------------------------------------------------
// Wide, from 1024px: A, B and C on the left, D, E and F on the right, the
// engine in the centre. Groups are paired by position (A with D, B with E,
// C with F) in bands. Within a band the two blocks are placed so their rails
// share a midpoint (which centres them when their last rows match), so every
// trunk is one straight horizontal line, with no jog, and the ports line up
// across the engine. The engine spans the full height of the bands, with a
// port wherever a trunk meets it.
// ---------------------------------------------------------------------------

export const WIDE = {
  /** Home section at 1440px (columns 5 to 12): the server render */
  defaultW: 856,
  /**
   * Names longer than this wrap: today only Microsoft Dynamics 365 Business
   * Central (after "365", held by a no-break space) and Thomson Reuters
   * ONESOURCE Global Trade (after "Reuters"). The columns are then 278px.
   */
  maxChars: 34,
  /** Trunk length, rail to port: never shorter than this */
  trunkMin: 36,
  /**
   * Engine width: a share of the drawing, within limits; the trunks take the
   * rest. At the minimum, INTELLIGENCE (113px) still fits inside the insets.
   */
  engineShare: 0.18,
  engineMin: 150,
  engineMax: 240,
  /** last group to the dimension line, and the extension lines' offset from the drawing */
  dimGap: 22,
  extGap: 6,
  extOver: 6,
  /** dimension line to the title block */
  tbGap: 14,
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
  /** the engine's title, one entry per line, in capitals */
  title: string[]
  ports: Port[]
  groupsBottom: number
  dimY: number
  tb: TitleBlockG
}

type LayoutData = Pick<SchematicData, 'groups' | 'titleBlock' | 'engine'>

export function layoutWide(data: LayoutData, width: number): WideLayout {
  const left = data.groups.filter((g) => g.side === 'left')
  const right = data.groups.filter((g) => g.side === 'right')
  const max = WIDE.maxChars

  // Both columns share one width, so the drawing is symmetrical about its centre
  const col = Math.max(blockWidth(left, 'end', max, T.group), blockWidth(right, 'start', max, T.group))
  // The narrowest drawing laid out at full size (804px today): both columns,
  // the shortest trunks and the narrowest engine. Below it the drawing scales down.
  const minW = 2 * (col + S.wire + 1 + WIDE.trunkMin) + WIDE.engineMin
  const W = Math.max(minW, Math.round(width))
  // Rails on the quarter lines when there is room, else as close in as the text allows
  const railL = Math.max(col + S.wire, Math.round(W / 4))
  const x1L = railL - S.wire
  const x0R = W - x1L

  // The engine, centred, stays a slim block at any width; the trunks take the rest
  const target = Math.min(WIDE.engineMax, Math.max(WIDE.engineMin, Math.round(W * WIDE.engineShare)))
  let eL = Math.max(Math.floor((W - target) / 2), railL + 1 + WIDE.trunkMin)
  if (W - 2 * eL < WIDE.engineMin) eL = Math.floor((W - WIDE.engineMin) / 2)
  const eR = W - eL

  // Bands: the two blocks' midpoints meet on one row, as high as both allow
  const blocks: BlockG[] = []
  const ports: Port[] = []
  let y = 0
  const n = Math.max(left.length, right.length)
  for (let i = 0; i < n; i++) {
    const pl = left[i] ? block(left[i], 0, 0, x1L, 'end', max, T.group) : null
    const pr = right[i] ? block(right[i], 0, x0R, W, 'start', max, T.group) : null
    const mid = Math.max(pl?.mid ?? 0, pr?.mid ?? 0)
    let band = 0
    if (pl) {
      const b = block(pl.group, y + mid - pl.mid, 0, x1L, 'end', max, T.group)
      blocks.push(b)
      ports.push({ x: eL, y: b.mid, tag: b.group.tag, side: 'left' })
      band = Math.max(band, b.bottom - y)
    }
    if (pr) {
      const b = block(pr.group, y + mid - pr.mid, x0R, W, 'start', max, T.group)
      blocks.push(b)
      ports.push({ x: eR - 1, y: b.mid, tag: b.group.tag, side: 'right' })
      band = Math.max(band, b.bottom - y)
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
  const title = wrapTitle(data.engine, eR - eL - 2 * S.inset)
  return { W, H: tb.y + tb.h, blocks, eL, eR, eT, eB: groupsBottom, title, ports, groupsBottom, dimY, tb }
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
  minW: { 1: 296, 2: 656 },
  /**
   * Names longer than this wrap, by character count and never by the width
   * available, so each arrangement's height is the same at every width. Text
   * starts 80px into its column, so 25 characters at 14px (210px) fit the
   * 296px phone column, and 28 (235px) a tablet column (316px at 768px wide).
   */
  maxChars: { 1: 25, 2: 28 },
  /** Group titles: 13px on phones (see T.groupPhone) */
  groupFs: { 1: T.groupPhone, 2: T.group },
  /**
   * Group titles longer than this wrap (founder, supplier round: DRAWING AND
   * DOCUMENT FORMATS is wider than either column), by character count like the
   * names: what fits the narrowest column after the 80px indent, 24 on both.
   * The OEM titles all fit. The wide drawing never wraps them: its columns
   * widen to the longest title instead.
   */
  headChars: { 1: 24, 2: 24 },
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
  /** the engine's title, one entry per line, in capitals */
  title: string[]
  tb: TitleBlockG
  /** bottom of the groups, for the closing line */
  groupsBottom: number
}

export function layoutStacked(data: LayoutData, width: number, cols: 1 | 2): StackLayout {
  const W = Math.max(STACK.minW[cols], Math.round(width))
  const max = STACK.maxChars[cols]
  const headFs = STACK.groupFs[cols]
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
      const b = block(g, y, x0, x1, 'start', max, headFs, STACK.headChars[cols])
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
  const title = wrapTitle(data.engine, W - 2 * S.inset)
  return { W, H: Math.max(groupsBottom, tb.y + tb.h), cols, blocks, buses, engineH: STACK.engineH, title, tb, groupsBottom }
}
