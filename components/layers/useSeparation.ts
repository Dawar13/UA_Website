'use client'

import { useSpring, useTransform, type MotionValue } from 'motion/react'
import * as G from './geometry'

/**
 * Smoothing on the scroll, so the stack opens with some weight. Overdamped
 * (damping ratio about 1.4), so it settles without overshoot (CLAUDE.md 5.5).
 */
const SPRING = { stiffness: 150, damping: 31, mass: 0.8 }
/** The outer planes start to move first; the inner two follow by this share of the run */
const LEAD = 0.22
/** How far each plane travels, as a multiple of the gap's growth: the stack opens about its centre */
const SHARE = [1.5, 0.5, -0.5, -1.5]

const clamp01 = (n: number) => Math.min(1, Math.max(0, n))
const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2)

/** Share of its opening plane i has made at a point x of the run (0 to 1), eased in and out */
function opened(i: number, x: number): number {
  const outer = i === 0 || i === 3
  const from = outer ? 0 : LEAD
  const to = outer ? 1 - LEAD : 1
  return easeInOut(clamp01((x - from) / (to - from)))
}

/** Vertical offset of plane i from its fully separated place, viewBox units */
export const planeOffset = (i: number, x: number) => SHARE[i] * (G.SEP_MIN - G.SEP_MAX) * (1 - opened(i, x))

/**
 * The exploded stack's motion from a progress value that runs 0 (planes
 * together) to 1 (fully apart): an offset per plane and the opacity of the
 * plane labels' second lines, which fit only once the planes have parted.
 */
export function useSeparation(progress: MotionValue<number>) {
  const smooth = useSpring(progress, SPRING)
  const o0 = useTransform(smooth, (x) => planeOffset(0, x))
  const o1 = useTransform(smooth, (x) => planeOffset(1, x))
  const o2 = useTransform(smooth, (x) => planeOffset(2, x))
  const o3 = useTransform(smooth, (x) => planeOffset(3, x))
  // The second line of plane 02's label drops towards plane 01's: it shows once that gap is open
  const labelDetail = useTransform([o0, o1], ([a, b]: number[]) => clamp01((G.SEP_MAX + a - b - 34) / 16))
  return { offsets: [o0, o1, o2, o3] as const, labelDetail }
}
