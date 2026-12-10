// Geometry for the machine vision inspection view (05 / Machine vision).
//
// The view is the founder's photograph of a machined hub (assets-src/vision/hub.png,
// served as `vision-hub`), with the analysis drawn over it. Every feature of the part
// is stored once, here, in normalised coordinates of the photograph: u across and v
// down, each 0 to 1 over the whole image, measured off the 2250px original. To use
// another photograph, re-measure these and re-trace the silhouette; the layouts below
// map them into each frame.
//
// Two layouts. `wide` (768 to 1023px, and from 1280px, where the frame is at least
// 566px wide) sets a two-line tag beside each check and a two-column readout under the
// part; `compact` (phones, and the 456 to 568px half column from 1024 to 1279px) marks
// each check by its reference only and lists the results in four rows, so text stays
// at 10px. The frame's aspect is each layout's viewBox, so the photograph, the overlay
// and the glowing-cell mask register exactly at every size (vision.module.css).

export type Variant = 'wide' | 'compact'
export type Pt = [number, number]
export type Box = { x: number; y: number; w: number; h: number }

/** Height over width of the photograph (2250 x 2250) */
const PHOTO_ASPECT = 1

/**
 * The part's outer silhouette, traced from its own pixels (everything that is not the
 * blue ground, holes filled) and simplified to within 2px of the original: u v pairs.
 */
const SILHOUETTE = parsePairs(
  [
    '0.7638 0.1229 0.7842 0.1242 0.7949 0.1309 0.7984 0.1371 0.8056 0.1784 0.8131 0.1802 0.8167 0.1833 0.8260 0.2073',
    '0.8287 0.2091 0.8464 0.2104 0.8509 0.2158 0.8536 0.2256 0.8620 0.2313 0.8660 0.2327 0.8958 0.2327 0.9002 0.2371',
    '0.9011 0.2442 0.9038 0.3136 0.9007 0.3793 0.8989 0.3820 0.8958 0.3833 0.8660 0.3838 0.8602 0.3856 0.8536 0.3904',
    '0.8522 0.3998 0.8491 0.4051 0.8456 0.4064 0.8282 0.4073 0.8238 0.4149 0.8176 0.4331 0.8140 0.4362 0.8078 0.4367',
    '0.8060 0.4380 0.8038 0.4620 0.8011 0.4704 0.7971 0.4753 0.7882 0.4807 0.7571 0.4869 0.7371 0.4891 0.7256 0.4887',
    '0.7180 0.4829 0.6989 0.4580 0.6744 0.4353 0.6571 0.4247 0.6389 0.4193 0.4162 0.4198 0.4024 0.4220 0.3838 0.4296',
    '0.3687 0.4411 0.3260 0.4864 0.3193 0.4896 0.3073 0.4918 0.2642 0.4940 0.2562 0.4904 0.2509 0.4793 0.2469 0.4549',
    '0.2376 0.4496 0.2353 0.4336 0.2331 0.4313 0.2273 0.4318 0.2224 0.4398 0.1909 0.4420 0.1816 0.4398 0.1767 0.4322',
    '0.1664 0.4309 0.1616 0.4278 0.1598 0.4300 0.1584 0.4389 0.1567 0.4616 0.1531 0.4691 0.1487 0.4713 0.1358 0.4718',
    '0.1309 0.4709 0.1256 0.4660 0.1229 0.4584 0.1202 0.4402 0.1162 0.3900 0.1136 0.3873 0.0993 0.3873 0.0953 0.3833',
    '0.0940 0.3784 0.0913 0.3442 0.0909 0.2718 0.0922 0.2487 0.0944 0.2411 0.0984 0.2376 0.1118 0.2376 0.1136 0.2358',
    '0.1162 0.1949 0.1198 0.1664 0.1216 0.1611 0.1260 0.1558 0.1411 0.1531 0.1504 0.1544 0.1549 0.1642 0.1624 0.1873',
    '0.1629 0.1922 0.1642 0.1931 0.1731 0.1931 0.1784 0.1882 0.1922 0.1856 0.2207 0.1864 0.2247 0.1918 0.2318 0.1922',
    '0.2336 0.1904 0.2358 0.1731 0.2376 0.1713 0.2433 0.1700 0.2451 0.1678 0.2491 0.1384 0.2536 0.1309 0.2576 0.1282',
    '0.2642 0.1264 0.3109 0.1260 0.3220 0.1282 0.3273 0.1318 0.3522 0.1651 0.3749 0.1864 0.3882 0.1944 0.4020 0.1998',
    '0.4260 0.2020 0.6376 0.1998 0.6487 0.1971 0.6602 0.1918 0.6807 0.1762 0.6918 0.1656 0.7033 0.1518 0.7153 0.1336',
    '0.7220 0.1269 0.7278 0.1242',
  ].join(' '),
)

/** Measured features, as u0 u1 v0 v1 (left, right, top, bottom) */
const HUB = { u0: 0.0907, u1: 0.9036, v0: 0.1231, v1: 0.4933 }
/** The axle's centre line, and the foot of each end cap (where the length's extension lines start) */
const AXIS_V = 0.312
const CAP_FOOT = { left: 0.3871, right: 0.3911 }
/** C01: the centre-lock disc spline beside the lock ring */
const SPLINE = { u0: 0.1707, u1: 0.2249, v0: 0.1849, v1: 0.4418, leader: 0.1978 }
/** C02: the right-hand spoke flange */
const FLANGE = { u0: 0.7044, u1: 0.8258, v0: 0.1209, v1: 0.4898, leader: 0.7431 }
/**
 * D01: the surface finding on the body, right of the printed mark. The photograph's
 * surface is clean there, so the finding is drawn by the overlay, as the analysis
 * would report it: the outline of a thin scratch, closed like a segmented region, and
 * its box.
 */
const DEFECT = { u0: 0.5556, u1: 0.616, v0: 0.2689, v1: 0.2949, leader: 0.5858 }
const SCRATCH: Pt[] = [
  [0.5609, 0.2893],
  [0.5664, 0.286],
  [0.575, 0.2822],
  [0.5851, 0.2797],
  [0.5939, 0.2763],
  [0.6032, 0.2748],
  [0.6107, 0.2742],
  [0.6031, 0.2779],
  [0.5943, 0.2813],
  [0.5847, 0.2854],
  [0.575, 0.2874],
  [0.5664, 0.2895],
]

/** The scan runs from a little before the part to a little after it (u); the centre line spans the same */
export const SCAN_U = { from: 0.072, to: 0.922 }
/** Where the scan has passed each finding (u): each is posted as the line clears it */
export const TRIGGER = { C01: SPLINE.u1, D01: DEFECT.u1, C02: FLANGE.u1, C03: HUB.u1 } as const

export type CheckId = 'C01' | 'C02' | 'C03'
/** Readout order: the three checks, then the finding */
export const SLOT = { C01: 0, C02: 1, C03: 2, D01: 3 } as const

/* ------------------------------------------------------------------------------------ */

type Frame = {
  vbw: number
  vbh: number
  /** The photograph's crop: its left and top (normalised) and the share of its width shown */
  crop: { x: number; y: number; w: number }
  /**
   * Largest font size in viewBox units: text is 10px until the frame is small enough
   * to reach it. Wide: 10px down to a 566px frame. Compact: 10px down to 286px.
   */
  fsCap: number
  /** Baseline of the camera label at the top left, or none */
  cameraBase: number | null
  /** Height of the tag terminals above the part */
  tagY: number
  /** The overall length's dimension line */
  dimY: number
  arm: number
  pad: number
  band: number
  scanPad: number
  arrow: Pt
  readout: { top: number; rowH: number; cols: 1 | 2 }
  status: { rule: number; base: number }
}

const FRAMES: Record<Variant, Frame> = {
  wide: {
    vbw: 600,
    vbh: 440,
    crop: { x: 0, y: 0, w: 1 },
    fsCap: 10.6,
    cameraBase: 22,
    tagY: 40,
    dimY: 318,
    arm: 7,
    pad: 2,
    band: 22,
    scanPad: 8,
    arrow: [7, 2.2],
    readout: { top: 362, rowH: 20, cols: 2 },
    status: { rule: 402, base: 421 },
  },
  compact: {
    vbw: 360,
    vbh: 328,
    crop: { x: 0.03, y: 0.003, w: 0.94 },
    fsCap: 12.6,
    cameraBase: null,
    tagY: 24,
    dimY: 204,
    arm: 5,
    pad: 1.5,
    band: 14,
    scanPad: 6,
    arrow: [6, 2],
    readout: { top: 216, rowH: 19, cols: 1 },
    status: { rule: 292, base: 313 },
  },
}

export type Callout = { id: 'C01' | 'C02'; brackets: string; leader: string; end: Pt }
export type Slot = { y: number; id: number; name: number; state: number }

export type Layout = {
  variant: Variant
  vbw: number
  vbh: number
  fsCap: number
  cameraBase: number | null
  /** The photograph's box in the frame, as percentages of the frame's width and height */
  photo: { left: string; top: string; width: string; height: string }
  /** A mask over the frame that hides the part: the glowing cells light only on the ground */
  mask: string
  silhouette: string
  axis: string
  scan: { from: number; to: number; y1: number; y2: number; band: number }
  callouts: Callout[]
  length: { ext: string; halves: [string, string]; arrows: string; mid: Pt }
  defect: { box: Box; scratch: string; leader: string; chip: Pt }
  readout: { rules: number[]; x1: number; x2: number; divider: { x: number; y1: number; y2: number } | null; slots: Slot[] }
  status: { rule: number; base: number }
}

const f = (n: number) => +n.toFixed(2)
const pct = (n: number) => `${+n.toFixed(4)}%`

function parsePairs(s: string): Pt[] {
  const n = s.trim().split(/\s+/).map(Number)
  const out: Pt[] = []
  for (let i = 0; i < n.length; i += 2) out.push([n[i], n[i + 1]])
  return out
}

/** Four corner brackets round a box, arms `a` long */
function brackets({ x, y, w, h }: Box, a: number): string {
  const r = x + w
  const b = y + h
  return (
    `M${f(x)} ${f(y + a)}V${f(y)}H${f(x + a)}M${f(r - a)} ${f(y)}H${f(r)}V${f(y + a)}` +
    `M${f(r)} ${f(b - a)}V${f(b)}H${f(r - a)}M${f(x + a)} ${f(b)}H${f(x)}V${f(b - a)}`
  )
}

function layout(variant: Variant): Layout {
  const F = FRAMES[variant]
  const k = F.vbw / F.crop.w
  const X = (u: number) => (u - F.crop.x) * k
  const Y = (v: number) => (v - F.crop.y) * PHOTO_ASPECT * k
  const box = (m: { u0: number; u1: number; v0: number; v1: number }, pad: number): Box => ({
    x: f(X(m.u0) - pad),
    y: f(Y(m.v0) - pad),
    w: f(X(m.u1) - X(m.u0) + 2 * pad),
    h: f(Y(m.v1) - Y(m.v0) + 2 * pad),
  })
  const path = (pts: Pt[], close = false) =>
    'M' + pts.map(([u, v]) => `${f(X(u))} ${f(Y(v))}`).join('L') + (close ? 'Z' : '')

  const silhouette = path(SILHOUETTE, true)
  const mask =
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${F.vbw} ${F.vbh}' preserveAspectRatio='none'>` +
    `<path fill-rule='evenodd' d='M0 0H${F.vbw}V${F.vbh}H0Z${silhouette}'/></svg>`

  const callout = (id: 'C01' | 'C02', m: typeof SPLINE): Callout => {
    const b = box(m, F.pad)
    const lx = f(X(m.leader))
    return { id, brackets: brackets(b, F.arm), leader: `M${lx} ${b.y}V${F.tagY}`, end: [lx, F.tagY] }
  }

  // The overall length: extension lines from the foot of each end cap, a dimension line
  // drawn outward from its middle, arrowheads at the extension lines
  const xl = f(X(HUB.u0))
  const xr = f(X(HUB.u1))
  const mx = f((xl + xr) / 2)
  const over = F.scanPad - 2
  const [al, aw] = F.arrow
  const ext = `M${xl} ${f(Y(CAP_FOOT.left) + 4)}V${F.dimY + over}M${xr} ${f(Y(CAP_FOOT.right) + 4)}V${F.dimY + over}`
  const arrows = `M${xl} ${F.dimY}l${al} ${-aw}v${2 * aw}ZM${xr} ${F.dimY}l${-al} ${-aw}v${2 * aw}Z`

  const db = box(DEFECT, 0)
  const dx = f(X(DEFECT.leader))

  // The readout: ruled rows under the part, one or two columns
  const R = F.readout
  const rows = 4 / R.cols
  const inner = F.vbw - 32
  const colW = R.cols === 2 ? (inner - 16) / 2 : inner
  const slots: Slot[] = [0, 1, 2, 3].map((i) => {
    const row = R.cols === 2 ? i >> 1 : i
    const c0 = 16 + (R.cols === 2 ? (i & 1) * (colW + 16) : 0)
    return { y: R.top + R.rowH * (row + 0.5), id: c0, name: c0 + 40, state: c0 + colW }
  })

  return {
    variant,
    vbw: F.vbw,
    vbh: F.vbh,
    fsCap: F.fsCap,
    cameraBase: F.cameraBase,
    photo: {
      left: pct((-F.crop.x / F.crop.w) * 100),
      top: pct(((-F.crop.y * PHOTO_ASPECT * k) / F.vbh) * 100),
      width: pct(100 / F.crop.w),
      height: pct(((PHOTO_ASPECT * k) / F.vbh) * 100),
    },
    mask: `url("data:image/svg+xml,${encodeURIComponent(mask)}")`,
    silhouette,
    axis: `M${f(X(SCAN_U.from))} ${f(Y(AXIS_V))}H${f(X(SCAN_U.to))}`,
    scan: {
      from: f(X(SCAN_U.from)),
      to: f(X(SCAN_U.to)),
      y1: f(Y(HUB.v0) - F.scanPad),
      y2: f(Y(HUB.v1) + F.scanPad),
      band: F.band,
    },
    callouts: [callout('C01', SPLINE), callout('C02', FLANGE)],
    length: {
      ext,
      halves: [`M${mx} ${F.dimY}H${xl}`, `M${mx} ${F.dimY}H${xr}`],
      arrows,
      mid: [mx, F.dimY],
    },
    defect: {
      box: db,
      scratch: path(SCRATCH, true),
      leader: `M${dx} ${db.y}V${F.tagY}`,
      chip: [dx, F.tagY],
    },
    readout: {
      rules: Array.from({ length: rows }, (_, j) => R.top + R.rowH * j),
      x1: 16,
      x2: F.vbw - 16,
      divider: R.cols === 2 ? { x: F.vbw / 2, y1: R.top, y2: F.status.rule } : null,
      slots,
    },
    status: F.status,
  }
}

export const LAYOUTS: Record<Variant, Layout> = {
  wide: layout('wide'),
  compact: layout('compact'),
}
