// Geometry for the machine vision inspection view (05 / Machine vision).
//
// The part is the turned part on drawing-03 (assets-src/"Engineering
// drawing_3.jpg"), redrawn in side profile from the drawing's own dimensions,
// in millimetres along the axis (x) and radius from the axis (r, up positive):
// overall length 76; journals Ø10 (8 long at the left, 12 at the right) and a
// Ø8 end 7 long; flanges Ø40, 3 thick, with 1x45 chamfers; hub Ø15 joined to
// the flanges by R19 hollows (centres 21.9 in from each outer flange face and
// 21.5 off the axis) with R3 blends; R1 fillets at the journals.
//
// Two layouts share it. `wide` (768px and up) puts a full tag beside each
// check and lists the results in a readout under the part; `compact` (phones)
// marks each check with its reference only, the readout carrying the values, so text stays 10px on a 300px frame.

export type Variant = 'wide' | 'compact'

type Pt = [number, number]

/* ------------------------------------------------------------------------
   Part profile, mm
   ------------------------------------------------------------------------ */

const LEN = 76
const R_HUB = 7.5
const R_FLANGE = 20
const R_HOLLOW = 19
const HOLLOW_Y = 21.5
const BLEND = 3
const HOLLOW_L = 8 + 21.9
const HOLLOW_R = LEN - 19 - 21.9

/** Where an R19 hollow meets the flange's inner face */
const RIM_R = HOLLOW_Y - Math.sqrt(R_HOLLOW ** 2 - (HOLLOW_L - 11) ** 2)

/** R3 blend between an R19 hollow and the hub: blend centre and its two tangent points */
function blend(cx: number, side: -1 | 1) {
  const fy = R_HUB + BLEND
  const fx = cx + side * Math.sqrt((R_HOLLOW - BLEND) ** 2 - (HOLLOW_Y - fy) ** 2)
  const s = R_HOLLOW / (R_HOLLOW - BLEND)
  return {
    centre: [fx, fy] as Pt,
    onHollow: [cx + (fx - cx) * s, HOLLOW_Y + (fy - HOLLOW_Y) * s] as Pt,
    onHub: [fx, R_HUB] as Pt,
  }
}

const BL = blend(HOLLOW_L, -1)
const BR = blend(HOLLOW_R, 1)

type Seg = { to: Pt; arc?: { c: Pt; r: number } }

/** Upper half of the silhouette, left end to right end, starting from (0, 4.5) */
const UPPER_START: Pt = [0, 4.5]
const UPPER: Seg[] = [
  { to: [0.5, 5] },
  { to: [7, 5] },
  { to: [8, 6], arc: { c: [7, 6], r: 1 } },
  { to: [8, 19] },
  { to: [9, R_FLANGE] },
  { to: [11, R_FLANGE] },
  { to: [11, RIM_R] },
  { to: BL.onHollow, arc: { c: [HOLLOW_L, HOLLOW_Y], r: R_HOLLOW } },
  { to: BL.onHub, arc: { c: BL.centre, r: BLEND } },
  { to: BR.onHub },
  { to: BR.onHollow, arc: { c: BR.centre, r: BLEND } },
  { to: [54, RIM_R], arc: { c: [HOLLOW_R, HOLLOW_Y], r: R_HOLLOW } },
  { to: [54, R_FLANGE] },
  { to: [56, R_FLANGE] },
  { to: [57, 19] },
  { to: [57, 6] },
  { to: [58, 5], arc: { c: [58, 6], r: 1 } },
  { to: [69, 5] },
  { to: [69, 4] },
  { to: [75.5, 4] },
  { to: [LEN, 3.5] },
]

/** Visible edges seen side on: faces, chamfer and rim edges (x, half height) */
const EDGES: [number, number][] = [
  [0.5, 4.5],
  [8, 5],
  [9, R_FLANGE],
  [11, RIM_R],
  [54, RIM_R],
  [56, R_FLANGE],
  [57, 5],
  [69, 4],
  [75.5, 3.5],
]
/** Tangent edges where the blends meet the hub: drawn quieter */
const TANGENTS: [number, number][] = [
  [BL.onHub[0], R_HUB],
  [BR.onHub[0], R_HUB],
]

/** The scratch on the hub (D01), below the axis, and the box drawn round it */
const SCRATCH: Pt[] = [
  [21.4, -3.7],
  [22.5, -4.25],
  [23.3, -4.05],
  [24.5, -4.7],
  [25.6, -4.45],
]
const SCRATCH_2: Pt[] = [
  [22.9, -5.05],
  [23.9, -5.35],
]
const DEFECT_BOX = { x0: 20.2, x1: 26.8, r0: -2.7, r1: -6.2 }

/** Scan travel, mm, and the point at which each finding is made */
export const SCAN_FROM = -6
export const SCAN_TO = LEN + 6
export const TRIGGER = { C01: 4, D01: DEFECT_BOX.x1, C02: 55, C03: LEN } as const

/* ------------------------------------------------------------------------
   Layouts
   ------------------------------------------------------------------------ */

type Frame = {
  vbw: number
  vbh: number
  /** viewBox units per mm */
  k: number
  /** left end of the part */
  x0: number
  /** axis */
  ay: number
  /**
   * Largest font size in viewBox units. Text is 10px on screen until the frame
   * is narrow enough to need more than this, then shrinks with the drawing; the
   * layout is spaced for text at this size. Wide: 10px down to a 456px frame
   * (the half column at 1024px). Compact: 10px down to a 286px frame.
   */
  fsCap: number
}

const FRAMES: Record<Variant, Frame> = {
  // 440 tall (was 360) to hold the results readout under the part (founder)
  wide: { vbw: 600, vbh: 440, k: 4.4, x0: 112, ay: 176, fsCap: 13.2 },
  compact: { vbw: 360, vbh: 324, k: 3.55, x0: 43, ay: 104, fsCap: 12.6 },
}

export type Tag = {
  id: 'C01' | 'C02' | 'C03'
  /** measure line, viewBox units */
  line: { x1: number; y1: number; x2: number; y2: number }
  /** end ticks and extension lines */
  ticks: string
  /** leader from the measure line to the tag or reference mark */
  leader: string
  /** where the leader ends: the tag's 4px square */
  end: Pt
}

export type Layout = Frame & {
  variant: Variant
  outline: string
  edges: string
  tangents: string
  centreLine: string
  scratch: string[]
  defectBox: { x: number; y: number; w: number; h: number }
  defectLeader: string
  defectEnd: Pt
  tags: Tag[]
  /** scan line: travel in viewBox x, and its vertical extent */
  scan: { from: number; to: number; y1: number; y2: number; band: number }
  /** status bar rule and text baseline */
  status: { rule: number; base: number }
  /** top-left camera label baseline (wide only) */
  cameraBase: number | null
  /** results readout under the part: first row's centre, row pitch, columns (id, value, state) */
  readout: { top: number; rowH: number; cols: [number, number, number] } | null
}

const READOUT_ROW = 19
/** Wide: the readout's first rule sits just under the scan's reach; four 20-unit rows */
const WIDE_READOUT = { firstRule: 326, rowH: 20 }

const f = (n: number) => Math.round(n * 100) / 100

export function layout(variant: Variant): Layout {
  const F = FRAMES[variant]
  const X = (mm: number) => f(F.x0 + F.k * mm)
  const Y = (r: number) => f(F.ay - F.k * r)
  const P = ([x, r]: Pt) => `${X(x)} ${Y(r)}`

  // Arc command in screen space; the sweep follows from which side the centre is on.
  const arcTo = (from: Pt, to: Pt, c: Pt, r: number) => {
    const ax = X(from[0]) - X(c[0])
    const ay = Y(from[1]) - Y(c[1])
    const bx = X(to[0]) - X(c[0])
    const by = Y(to[1]) - Y(c[1])
    const sweep = ax * by - ay * bx > 0 ? 1 : 0
    return `A${f(r * F.k)} ${f(r * F.k)} 0 0 ${sweep} ${P(to)}`
  }

  // Closed silhouette: left end face, upper half, right end face, lower half back.
  let d = `M${P([0, -UPPER_START[1]])}L${P(UPPER_START)}`
  let from = UPPER_START
  for (const s of UPPER) {
    d += s.arc ? arcTo(from, s.to, s.arc.c, s.arc.r) : `L${P(s.to)}`
    from = s.to
  }
  d += `L${P([LEN, -3.5])}`
  const mirror = ([x, r]: Pt): Pt => [x, -r]
  for (let i = UPPER.length - 1; i >= 0; i--) {
    const s = UPPER[i]
    const start = mirror(s.to)
    const end = mirror(i === 0 ? UPPER_START : UPPER[i - 1].to)
    d += s.arc ? arcTo(start, end, mirror(s.arc.c), s.arc.r) : `L${P(end)}`
  }
  d += 'Z'

  const vlines = (list: [number, number][]) => list.map(([x, h]) => `M${X(x)} ${Y(h)}V${Y(-h)}`).join('')

  const tick = 3.5
  const lead = (x: number, y1: number, y2: number) => `M${x} ${y1}V${y2}`

  // C01: journal diameter at x 4; C02: flange diameter across the left rim of the right flange;
  // C03: right end length, 19 from the flange's outer face, 12 below the axis.
  const c01x = X(TRIGGER.C01)
  const c02x = X(TRIGGER.C02)
  const c03y = Y(-12)
  const c03mid = X((57 + LEN) / 2)

  const wide = variant === 'wide'
  const topRow = wide ? 52 : 20
  const bottomRow = wide ? 292 : Y(-12) + 22
  const defectLeaderEnd = wide ? 292 : Y(-20) - 9

  const tags: Tag[] = [
    {
      id: 'C01',
      line: { x1: c01x, y1: Y(5), x2: c01x, y2: Y(-5) },
      ticks: `M${c01x - tick} ${Y(5)}h${tick * 2}M${c01x - tick} ${Y(-5)}h${tick * 2}`,
      leader: lead(c01x, Y(5) - 2, topRow),
      end: [c01x, topRow],
    },
    {
      id: 'C02',
      line: { x1: c02x, y1: Y(R_FLANGE), x2: c02x, y2: Y(-R_FLANGE) },
      ticks: `M${c02x - tick} ${Y(R_FLANGE)}h${tick * 2}M${c02x - tick} ${Y(-R_FLANGE)}h${tick * 2}`,
      leader: lead(c02x, Y(R_FLANGE) - 2, topRow),
      end: [c02x, topRow],
    },
    {
      id: 'C03',
      line: { x1: X(57), y1: c03y, x2: X(LEN), y2: c03y },
      ticks: `M${X(57)} ${c03y - tick}v${tick * 2}M${X(LEN)} ${Y(-3.5) + 2}V${c03y + tick}`,
      leader: lead(c03mid, c03y + 2, bottomRow),
      end: [c03mid, bottomRow],
    },
  ]

  const bx = X(DEFECT_BOX.x0)
  const by = Y(DEFECT_BOX.r0)
  const bw = f(X(DEFECT_BOX.x1) - bx)
  const bh = f(Y(DEFECT_BOX.r1) - by)
  const dlx = f(bx + bw / 2)
  // Wide: four readout rows from the first rule down, then the status bar closes the table
  const wideStatusRule = WIDE_READOUT.firstRule + 4 * WIDE_READOUT.rowH
  const status = wide ? { rule: wideStatusRule, base: wideStatusRule + 19 } : { rule: F.vbh - 34, base: F.vbh - 14 }

  return {
    ...F,
    variant,
    outline: d,
    edges: vlines(EDGES),
    tangents: vlines(TANGENTS),
    centreLine: `M${X(-3)} ${Y(0)}H${X(LEN + 3)}`,
    scratch: [SCRATCH, SCRATCH_2].map((pts) => 'M' + pts.map(P).join('L')),
    defectBox: { x: bx, y: by, w: bw, h: bh },
    defectLeader: lead(dlx, by + bh, defectLeaderEnd),
    defectEnd: [dlx, defectLeaderEnd],
    tags,
    scan: {
      from: X(SCAN_FROM),
      to: X(SCAN_TO),
      y1: wide ? 36 : 8,
      y2: wide ? 316 : Y(-R_FLANGE) + 14,
      band: F.k * 3,
    },
    status,
    cameraBase: wide ? 24 : null,
    // Both layouts: four ruled rows (three checks and the defect), closed by the status rule.
    // Wide keeps its tags on the drawing as well (founder: the results table belongs under the part).
    readout: wide
      ? {
          top: WIDE_READOUT.firstRule + WIDE_READOUT.rowH / 2,
          rowH: WIDE_READOUT.rowH,
          cols: [16, 76, F.vbw - 16],
        }
      : { top: status.rule - 3.5 * READOUT_ROW, rowH: READOUT_ROW, cols: [16, 62, F.vbw - 16] },
  }
}

export const LAYOUTS: Record<Variant, Layout> = {
  wide: layout('wide'),
  compact: layout('compact'),
}
