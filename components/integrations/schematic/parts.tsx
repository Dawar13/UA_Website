'use client'

import { m, type Variants } from 'motion/react'
import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent,
  type PointerEvent,
  type CSSProperties,
  type ReactNode,
} from 'react'
import { JS_PENDING, JsPendingStyle } from '@/components/JsPending'
import { EASE_IN_OUT, EASE_OUT } from '@/components/Reveal'
import { entranceProps, useEntrance } from '@/lib/useEntrance'
import { AL, AW, CAP, S, T, TB, TRACK, headBase, headMidOf, rowBase, tbBase, type BlockG, type RowG, type TitleBlockG } from './geometry'
import css from './schematic.module.css'

// ---------------------------------------------------------------------------
// Entrance, once, in about 0.8s (seconds, real time; founder: "very fast",
// 1.8s before): the engine fills, the trunks draw outward from the ports, the
// rails draw, each group's rows fade in top to bottom (the cascade held to
// rowSpan, so a long group lands with the short ones), then the dimension line
// draws from the centre outward and the title block lands.
// ---------------------------------------------------------------------------

export const TL = {
  engine: 0,
  engineT: 0.2,
  engineText: 0.08,
  ports: 0.08,
  trunk: 0.14,
  trunkT: 0.14,
  heads: 0.2,
  rail: 0.26,
  railT: 0.1,
  rows: 0.3,
  /** Row to row, at most; a group's whole cascade is held to rowSpan */
  rowStep: 0.02,
  rowSpan: 0.1,
  rowT: 0.18,
  ext: 0.46,
  dim: 0.5,
  dimT: 0.2,
  label: 0.54,
  tb: 0.6,
  tbT: 0.2,
} as const

type C = { d: number; t?: number }

export const fade: Variants = {
  hidden: { opacity: 0 },
  show: ({ d, t = 0.18 }: C) => ({ opacity: 1, transition: { delay: d, duration: t, ease: EASE_OUT } }),
}

export const draw: Variants = {
  hidden: { pathLength: 0, opacity: 0 },
  show: ({ d, t = 0.12 }: C) => ({
    pathLength: 1,
    opacity: 1,
    transition: { pathLength: { delay: d, duration: t, ease: 'linear' }, opacity: { delay: d, duration: 0.01 } },
  }),
}

export const drawEased: Variants = {
  hidden: draw.hidden,
  show: ({ d, t = 0.2 }: C) => ({
    pathLength: 1,
    opacity: 1,
    transition: { pathLength: { delay: d, duration: t, ease: EASE_IN_OUT }, opacity: { delay: d, duration: 0.01 } },
  }),
}

// ---------------------------------------------------------------------------
// Shell: measured width, play state (lib/useEntrance, shared with
// PlatformDiagram), the pending/live swap
// ---------------------------------------------------------------------------

const KEEP_SERVER_MARKUP = { __html: '' }

export function useSchematic(defaultW: number) {
  const outer = useRef<HTMLDivElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const [W, setW] = useState(defaultW)
  const { mode, ready, reduced, controls, relayout } = useEntrance(outer, box)

  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    let last = 0
    const measure = () => {
      const w = Math.round(el.getBoundingClientRect().width)
      if (w === last) return
      if (last) relayout()
      last = w
      setW(w)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [relayout])

  return { outer, box, W, mode, ready, reduced, controls }
}

export type SchematicState = ReturnType<typeof useSchematic>

export function Shell({
  s,
  svgProps,
  closing,
  children,
}: {
  s: SchematicState
  svgProps: Record<string, unknown>
  /** The closing line, in HTML under (or beside) the drawing; it lands with the title block */
  closing: { text: string; className: string; style?: CSSProperties }
  children: ReactNode
}) {
  const { outer, box, mode, ready, controls } = s
  const e = entranceProps(mode, controls)
  return (
    <div ref={outer} className="relative bg-white">
      <div ref={box} className={`relative ${ready ? '' : JS_PENDING}`}>
        <JsPendingStyle />
        {mode === 'pending' ? (
          <svg {...svgProps} dangerouslySetInnerHTML={KEEP_SERVER_MARKUP} suppressHydrationWarning />
        ) : (
          <m.svg key={e.key} {...svgProps} initial={e.initial} animate={e.animate}>
            {children}
          </m.svg>
        )}
        <m.p
          key={`closing-${e.key}`}
          className={closing.className}
          style={closing.style}
          variants={fade}
          custom={{ d: TL.tb, t: TL.tbT }}
          initial={e.initial}
          animate={e.animate}
        >
          {closing.text}
        </m.p>
      </div>
    </div>
  )
}

export function svgPropsFor(W: number, H: number, label: string) {
  return {
    role: 'group',
    'aria-label': label,
    width: W,
    height: H,
    viewBox: `0 0 ${W} ${H}`,
    // The height is fixed by the data; before hydration the server's drawing sits at its own size
    preserveAspectRatio: 'xMidYMin meet',
    className: `block w-full ${css.svg}`,
    fill: 'none',
  } as const
}

// ---------------------------------------------------------------------------
// Group hover and focus
// ---------------------------------------------------------------------------

/**
 * The active group: under a fine pointer (touch is ignored), or holding
 * keyboard focus; the pointer wins. The travelling dash is mounted only while
 * its group is active, so it plays once on every activation.
 */
export function useActiveGroup() {
  const [hover, setHover] = useState<string | null>(null)
  const [focus, setFocus] = useState<string | null>(null)
  const active = hover ?? focus

  const handlers = useCallback(
    (tag: string) => ({
      onPointerEnter: (e: PointerEvent) => {
        if (e.pointerType !== 'touch') setHover(tag)
      },
      onPointerLeave: () => setHover((h) => (h === tag ? null : h)),
      onFocus: (e: FocusEvent<SVGGElement>) => {
        // keyboard focus only; a click that focuses the group is already a hover
        if (e.currentTarget.matches(':focus-visible')) setFocus(tag)
      },
      onBlur: () => setFocus((f) => (f === tag ? null : f)),
    }),
    [],
  )
  return { active, handlers }
}

// ---------------------------------------------------------------------------
// Primitives
// ---------------------------------------------------------------------------

/** Filled arrowheads, tip at x, on the hairline of pixel row `row` */
export const arrowRight = (x: number, row: number) => `M${x} ${row + 0.5}L${x - AL} ${row + 0.5 - AW}V${row + 0.5 + AW}Z`
export const arrowLeft = (x: number, row: number) => `M${x} ${row + 0.5}L${x + AL} ${row + 0.5 - AW}V${row + 0.5 + AW}Z`

/** Outline with the top-right chamfer, stroked on half pixels inside [x0, x1) by [y0, y1) */
export function chamferPath(x0: number, y0: number, x1: number, y1: number, c: number) {
  const l = x0 + 0.5
  const t = y0 + 0.5
  const r = x1 - 0.5
  const b = y1 - 0.5
  return `M${l} ${t}H${r - c}L${r} ${t + c}V${b}H${l}Z`
}

const sq = (cx: number, cy: number, size: number) => ({ x: cx - (size - 1) / 2, y: cy - (size - 1) / 2, width: size, height: size })

/** A 5px filled square centred on pixel (cx, cy): terminals and junctions */
export const dot = (cx: number, cy: number) => sq(cx, cy, S.term)

// Text styles by role (sizes in geometry.ts T). Capitals are tracked 0.08em,
// as t-label; a single letter is not, so a centred or end-anchored letter sits
// exactly on its anchor (SVG adds the tracking after the last letter too).

/** System names */
const nameStyle = { fontSize: T.name, fontWeight: 400 } as const
/** Group titles, weight 600 */
const groupStyle = (fs: number) => ({ fontSize: fs, fontWeight: 600, letterSpacing: fs * TRACK }) as const
/** A tag or port letter, weight 600 */
export const letterStyle = (fs: number) => ({ fontSize: fs, fontWeight: 600 }) as const
/** The engine's title, weight 600 */
const titleStyle = { fontSize: T.title, fontWeight: 600, letterSpacing: T.title * TRACK } as const
/** The dimension label and the title block, weight 500 */
export const noteStyle = { fontSize: T.note, fontWeight: 500, letterSpacing: T.note * TRACK } as const

/**
 * The link from a group's rail to the engine side: a trunk on pixel row `y`
 * from `a` (the engine side: a port's outer edge, or just inside the bus) to
 * `b` (the group's rail). Every end is either an arrowhead or a junction dot:
 * in, a tip at the engine end; out, a tip at the rail; both, one each way.
 */
export type Link = {
  y: number
  a: number
  b: number
  /** junction dot at the engine end when no arrowhead lands there (the bus, stacked only) */
  busX?: number
  /** the dash's path, from the group's rail to the engine */
  dashPath: string
  dashLen: number
}

function tipTowards(x: number, from: number, row: number) {
  return x > from ? arrowRight(x, row) : arrowLeft(x, row)
}

/**
 * A system's logo: its mark cut from the shared sprite by a nested viewport.
 * Decorative; the name beside it is the text.
 */
function Logo({ mark, x, y }: NonNullable<RowG['logo']>) {
  return (
    <svg x={x} y={y} width={mark.w} height={mark.h} viewBox={`0 ${mark.y} ${mark.w} ${mark.h}`} aria-hidden="true">
      <image href={mark.src} width={mark.sheetW} height={mark.sheetH} />
    </svg>
  )
}

export function GroupView({
  b,
  link,
  active,
  dim,
  reduced,
  handlers,
  offset = 0,
}: {
  b: BlockG
  link: Link
  active: boolean
  dim: boolean
  reduced: boolean
  handlers: ReturnType<ReturnType<typeof useActiveGroup>['handlers']>
  /** Seconds added to this group's entrance (stacked: when the bus reaches it) */
  offset?: number
}) {
  const { group, rows, x0, x1, top, bottom, rail, railTop, railBottom, mid } = b
  const dir = group.direction
  const inMark = dir !== 'out'
  const outMark = dir !== 'in'
  // Bounds of the block with its terminals' leads and rail
  const bx0 = Math.min(x0, rail - 2)
  const bx1 = Math.max(x1, rail + 3)
  const tagCx = x0 + (S.tag - 1) / 2
  const headMid = headMidOf(top)
  const headY = top + headBase(b.headFs)
  // Top to bottom, the whole cascade within rowSpan however long the group
  const rowStep = Math.min(TL.rowStep, TL.rowSpan / Math.max(1, rows.length - 1))
  return (
    <g
      tabIndex={0}
      role="group"
      aria-label={group.label}
      className={`${css.group} ${active ? css.active : ''} ${dim ? css.dim : ''}`}
      {...handlers}
    >
      <rect className={css.hit} x={bx0 - 6} y={top - 6} width={bx1 - bx0 + 12} height={bottom - top + 12} />

      {/* Header: tag square, group name, on a strong hairline */}
      <m.g variants={fade} custom={{ d: TL.heads + offset }}>
        <rect x={x0 + 0.5} y={headMid - (S.tag - 1) / 2 + 0.5} width={S.tag - 1} height={S.tag - 1} className="stroke-ink" />
        <text x={tagCx + 0.5} y={headY} textAnchor="middle" className="fill-ink font-mono" style={letterStyle(b.headFs)}>
          {group.tag}
        </text>
        <text x={b.headX} y={headY} className="fill-ink font-mono" style={groupStyle(b.headFs)}>
          {b.headLines.length === 1
            ? b.headLines[0]
            : b.headLines.map((line, i) => (
                <tspan key={i} x={b.headX} y={headY + i * S.line}>
                  {line}
                </tspan>
              ))}
        </text>
        <path d={`M${x0} ${top + b.headH - 0.5}H${x1}`} className="stroke-line-strong" />
      </m.g>

      {/* Rows, top to bottom */}
      {rows.map((r, k) => {
        const lead = b.facing === 'end' ? `M${x1} ${r.c + 0.5}H${rail}` : `M${rail + 1} ${r.c + 0.5}H${x0}`
        return (
          <m.g key={r.name} className={css.row} variants={fade} custom={{ d: TL.rows + offset + k * rowStep, t: TL.rowT }}>
            <rect className={css.hit} x={bx0} y={r.y} width={bx1 - bx0} height={r.h} />
            <text className="fill-ink font-mono" style={nameStyle}>
              {r.lines.map((line, i) => (
                <tspan key={i} x={b.textX} y={r.y + rowBase + i * S.line}>
                  {line}
                </tspan>
              ))}
            </text>
            {r.logo && <Logo {...r.logo} />}
            <path d={`M${x0} ${r.y + r.h - 0.5}H${x1}`} className="stroke-line" />
            <path d={lead} className={css.lead} />
            <rect {...dot(b.termX + 2, r.c)} className={css.term} />
          </m.g>
        )
      })}

      {/* Rail, drawn from its midpoint outward */}
      <g className={css.wire}>
        <m.path d={`M${rail + 0.5} ${mid + 1}V${railTop}`} variants={draw} custom={{ d: TL.rail + offset, t: TL.railT }} />
        <m.path d={`M${rail + 0.5} ${mid}V${railBottom + 1}`} variants={draw} custom={{ d: TL.rail + offset, t: TL.railT }} />
      </g>

      {/* Trunk, drawn outward from the engine side */}
      <m.path d={`M${link.a} ${link.y + 0.5}H${link.b}`} className={css.wire} variants={draw} custom={{ d: TL.trunk + offset, t: TL.trunkT }} />
      <m.g variants={fade} custom={{ d: TL.trunk + offset + TL.trunkT - 0.03, t: 0.08 }} className={css.solid}>
        {inMark ? (
          <path d={tipTowards(link.a, link.b, link.y)} />
        ) : link.busX !== undefined ? (
          <rect {...dot(link.busX, link.y)} />
        ) : null}
        {outMark ? <path d={tipTowards(link.b, link.a, link.y)} /> : <rect {...dot(rail, link.y)} />}
      </m.g>

      {active && !reduced ? <Dash link={link} dir={dir} /> : null}

      {/* Focus ring, 2px, outside the block */}
      <rect
        className={css.ring}
        x={bx0 - 6}
        y={top - 6}
        width={bx1 - bx0 + 12}
        height={bottom - top + 11}
        strokeWidth={2}
        aria-hidden
      />
    </g>
  )
}

/**
 * A short dash that travels once along the link in the direction the data
 * moves: in, from the rail to the engine; out, back; both, in and then out.
 * Drawn on the stroke (pathOffset), so only stroke drawing animates.
 */
function Dash({ link, dir }: { link: Link; dir: 'in' | 'out' | 'both' }) {
  const D = 12
  const frac = Math.min(0.5, D / link.dashLen)
  const end = 1 - frac
  const leg = Math.min(0.9, Math.max(0.32, link.dashLen / 700))
  const offsets = dir === 'in' ? [0, end] : dir === 'out' ? [end, 0] : [0, end, 0]
  const duration = dir === 'both' ? 2 * leg : leg
  return (
    <m.path
      d={link.dashPath}
      stroke="var(--blue-signal)"
      strokeWidth={3}
      initial={{ pathLength: frac, pathOffset: offsets[0], opacity: 0 }}
      animate={{
        pathOffset: offsets,
        opacity: dir === 'both' ? [0, 1, 1, 1, 0] : [0, 1, 1, 0],
      }}
      transition={{ duration, ease: 'linear', opacity: { duration, times: dir === 'both' ? [0, 0.06, 0.5, 0.94, 1] : [0, 0.1, 0.88, 1] } }}
      aria-hidden
    />
  )
}

/**
 * The engine's title, in white mono capitals, top-left: (x, y) is the top-left
 * of the first line's capitals. The lines come already wrapped to the block.
 */
export function EngineTitle({ lines, x, y }: { lines: readonly string[]; x: number; y: number }) {
  const first = y + Math.round(CAP * T.title)
  return (
    <m.g variants={fade} custom={{ d: TL.engineText, t: TL.engineT }}>
      <text className="fill-white font-mono" style={titleStyle}>
        {lines.map((line, i) => (
          <tspan key={i} x={x} y={first + i * S.titleLead}>
            {line}
          </tspan>
        ))}
      </text>
    </m.g>
  )
}

/** A 7px white port square centred on pixel (cx, cy), straddling the engine's edge */
export function PortSquare({ cx, cy, active = false }: { cx: number; cy: number; active?: boolean }) {
  const r = sq(cx, cy, S.port)
  return (
    <rect
      x={r.x + 0.5}
      y={r.y + 0.5}
      width={S.port - 1}
      height={S.port - 1}
      className={`fill-white ${css.wire} ${active ? css.on : ''}`}
    />
  )
}

/** Three hairline rows in mono, bottom-right */
export function TitleBlockView({ tb }: { tb: TitleBlockG }) {
  const { x, y, w, rows } = tb
  const right = x + w
  const bottom = y + rows.length * TB.row
  return (
    <m.g variants={fade} custom={{ d: TL.tb, t: TL.tbT }}>
      <rect x={x} y={y} width={w} height={bottom - y + 1} className="fill-white" />
      <path d={`M${x + 0.5} ${y + 0.5}H${right - 0.5}V${bottom + 0.5}H${x + 0.5}Z`} className="stroke-line-strong" />
      {rows.slice(1).map((_, i) => (
        <path key={i} d={`M${x + 1} ${y + (i + 1) * TB.row + 0.5}H${right - 1}`} className="stroke-line" />
      ))}
      {rows.map((row, i) => (
        <text
          key={row}
          x={x + TB.pad}
          y={y + tbBase(i)}
          className={`font-mono ${i === 0 ? 'fill-ink' : 'fill-ink-muted'}`}
          style={noteStyle}
        >
          {row.toUpperCase()}
        </text>
      ))}
    </m.g>
  )
}
