'use client'

import { m } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { EASE_IN_OUT, EASE_OUT } from '@/components/Reveal'
import { site, type DrawingKey, type MatchKey } from '@/content/site'
import { useReducedMotion } from '@/lib/useReducedMotion'
import type { PairLayout } from './geometry'

// Panel 04 (CLAUDE.md 6.5): the comparison connector between the two flange
// drawings. Three features, the outer diameter, the bolt circle and the bore,
// are traced in signal blue on both sheets, each from a small square marker on
// the real feature. Orthogonal leaders run from the markers to a central node
// (one row per feature when the sheets sit side by side, one column when they
// are stacked on phones), then a short dash travels each leader into the node,
// where the pair is matched: its ports fill and its cell is outlined in blue.
// About 1s in all. Laid out in real pixels from the frame's measured width, so
// hairlines stay crisp and the mono tags keep their size. Before measurement
// (the server render, and without JavaScript) the finished state is drawn at a
// nominal width and scaled to the frame.

const { match } = site.engine

/** Nominal frame widths for the server render: the 4:3 frame (768px and up), the phone frame */
const NOMINAL = { row: 640, stack: 296 } as const

/** Port squares on the node's edges (outlined, so even: their edges fall on half pixels) and markers on the drawings (filled), in px */
const PORT = 6
const MARK = 5
/** The travelling dash, as in the integration schematic */
const DASH_W = 3
const DASH_L = 12
/** Plex Mono cap height, for centring capitals on a line */
const CAP = 0.698

/** Timeline in seconds from the panel becoming active; features follow one another by `step` */
const T = {
  node: 0.04,
  trace: 0.06,
  traceDur: 0.34,
  lead: 0.22,
  leadDur: 0.3,
  pulse: 0.5,
  pulseDur: 0.26,
  match: 0.12,
  step: 0.045,
}
/**
 * A pass that has started runs to its end even if the panel is left meanwhile
 * (the outgoing layer never freezes mid-draw during the cross-dissolve); it is
 * cleared this long after the panel was left, under the next panel, ready to
 * replay on the next entry.
 */
const CLEAR_MS = 1100
const INSTANT = { duration: 0 }
type Ease = readonly [number, number, number, number]

/* ------------------------------------------------------------------------ */
/* Geometry                                                                   */
/* ------------------------------------------------------------------------ */

type Pt = { x: number; y: number }
type Feature = { key: MatchKey; j: number; sheet: number; trace: string; marker: Pt; leader: string; len: number }
type Cell = { key: MatchKey; j: number; x: number; y: number; w: number; h: number; tag: Pt; ports: Pt[] }
type Built = {
  W: number
  H: number
  font: number
  features: Feature[]
  node: { x: number; y: number; w: number; h: number; seps: string; cells: Cell[] }
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
/** Nearest half pixel, where a 1px line is crisp */
const hp = (n: number) => Math.round(n - 0.5) + 0.5
const f2 = (n: number) => Math.round(n * 100) / 100

function build(layout: PairLayout, drawings: readonly [DrawingKey, DrawingKey], W: number): Built | null {
  const sheets = drawings.map((d) => match.sheets[d])
  if (!sheets[0] || !sheets[1]) return null
  const { order } = match
  const stack = layout.kind === 'stack'
  const font = W >= 900 ? 11 : 10
  const zoneTop = layout.zone.y * W
  const zoneH = layout.zone.h * W

  // Markers on the real features, and each circle traced from its marker
  const marks = sheets.map((sh, s) => {
    const r = layout.rects[s]
    const cx = (r.x + r.w * sh!.centre[0]) * W
    const cy = (r.y + r.h * sh!.centre[1]) * W
    const up = stack && s === 1
    return order.map((key) => {
      const f = sh!.features[key]
      const rad = r.w * f.r * W
      const x = (r.x + r.w * f[layout.kind]) * W
      const y = cy + (up ? -1 : 1) * Math.sqrt(Math.max(0, rad * rad - (x - cx) ** 2))
      // No trigonometry, so the server and the browser agree to the bit
      const p0 = { x, y }
      const p1 = { x: 2 * cx - x, y: 2 * cy - y }
      // The two sheets trace in mirror image: clockwise on the first, anticlockwise on the second
      const sweep = s === 0 ? 1 : 0
      const arc = (p: Pt) => `A${f2(rad)} ${f2(rad)} 0 1 ${sweep} ${f2(p.x)} ${f2(p.y)}`
      return {
        key,
        marker: { x: hp(x), y: hp(y) },
        trace: `M${f2(p0.x)} ${f2(p0.y)}${arc(p1)}${arc(p0)}`,
      }
    })
  })

  const features: Feature[] = []
  let node: Built['node']

  if (!stack) {
    // One row per feature, in `order`, centred under the gap between the sheets
    const R = clamp(Math.round((zoneH - 24) / 3), 13, 20)
    const w = clamp(Math.round(W * 0.09), 52, 88)
    const x = hp(W / 2 - w / 2)
    const y = hp(zoneTop + (zoneH - 3 * R) / 2)
    const cells: Cell[] = order.map((key, j) => {
      const lane = hp(y + R * j + R / 2)
      return {
        key,
        j,
        x,
        y: y + R * j,
        w,
        h: R,
        tag: { x: x + w / 2, y: lane + (CAP * font) / 2 },
        ports: [
          { x, y: lane },
          { x: x + w, y: lane },
        ],
      }
    })
    marks.forEach((list, s) =>
      list.forEach(({ key, marker, trace }, j) => {
        const lane = cells[j].ports[0].y
        const end = s === 0 ? x - PORT / 2 : x + w + PORT / 2
        features.push({
          key,
          j,
          sheet: s,
          trace,
          marker,
          leader: `M${marker.x} ${marker.y}V${lane}H${end}`,
          len: Math.abs(lane - marker.y) + Math.abs(end - marker.x),
        })
      }),
    )
    node = {
      x,
      y,
      w,
      h: 3 * R,
      seps: [1, 2].map((j) => `M${x} ${y + R * j}H${x + w}`).join(''),
      cells,
    }
  } else {
    // One column per feature, between the sheets, each centred on its leader (sorted left to right)
    const h = clamp(Math.round(zoneH * 0.5), 16, 20)
    const y = hp(zoneTop + (zoneH - h) / 2)
    const cols = marks[0].map((mk, j) => ({ key: mk.key, j, x: mk.marker.x })).sort((a, b) => a.x - b.x)
    const xs = cols.map((c) => c.x)
    const bounds = [
      hp(xs[0] - (xs[1] - xs[0]) / 2),
      hp((xs[0] + xs[1]) / 2),
      hp((xs[1] + xs[2]) / 2),
      hp(xs[2] + (xs[2] - xs[1]) / 2),
    ]
    const cells: Cell[] = cols.map((c, i) => ({
      key: c.key,
      j: c.j,
      x: bounds[i],
      y,
      w: bounds[i + 1] - bounds[i],
      h,
      tag: { x: c.x, y: y + h / 2 + (CAP * font) / 2 },
      ports: [
        { x: c.x, y },
        { x: c.x, y: y + h },
      ],
    }))
    marks.forEach((list, s) =>
      list.forEach(({ key, marker, trace }, j) => {
        const end = s === 0 ? y - PORT / 2 : y + h + PORT / 2
        features.push({
          key,
          j,
          sheet: s,
          trace,
          marker,
          leader: `M${marker.x} ${marker.y}V${end}`,
          len: Math.abs(end - marker.y),
        })
      }),
    )
    node = {
      x: bounds[0],
      y,
      w: bounds[3] - bounds[0],
      h,
      seps: [bounds[1], bounds[2]].map((bx) => `M${bx} ${y}V${y + h}`).join(''),
      cells,
    }
  }

  return { W, H: layout.H * W, font, features, node }
}

/* ------------------------------------------------------------------------ */
/* Component                                                                  */
/* ------------------------------------------------------------------------ */

type Props = { layout: PairLayout; drawings: readonly [DrawingKey, DrawingKey]; play: boolean }

export function PairMatch({ layout, drawings, play }: Props) {
  const reduced = useReducedMotion()
  const root = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)

  useEffect(() => {
    const el = root.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width * 100) / 100))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // `on` rises with `play` (set during render, so no frame lags) and falls CLEAR_MS after it
  const [on, setOn] = useState(play)
  if (play && !on) setOn(true)
  useEffect(() => {
    if (play || !on) return
    const id = window.setTimeout(() => setOn(false), CLEAR_MS)
    return () => window.clearTimeout(id)
  }, [play, on])

  const g = build(layout, drawings, width > 0 ? width : NOMINAL[layout.kind])
  if (!g) return null
  // Measured and allowed to move: animate on `on`. Otherwise draw the finished state.
  const live = width > 0 && !reduced
  const shown = !live || on
  const at = (delay: number, duration: number, ease: Ease = EASE_IN_OUT) =>
    live && on ? { duration, ease, delay } : INSTANT
  const fade = (delay: number, duration: number) => ({
    animate: { opacity: shown ? 1 : 0 },
    transition: at(delay, duration, EASE_OUT),
  })
  const draw = (delay: number, duration: number) => ({
    animate: { pathLength: shown ? 1 : 0, opacity: shown ? 1 : 0 },
    transition:
      live && on ? { pathLength: { duration, ease: EASE_IN_OUT, delay }, opacity: { duration: 0.01, delay } } : INSTANT,
  })
  const blue = 'var(--blue-signal)'
  const { node, font } = g

  return (
    <div ref={root} aria-hidden className="pointer-events-none absolute inset-0">
      <svg viewBox={`0 0 ${g.W} ${f2(g.H)}`} className="absolute inset-0 h-full w-full overflow-visible" fill="none">
        {/* Features traced on both sheets */}
        {g.features.map((f) => (
          <m.path
            key={`t-${f.sheet}-${f.key}`}
            d={f.trace}
            stroke={blue}
            strokeWidth={1}
            initial={false}
            {...draw(T.trace + f.j * T.step, T.traceDur)}
          />
        ))}

        {/* Leaders, from each marker to its port on the node */}
        {g.features.map((f) => (
          <m.path
            key={`l-${f.sheet}-${f.key}`}
            d={f.leader}
            stroke={blue}
            strokeWidth={1}
            strokeLinejoin="miter"
            initial={false}
            {...draw(T.lead + f.j * T.step, T.leadDur)}
          />
        ))}

        {/* Markers on the features */}
        {g.features.map((f) => (
          <m.rect
            key={`m-${f.sheet}-${f.key}`}
            x={f.marker.x - MARK / 2}
            y={f.marker.y - MARK / 2}
            width={MARK}
            height={MARK}
            fill={blue}
            initial={false}
            {...fade(T.trace + f.j * T.step, 0.1)}
          />
        ))}

        {/* The comparison node: one cell per feature, its tag, and a hollow port where each leader lands */}
        <m.g initial={false} {...fade(T.node, 0.18)}>
          <rect x={node.x} y={node.y} width={node.w} height={node.h} fill="var(--white)" stroke="var(--line-strong)" />
          <path d={node.seps} stroke="var(--line)" />
          {node.cells.map((c) => (
            <g key={c.key}>
              <text
                x={c.tag.x}
                y={c.tag.y}
                dx={font * 0.04}
                textAnchor="middle"
                fill="var(--ink)"
                style={{ fontFamily: 'var(--font-mono)', fontSize: font, fontWeight: 500, letterSpacing: '0.08em' }}
              >
                {match.tags[c.key]}
              </text>
              {c.ports.map((p, i) => (
                <rect
                  key={i}
                  x={p.x - PORT / 2}
                  y={p.y - PORT / 2}
                  width={PORT}
                  height={PORT}
                  fill="var(--white)"
                  stroke="var(--line-strong)"
                />
              ))}
            </g>
          ))}
        </m.g>

        {/* Matched: the ports fill and the cell is outlined in blue as both dashes arrive */}
        {node.cells.map((c) => (
          <m.g key={`k-${c.key}`} initial={false} {...fade(T.pulse + c.j * T.step + T.pulseDur - 0.03, T.match)}>
            <rect x={c.x} y={c.y} width={c.w} height={c.h} stroke={blue} />
            {c.ports.map((p, i) => (
              <rect key={i} x={p.x - PORT / 2 - 0.5} y={p.y - PORT / 2 - 0.5} width={PORT + 1} height={PORT + 1} fill={blue} />
            ))}
          </m.g>
        ))}

        {/* A short dash runs each leader into the node, both sheets at once */}
        {live
          ? g.features.map((f) => {
              const frac = Math.min(0.5, DASH_L / f.len)
              const delay = T.pulse + f.j * T.step
              return (
                <m.path
                  key={`p-${f.sheet}-${f.key}`}
                  d={f.leader}
                  stroke={blue}
                  strokeWidth={DASH_W}
                  initial={{ pathLength: frac, pathOffset: 0, opacity: 0 }}
                  animate={
                    on
                      ? { pathLength: frac, pathOffset: [0, 1 - frac], opacity: [0, 1, 1, 0] }
                      : { pathLength: frac, pathOffset: 0, opacity: 0 }
                  }
                  transition={
                    on
                      ? {
                          duration: T.pulseDur,
                          delay,
                          ease: [0.45, 0, 0.55, 1],
                          opacity: { duration: T.pulseDur, delay, times: [0, 0.12, 0.84, 1], ease: 'linear' },
                        }
                      : INSTANT
                  }
                />
              )
            })
          : null}
      </svg>
    </div>
  )
}
