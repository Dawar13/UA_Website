// Geometry for the exploded layer drawing (CLAUDE.md 6.3).
//
// Pure and deterministic: everything is computed once at module scope, with a
// seeded generator for the dot sizes, so server and client markup match and
// nothing is recomputed per frame.
//
// Coordinates
// - Plane space (u, v): the drawing sheet lying flat. v runs down the sheet
//   from 0 to 1, u runs across it from 0 to ASPECT, so a circle stays round.
// - Features on drawing-01 were measured on a 2286 x 1624 grid (the 2500 x 1776
//   source, scaled); m() converts a measurement to plane space.
// - Screen space: the SVG viewBox. project() maps plane space to screen space
//   for the plane at its fully separated position; each plane group is then
//   translated vertically by its own offset.

const GRID = 1624
export const ASPECT = 2500 / 1776

/** Measurement on drawing-01 (2286 x 1624 grid) to plane space */
const m = (x: number, y: number): Pt => [x / GRID, y / GRID]

// Dimetric view: the sheet turned PHI in its own plane and seen from an
// elevation whose sine is K. Wide, flat parallelograms like the reference.
const PHI = (30 * Math.PI) / 180
const K = 0.4
/** viewBox units per unit of sheet depth */
const SCALE = 250
const UX = Math.cos(PHI) * SCALE
const UY = K * Math.sin(PHI) * SCALE
const VX = -Math.sin(PHI) * SCALE
const VY = K * Math.cos(PHI) * SCALE

// Founder, Architecture round: the drawing takes the columns the heading left.
// On a laptop that area is wide and short, so the stack is kept low: the
// planes sit a little flatter (K 0.4, 0.45 before) and part by about 0.43 of
// their own projected height (0.65 before), near the proportion of the
// reference, so the drawing grows with the area instead of being held by it.
/** Vertical distance between planes when fully separated (viewBox units) */
export const SEP_MAX = 68
/** Distance between planes at the start of the stage, nearly stacked */
export const SEP_MIN = 14
/** Thickness of each plane, drawn as a thin slab under its front edges */
export const SLAB = 6
/** How far the active plane rises out of the stack */
export const LIFT = 6

const TOP = 12
const OX = 132
/** x where plane label leaders end (the 5px square sits here) */
export const LABEL_X = Math.round(OX + ASPECT * UX + 40)
export const LABEL_TEXT_X = LABEL_X + 12

/** Room for the longest label line (17 mono characters at the largest text scale) */
export const VBW = LABEL_TEXT_X + 146
export const VBH = Math.ceil(TOP + 3 * SEP_MAX + ASPECT * UY + VY + SLAB + 8)
/** Compact (mobile) view: same drawing, label column trimmed to numbers */
export const VBW_COMPACT = LABEL_TEXT_X + 26

export type Pt = [number, number]

const r2 = (n: number) => Math.round(n * 100) / 100

/** Plane space to screen space (plane at its fully separated position, before its own offset) */
export function project([u, v]: Pt): Pt {
  return [r2(OX + u * UX + v * VX), r2(TOP + u * UY + v * VY)]
}

const fmt = ([x, y]: Pt) => `${x} ${y}`

/** Polyline in plane space, projected */
function poly(points: Pt[], close = false): string {
  return points.map((p, i) => `${i ? 'L' : 'M'}${fmt(project(p))}`).join('') + (close ? 'Z' : '')
}

/** Cubic bezier in plane space, projected (affine maps keep beziers exact) */
function cubic(p0: Pt, p1: Pt, p2: Pt, p3: Pt): string {
  return `M${fmt(project(p0))}C${fmt(project(p1))} ${fmt(project(p2))} ${fmt(project(p3))}`
}

/** Circle in plane space, projected to an ellipse (four cubic arcs) */
function circle([cu, cv]: Pt, r: number): string {
  const k = 0.5523 * r
  const P = (du: number, dv: number) => fmt(project([cu + du, cv + dv]))
  return (
    `M${P(r, 0)}` +
    `C${P(r, k)} ${P(k, r)} ${P(0, r)}` +
    `C${P(-k, r)} ${P(-r, k)} ${P(-r, 0)}` +
    `C${P(-r, -k)} ${P(-k, -r)} ${P(0, -r)}` +
    `C${P(k, -r)} ${P(r, -k)} ${P(r, 0)}Z`
  )
}

/** Rectangle in plane space centred on c, projected to a parallelogram */
function rect([cu, cv]: Pt, w: number, h: number): string {
  return poly(
    [
      [cu - w / 2, cv - h / 2],
      [cu + w / 2, cv - h / 2],
      [cu + w / 2, cv + h / 2],
      [cu - w / 2, cv + h / 2],
    ],
    true,
  )
}

/** Deterministic pseudo-random numbers (mulberry32) */
function seeded(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/* ------------------------------------------------------------------------
   Planes
   ------------------------------------------------------------------------ */

export const PLANE_COUNT = 4
export const PLANE_IDS = [0, 1, 2, 3] as const
/** Static vertical position of plane i (0 = data, bottom) at full separation */
export const planeBaseY = (i: number) => (PLANE_COUNT - 1 - i) * SEP_MAX

const corners: Pt[] = [
  [0, 0],
  [ASPECT, 0],
  [ASPECT, 1],
  [0, 1],
]
export const PLANE_OUTLINE = poly(corners, true)
/** Right-hand corner, where the plane label leader starts */
export const PLANE_TR = project([ASPECT, 0])

// The slab: the two side faces that show under the front edges, left corner
// to front corner and front corner to right corner, SLAB deep.
const [CA, CB, CC, CD] = corners.map(project)
const down = ([x, y]: Pt): Pt => [x, r2(y + SLAB)]
const loop = (pts: Pt[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${fmt(p)}`).join('') + 'Z'
/** Both visible side faces, as one closed path (filled white so they hide what lies behind) */
export const SLAB_FACES = loop([CD, CC, CB, down(CB), down(CC), down(CD)])
/** The slab's lower edges */
export const SLAB_BOTTOM = `M${fmt(down(CD))}L${fmt(down(CC))}L${fmt(down(CB))}`
/** The slab's three upright edges, at the left, front and right corners */
export const SLAB_UPRIGHTS = [CD, CC, CB].map((p) => `M${fmt(p)}L${fmt(down(p))}`).join('')
/** Box around the side faces, swept by the hatching when the plane becomes active */
export const SLAB_BOX = {
  x: Math.floor(CD[0]) - 1,
  y: Math.floor(Math.min(CD[1], CB[1])) - 1,
  w: Math.ceil(CB[0] - CD[0]) + 2,
  h: Math.ceil(CC[1] + SLAB - Math.min(CD[1], CB[1])) + 2,
}

/**
 * Alignment lines between one plane and the next, as in an exploded assembly:
 * from each corner of the upper plane (under its slab where it has one) down
 * to the same corner of the plane beneath. Left, front, right, then the back
 * corner, which is seen through the planes and drawn fainter.
 */
export const ALIGN: { x: number; y: number; back: boolean }[] = [
  { x: CD[0], y: CD[1] + SLAB, back: false },
  { x: CC[0], y: CC[1] + SLAB, back: false },
  { x: CB[0], y: CB[1] + SLAB, back: false },
  { x: CA[0], y: CA[1], back: true },
]

/** Data plane scan: the sheet's back edge, moved across the sheet by SCAN_STEP */
export const SCAN_LINE = `M${fmt(CA)}L${fmt(CB)}`
export const SCAN_STEP: Pt = [r2(VX), r2(VY)]

/** The data plane image: affine matrix that maps a 1 x 1 box onto the sheet */
export const IMAGE_MATRIX = [ASPECT * UX, ASPECT * UY, VX, VY, OX, TOP].map(r2).join(' ')

/* ------------------------------------------------------------------------
   Semantic plane: marks above the features they were read from
   ------------------------------------------------------------------------ */

const C = m(634, 660) // centre of the front view
const mm = (n: number) => (n * 5.44) / GRID // millimetres on the sheet to plane units

export type Mark = {
  /** Extraction row this mark belongs to */
  id: string
  /** Plane-space path (projected), or null for upright crosses */
  d: string | null
  /** Upright cross centres (screen space) */
  crosses: Pt[]
  /** Points where vertical leaders drop to the data plane (screen space, semantic plane) */
  anchors: Pt[]
  /** Reference label beside the first anchor: offset and text anchor */
  tag: { x: number; y: number; end: boolean }
}

const at = (deg: number, r: number): Pt => {
  const a = (deg * Math.PI) / 180
  return [C[0] + Math.cos(a) * r, C[1] + Math.sin(a) * r]
}

/** Dimension line in plane space with short end ticks perpendicular to it */
function dimension(a: Pt, b: Pt, tick: number): string {
  const du = b[0] - a[0]
  const dv = b[1] - a[1]
  const len = Math.hypot(du, dv)
  const nu = (-dv / len) * tick
  const nv = (du / len) * tick
  return (
    poly([a, b]) +
    poly([
      [a[0] - nu, a[1] - nv],
      [a[0] + nu, a[1] + nv],
    ]) +
    poly([
      [b[0] - nu, b[1] - nv],
      [b[0] + nu, b[1] + nv],
    ])
  )
}

// The first hole carries the reference tag
const holes: Pt[] = [m(843, 868), m(425, 452), m(843, 452), m(425, 868)]

type Tag = [number, number, 'start' | 'end']
const markSpecs: { id: string; d: string | null; crosses?: Pt[]; anchors: Pt[]; tag: Tag }[] = [
  { id: 'F01', d: circle(C, mm(90)), anchors: [at(158, mm(90))], tag: [-5, -3, 'end'] },
  { id: 'F02', d: circle(C, mm(47.5)), anchors: [at(-62, mm(47.5))], tag: [4, -4, 'start'] },
  { id: 'F03', d: dimension(m(1975, 540), m(1975, 780), 0.012), anchors: [m(1975, 540)], tag: [-4, -4, 'end'] },
  { id: 'F04', d: dimension(m(1915, 557), m(1915, 763), 0.012), anchors: [m(1915, 763)], tag: [-5, 7, 'end'] },
  { id: 'F05', d: dimension(m(1448, 115), m(1980, 115), 0.014), anchors: [m(1714, 115)], tag: [3, -8, 'start'] },
  { id: 'F06', d: null, crosses: holes, anchors: holes, tag: [6, 4, 'start'] },
  { id: 'F07', d: rect(m(1570, 735), 0.07, 0.026), anchors: [m(1570, 735)], tag: [8, 6, 'start'] },
  { id: 'F08', d: rect(m(1345, 505), 0.09, 0.026), anchors: [m(1345, 505)], tag: [-8, -4, 'end'] },
  { id: 'F09', d: rect(m(2085, 465), 0.08, 0.026), anchors: [m(2085, 465)], tag: [8, -3, 'start'] },
  { id: 'F10', d: poly([m(1500, 478), m(1550, 428)]), anchors: [m(1525, 453)], tag: [5, -5, 'start'] },
  { id: 'F11', d: poly([m(1328, 850), m(1360, 905), m(1392, 850)]), anchors: [m(1360, 880)], tag: [-6, 3, 'end'] },
  { id: 'MAT', d: rect(m(1560, 1455), 0.03, 0.03), anchors: [m(1560, 1455)], tag: [9, 3, 'start'] },
  { id: 'MAS', d: rect(m(1282, 1240), 0.03, 0.03), anchors: [m(1282, 1240)], tag: [-9, 3, 'end'] },
  { id: 'SHT', d: rect(m(2112, 1578), 0.03, 0.03), anchors: [m(2112, 1578)], tag: [9, 4, 'start'] },
]

export const MARKS: Mark[] = markSpecs.map((s) => ({
  id: s.id,
  d: s.d,
  crosses: (s.crosses ?? []).map(project),
  anchors: s.anchors.map(project),
  tag: { x: s.tag[0], y: s.tag[1], end: s.tag[2] === 'end' },
}))

/** Anchor (screen space, semantic plane) for a mark id, first anchor */
const markAnchor = (id: string): Pt => {
  const mk = MARKS.find((x) => x.id === id)
  if (!mk) throw new Error(`No mark ${id}`)
  return mk.anchors[0]
}

/** Dot matrix on the semantic plane: one column per extracted feature, one row per attribute. */
const MATRIX_U: [number, number] = [m(150, 0)[0], m(1100, 0)[0]]
const MATRIX_V: [number, number] = [m(0, 1310)[1], m(0, 1560)[1]]
export const MATRIX_ROWS = 5

// Which attributes each feature carries (value, tolerance, datum, part link,
// supplier and cost link). Present dots are larger; absent ones are a fine
// point, as in the second reference.
const PRESENT: Record<string, number[]> = {
  F01: [0, 1, 3, 4],
  F02: [0, 1, 2, 3],
  F03: [0, 1, 3],
  F04: [0, 1, 3],
  F05: [0, 1, 3, 4],
  F06: [0, 1, 2, 3, 4],
  F07: [0, 1, 2, 3],
  F08: [0, 1, 2, 3],
  F09: [0, 1, 2, 3],
  F10: [0, 3],
  F11: [0, 3, 4],
  MAT: [0, 3, 4],
  MAS: [0, 3, 4],
  SHT: [0],
}

export type Dot = { x: number; y: number; r: number; col: number }

export const MATRIX_DOTS: Dot[] = (() => {
  const rand = seeded(20261127)
  const ids = markSpecs.map((s) => s.id)
  const dots: Dot[] = []
  ids.forEach((id, col) => {
    const u = MATRIX_U[0] + ((MATRIX_U[1] - MATRIX_U[0]) * col) / (ids.length - 1)
    for (let row = 0; row < MATRIX_ROWS; row++) {
      const v = MATRIX_V[0] + ((MATRIX_V[1] - MATRIX_V[0]) * row) / (MATRIX_ROWS - 1)
      const [x, y] = project([u, v])
      const present = PRESENT[id]?.includes(row)
      dots.push({ x, y, r: r2(present ? 0.85 + rand() * 1.05 : 0.45), col })
    }
  })
  return dots
})()

/** Faint baselines under each matrix row */
export const MATRIX_RULES: string[] = Array.from({ length: MATRIX_ROWS }, (_, row) => {
  const v = MATRIX_V[0] + ((MATRIX_V[1] - MATRIX_V[0]) * row) / (MATRIX_ROWS - 1)
  return poly([
    [MATRIX_U[0] - 0.03, v],
    [MATRIX_U[1] + 0.03, v],
  ])
})

/* ------------------------------------------------------------------------
   Agents plane
   ------------------------------------------------------------------------ */

export type AgentNode = {
  id: string
  centre: Pt
  /** Node outline in plane space (a square, projected) */
  d: string
  /** Upright ID label position (text-anchor end) */
  label: Pt
}

const AGENT_POS: Record<string, Pt> = {
  EST: m(360, 430),
  PRC: m(850, 1230),
  ENG: m(1340, 430),
  PRD: m(1830, 1230),
}
const NODE = 0.056
const BUS_V = m(0, 820)[1]

export const AGENT_NODES: AgentNode[] = Object.entries(AGENT_POS).map(([id, c]) => {
  const centre = project(c)
  return { id, centre, d: rect(c, NODE, NODE), label: [r2(centre[0] - 11), r2(centre[1] + 3.5)] }
})

/**
 * Orthogonal links in plane space: a shared bus, drawn out from its middle in
 * both directions, then a stub from the bus to each node.
 */
export const AGENT_BUS: string[] = (() => {
  const xs = Object.values(AGENT_POS).map((p) => p[0])
  const mid = (Math.min(...xs) + Math.max(...xs)) / 2
  return [
    poly([
      [mid, BUS_V],
      [Math.min(...xs), BUS_V],
    ]),
    poly([
      [mid, BUS_V],
      [Math.max(...xs), BUS_V],
    ]),
  ]
})()
export const AGENT_STUBS: string[] = Object.values(AGENT_POS).map(([u, v]) =>
  poly([
    [u, BUS_V],
    [u, v + (v < BUS_V ? NODE / 2 : -NODE / 2)],
  ]),
)

/** Junction points on the bus (screen space) */
export const AGENT_JUNCTIONS: Pt[] = Object.values(AGENT_POS).map(([u]) => project([u, BUS_V]))

// Which semantic marks each agent reads
const AGENT_USES: Record<string, string[]> = {
  EST: ['MAS', 'F11', 'F05'],
  PRC: ['MAT', 'F01', 'MAS'],
  ENG: ['F08', 'F07', 'F09', 'F02'],
  PRD: ['F03', 'F04', 'F10'],
}

/** Curved leaders from each agent down to the marks it uses (agents plane coordinates) */
export const AGENT_LEADERS: { agent: string; d: string }[] = Object.entries(AGENT_USES).flatMap(([id, uses]) => {
  const [px, py] = project(AGENT_POS[id])
  return uses.map((mk) => {
    const [mx, my0] = markAnchor(mk)
    const my = my0 + SEP_MAX
    const dy = my - py
    return {
      agent: id,
      d: `M${px} ${py}C${px} ${r2(py + dy * 0.62)} ${mx} ${r2(my - dy * 0.55)} ${mx} ${my}`,
    }
  })
})

/* ------------------------------------------------------------------------
   Value plane: fine lines bundling into four outcome terminals
   ------------------------------------------------------------------------ */

const TERMINAL_U = ASPECT + 0.045
const TERMINAL_V = [0.12, 0.28, 0.44, 0.6]
const BUNDLE = 0.03
/** Spacing between lines where they leave an agent */
const COMB = 0.028

// Lines per agent to each outcome terminal (outcome index, count)
const FLOWS: Record<string, [number, number][]> = {
  EST: [
    [0, 5],
    [1, 1],
    [2, 2],
  ],
  PRC: [
    [1, 5],
    [0, 1],
    [2, 2],
  ],
  ENG: [
    [3, 4],
    [2, 3],
  ],
  PRD: [
    [2, 3],
    [3, 3],
  ],
}

export type Flow = { d: string; outcome: number; order: number }

export const VALUE_FLOWS: Flow[] = (() => {
  const rand = seeded(7)
  // Lines arriving at each terminal, spread evenly across its bundle
  const arrivals = TERMINAL_V.map(() => 0)
  const totals = TERMINAL_V.map((_, j) =>
    Object.values(FLOWS)
      .flat()
      .filter(([o]) => o === j)
      .reduce((s, [, n]) => s + n, 0),
  )
  const flows: Flow[] = []
  let order = 0
  for (const [id, list] of Object.entries(FLOWS)) {
    const [au, av] = AGENT_POS[id]
    const count = list.reduce((s, [, n]) => s + n, 0)
    let k = 0
    for (const [o, n] of list) {
      for (let i = 0; i < n; i++) {
        const sv = av + (k - (count - 1) / 2) * COMB
        const su = au + NODE / 2 + 0.004 + rand() * 0.012
        const a = arrivals[o]++
        const ev = TERMINAL_V[o] + (totals[o] > 1 ? (a / (totals[o] - 1) - 0.5) * 2 * BUNDLE : 0)
        const d = TERMINAL_U - su
        flows.push({
          d: cubic([su, sv], [su + d * 0.4, sv], [TERMINAL_U - d * 0.5, ev], [TERMINAL_U, ev]),
          outcome: o,
          order: order++,
        })
        k++
      }
    }
  }
  return flows
})()

export type Terminal = { d: string; point: Pt }

/** Terminal bars just outside the plane's right edge, with the label leader start */
export const TERMINALS: Terminal[] = TERMINAL_V.map((v) => ({
  d: poly([
    [TERMINAL_U, v - BUNDLE - 0.012],
    [TERMINAL_U, v + BUNDLE + 0.012],
  ]),
  point: project([TERMINAL_U + 0.012, v]),
}))

/** Short combs on the value plane directly above each agent, where its lines start */
export const VALUE_SOURCES: { id: string; point: Pt; d: string }[] = Object.entries(AGENT_POS).map(([id, [u, v]]) => {
  const n = FLOWS[id].reduce((s, [, c]) => s + c, 0)
  const half = ((n - 1) / 2) * COMB
  const cu = u + NODE / 2 + 0.004
  return {
    id,
    point: project([u, v]),
    d: poly([
      [cu, v - half - 0.006],
      [cu, v + half + 0.006],
    ]),
  }
})

/** Agent node centres, screen space, for the dashed leaders up to the value plane */
export const AGENT_CENTRES: Pt[] = Object.values(AGENT_POS).map(project)
