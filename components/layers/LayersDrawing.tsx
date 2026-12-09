'use client'

import {
  animate,
  m,
  useMotionValue,
  useTransform,
  type MotionValue,
  type TargetAndTransition,
  type Transition,
  type Variants,
} from 'motion/react'
import { Fragment, memo, useEffect, useId, useMemo, useRef, type CSSProperties, type ReactNode } from 'react'
import { EASE_IN_OUT, EASE_OUT } from '@/components/Reveal'
import { site } from '@/content/site'
import { imageSet } from '@/lib/images'
import css from './drawing.module.css'
import * as G from './geometry'

/**
 * hidden: contents not drawn (a plane above the active one, or not yet in view)
 * active: drawn in full, outline solid in --blue-signal, slab hatched, lifted
 * past:   drawn, quieter (a plane below the active one)
 * shown:  drawn in full without an active accent (stacked layout)
 */
export type LayerState = 'hidden' | 'active' | 'past' | 'shown'

type Props = {
  /** One state per plane, index 0 is the data plane (bottom) */
  states: readonly LayerState[]
  /** Scrubbed vertical offset per plane, viewBox units (pinned and flow stages); omitted means fully separated */
  offsets?: readonly MotionValue<number>[]
  /** Opacity of second label lines, which only fit once the planes have separated */
  labelDetail?: MotionValue<number>
  /** Mobile: label column trimmed to layer numbers */
  compact?: boolean
  reduced?: boolean
  /** Seconds between planes drawing in when several draw at once (stacked layout) */
  cascade?: number
  className?: string
}

const L = site.layers
const PAST_OPACITY = 0.36
/** Indent of a label's second line: two mono numerals (0.68em each with tracking) plus the gap */
const NAME_INDENT = '2.26em'
/** Section hatching on an active plane's cut faces, viewBox units apart */
const HATCH_GAP = 4
/** The faint signal-blue body of the active plane */
const TINT = 0.045

const clamp01 = (n: number) => Math.min(1, Math.max(0, n))

/** Wrap a plane name into lines of at most 13 characters */
function wrap(text: string, max = 13): string[] {
  const lines: string[] = []
  for (const word of text.split(' ')) {
    const last = lines[lines.length - 1]
    if (last && last.length + 1 + word.length <= max) lines[lines.length - 1] = `${last} ${word}`
    else lines.push(word)
  }
  return lines
}

type Fn = (d: number) => TargetAndTransition
const onStates = (fn: Fn) => ({ active: fn, past: fn, shown: fn })

/** Variant sets for every kind of mark. `custom` on each element is its delay in seconds. */
function makeVariants(reduced: boolean) {
  const t = (delay: number, duration: number, ease: Transition['ease'] = EASE_IN_OUT): Transition =>
    reduced ? { duration: 0 } : { delay, duration, ease }
  const hide: Transition = reduced ? { duration: 0 } : { duration: 0.2, ease: 'linear' }
  const fadeIn = (delay: number, duration = 0.3): Transition =>
    reduced ? { duration: 0 } : { delay, duration, ease: 'linear' }
  const drawFor = (duration: number): Variants => ({
    hidden: { pathLength: 0, opacity: 0, transition: hide },
    ...onStates((d) => ({
      pathLength: 1,
      opacity: 1,
      transition: { pathLength: t(d, duration), opacity: fadeIn(d, 0.01) },
    })),
  })

  const draw = drawFor(0.5)
  const drawQuick = drawFor(0.3)
  const drawSlow = drawFor(0.8)
  const fade: Variants = {
    hidden: { opacity: 0, transition: hide },
    ...onStates((d) => ({ opacity: 1, transition: fadeIn(d) })),
  }
  /** Dots and nodes settle in from a little smaller (never larger: nothing overshoots) */
  const pop = (from: number, duration: number): Variants => ({
    hidden: { opacity: 0, scale: from, transition: hide },
    ...onStates((d) => ({ opacity: 1, scale: 1, transition: { scale: t(d, duration, EASE_OUT), opacity: fadeIn(d, duration * 0.6) } })),
  })
  /** Dashed leaders: scale along their length (dashes cannot use pathLength) */
  const drop: Variants = {
    hidden: { scaleY: 0, opacity: 0, transition: hide },
    ...onStates((d) => ({ scaleY: 1, opacity: 1, transition: { scaleY: t(d, 0.42), opacity: fadeIn(d, 0.01) } })),
  }
  const group: Variants = {
    hidden: { opacity: 1 },
    active: { opacity: 1, transition: { duration: reduced ? 0 : 0.4 } },
    past: { opacity: PAST_OPACITY, transition: { duration: reduced ? 0 : 0.4 } },
    shown: { opacity: 1 },
  }
  /** Traced in signal blue when the plane becomes active */
  const accent: Variants = {
    off: { opacity: 0, pathLength: 0, transition: { opacity: hide, pathLength: { delay: 0.2, duration: 0 } } },
    on: { opacity: 1, pathLength: 1, transition: { pathLength: t(0, 0.7), opacity: fadeIn(0, 0.01) } },
  }
  const accentFade: Variants = {
    off: { opacity: 0, transition: hide },
    on: { opacity: 1, transition: fadeIn(0, 0.25) },
  }
  /** The label's square fills once the leader has reached it */
  const accentLate: Variants = {
    off: { opacity: 0, transition: hide },
    on: { opacity: 1, transition: fadeIn(0.32, 0.15) },
  }
  /** The cut faces' hatching sweeps in from the left corner to the right */
  const sweep: Variants = {
    off: { scaleX: 0, transition: { delay: 0.25, duration: 0 } },
    on: { scaleX: 1, transition: t(0.1, 0.6) },
  }
  /** Data plane: a signal-blue line crosses the sheet once, back edge to front */
  const still = { opacity: 0, x: 0, y: 0, transition: { duration: 0 } }
  const scan: Variants = {
    hidden: still,
    past: still,
    shown: still,
    active: (d: number) =>
      reduced
        ? still
        : {
            x: [0, G.SCAN_STEP[0]],
            y: [0, G.SCAN_STEP[1]],
            opacity: [0, 1, 1, 0],
            transition: {
              x: { delay: d + 0.2, duration: 1.1, ease: EASE_IN_OUT },
              y: { delay: d + 0.2, duration: 1.1, ease: EASE_IN_OUT },
              opacity: { delay: d + 0.2, duration: 1.1, times: [0, 0.1, 0.85, 1], ease: 'linear' },
            },
          },
  }
  return {
    draw,
    drawQuick,
    drawSlow,
    fade,
    dot: pop(0.25, 0.3),
    node: pop(0.8, 0.35),
    drop,
    group,
    accent,
    accentFade,
    accentLate,
    sweep,
    scan,
  }
}

type V = ReturnType<typeof makeVariants>

/** Image file for the data plane: a mid-size width from the generated set */
function dataImageSrc(): string {
  const set = imageSet(L.dataDrawing)
  const first = set.srcSet[set.formats[0]]?.split(',')[0]?.trim().split(' ')[0]
  return first || set.src
}

const pct = (n: number) => `${n * 100}%`

/**
 * The exploded drawing. Each plane is drawn in its own SVG on its own layer,
 * stacked bottom to top, so the stack opens and the active plane lifts by
 * transform alone, with nothing repainted. Between the planes, the corner
 * alignment lines stretch with each gap.
 */
export function LayersDrawing({
  states,
  offsets,
  labelDetail,
  compact = false,
  reduced = false,
  cascade = 0,
  className = '',
}: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const v = useMemo(() => makeVariants(reduced), [reduced])
  const vbw = compact ? G.VBW_COMPACT : G.VBW

  // Keep hairlines at 1 screen pixel and text at a steady size however the
  // drawing is scaled. Written to CSS variables, so nothing re-renders.
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => {
      const w = entry.contentRect.width
      if (!w) return
      const k = vbw / w
      const kt = compact ? k : Math.min(k, 1.22)
      el.style.setProperty('--sw', `${k.toFixed(3)}px`)
      el.style.setProperty('--fs', `${(10 * kt).toFixed(2)}px`)
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [vbw, compact])

  // The active plane rises a little out of the stack, and settles back when it is left.
  const lift0 = useMotionValue(0)
  const lift1 = useMotionValue(0)
  const lift2 = useMotionValue(0)
  const lift3 = useMotionValue(0)
  const lifts = [lift0, lift1, lift2, lift3]
  const key = states.join()
  useEffect(() => {
    const controls = lifts.map((mv, i) => {
      const to = states[i] === 'active' && offsets ? -G.LIFT : 0
      return reduced ? (mv.set(to), null) : animate(mv, to, { duration: 0.7, ease: EASE_OUT })
    })
    return () => controls.forEach((c) => c?.stop())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, reduced, !!offsets])

  // The lift grows as the stack opens: while the planes sit together there is no room for it
  const zero = useMotionValue(0)
  const open = useTransform([offsets?.[0] ?? zero, offsets?.[3] ?? zero], ([a, b]: number[]) =>
    clamp01(1 - (b - a) / (3 * (G.SEP_MAX - G.SEP_MIN))),
  )
  const t0 = useTransform([offsets?.[0] ?? zero, lift0, open], ([a, b, o]: number[]) => a + b * o)
  const t1 = useTransform([offsets?.[1] ?? zero, lift1, open], ([a, b, o]: number[]) => a + b * o)
  const t2 = useTransform([offsets?.[2] ?? zero, lift2, open], ([a, b, o]: number[]) => a + b * o)
  const t3 = useTransform([offsets?.[3] ?? zero, lift3, open], ([a, b, o]: number[]) => a + b * o)
  const totals = [t0, t1, t2, t3]
  const y0 = useTransform(t0, (n) => pct(n / G.VBH))
  const y1 = useTransform(t1, (n) => pct(n / G.VBH))
  const y2 = useTransform(t2, (n) => pct(n / G.VBH))
  const y3 = useTransform(t3, (n) => pct(n / G.VBH))
  const ys = [y0, y1, y2, y3]

  const src = useMemo(dataImageSrc, [])
  const delayFor = (i: number) => (states.filter((s) => s !== 'hidden').length > 1 ? i * cascade : 0)
  const moving = !!offsets

  const svgStyle: CSSProperties = {
    strokeWidth: 'var(--sw, 1px)',
    fontSize: 'var(--fs, 10px)',
    fontFamily: 'var(--font-mono)',
    letterSpacing: '0.08em',
  }

  const contents = (i: number): ReactNode => {
    const pulse = states[i] === 'active' && !reduced
    switch (i) {
      case 0:
        return <DataPlane v={v} src={src} d={delayFor(0)} />
      case 1:
        return <SemanticPlane v={v} d={delayFor(1)} compact={compact} />
      case 2:
        return <AgentsPlane v={v} d={delayFor(2)} pulse={pulse} />
      default:
        return <ValuePlane v={v} d={delayFor(3)} compact={compact} state={states[3]} pulse={pulse} />
    }
  }

  return (
    <div
      ref={ref}
      role="img"
      aria-label={L.drawingLabel}
      className={`relative w-full text-ink ${className}`}
      style={{ aspectRatio: `${vbw} / ${G.VBH}` }}
    >
      {/* Planes bottom to top, so higher planes sit over lower ones */}
      {G.PLANE_IDS.map((i) => (
        <Fragment key={i}>
          {i > 0 ? <AlignLines upper={i} totals={totals} vbw={vbw} moving={moving} /> : null}
          <m.div className={css.plane} style={{ y: ys[i], willChange: moving ? 'transform' : undefined }}>
            <svg viewBox={`0 0 ${vbw} ${G.VBH}`} aria-hidden style={svgStyle}>
              <Plane i={i} uid={uid} state={states[i]} detail={labelDetail} open={compact ? open : undefined} v={v} compact={compact}>
                {contents(i)}
              </Plane>
            </svg>
          </m.div>
        </Fragment>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------------
   Alignment lines between plane `upper` and the one beneath it
   ------------------------------------------------------------------------ */

function AlignLines({
  upper,
  totals,
  vbw,
  moving,
}: {
  upper: number
  totals: MotionValue<number>[]
  vbw: number
  moving: boolean
}) {
  const lower = totals[upper - 1]
  const top = totals[upper]
  // The gap between the two planes' surfaces, from their offsets
  const gap = useTransform([lower, top], ([lo, up]: number[]) => G.SEP_MAX + lo - up)
  const front = G.SEP_MAX - G.SLAB
  const scaleFront = useTransform(gap, (g) => Math.max(0, (g - G.SLAB) / front))
  const scaleBack = useTransform(gap, (g) => Math.max(0, g / G.SEP_MAX))
  // Hidden while the planes sit together; they appear as the gap opens
  const opacity = useTransform(gap, (g) => clamp01((g - G.SEP_MIN - 6) / 24))
  const yFront = useTransform(top, (n) => pct(n / front))
  const yBack = useTransform(top, (n) => pct(n / G.SEP_MAX))
  const base = G.planeBaseY(upper)
  return (
    <>
      {G.ALIGN.map((a, k) => {
        const len = a.back ? G.SEP_MAX : front
        return (
          <m.span
            key={k}
            aria-hidden
            className={`${css.align} ${a.back ? css.alignBack : ''}`}
            style={{
              left: pct(a.x / vbw),
              top: pct((base + a.y) / G.VBH),
              height: pct(len / G.VBH),
              originY: 0,
              y: a.back ? yBack : yFront,
              scaleY: a.back ? scaleBack : scaleFront,
              opacity,
              willChange: moving ? 'transform, opacity' : undefined,
            }}
          />
        )
      })}
    </>
  )
}

/* ------------------------------------------------------------------------
   One plane: a thin slab, its dashed outline, contents, active accent and label
   ------------------------------------------------------------------------ */

function Plane({
  i,
  uid,
  state,
  detail,
  open,
  v,
  compact,
  children,
}: {
  i: number
  uid: string
  state: LayerState
  detail?: MotionValue<number>
  /** Compact only: how far the stack has opened (0 to 1); the other planes' numbers show as it does */
  open?: MotionValue<number>
  v: V
  compact: boolean
  children: ReactNode
}) {
  const layer = L.layers[i]
  const on = state === 'active' ? 'on' : 'off'
  const [tx, ty] = G.PLANE_TR
  const lit = state === 'active' || state === 'shown'
  const edge = state === 'hidden' ? 0.38 : 0.5
  // Phones: stacked, the planes' numbers would sit on top of one another, so only the active one shows
  const fallback = useMotionValue(1)
  const numberOpacity = useTransform(open ?? fallback, (o) => (state === 'active' ? 1 : clamp01((o - 0.25) / 0.35)))
  const hatch = `${uid}h${i}`
  const clip = `${uid}c${i}`
  const B = G.SLAB_BOX
  return (
    <g transform={`translate(0 ${G.planeBaseY(i)})`}>
      <defs>
        {/* section hatching at 45 degrees, as on the headline's band */}
        <pattern id={hatch} patternUnits="userSpaceOnUse" width={HATCH_GAP} height={HATCH_GAP} patternTransform="rotate(45)">
          <line x1={0} y1={0} x2={0} y2={HATCH_GAP} stroke="var(--blue-signal)" />
        </pattern>
        <clipPath id={clip}>
          <m.rect
            x={B.x}
            y={B.y}
            width={B.w}
            height={B.h}
            style={{ originX: 0, transformBox: 'fill-box' }}
            initial="off"
            animate={on}
            variants={v.sweep}
          />
        </clipPath>
      </defs>

      {/* active: the slab's side faces read as cut, solid and hatched in signal blue,
          swept in from the left corner; otherwise the planes are glass, edges only */}
      <m.g initial="off" animate={on} variants={v.accentFade} clipPath={`url(#${clip})`}>
        <path d={G.SLAB_FACES} fill="var(--white)" />
        <path d={G.SLAB_FACES} fill={`url(#${hatch})`} />
      </m.g>
      <path d={G.SLAB_BOTTOM} fill="none" stroke="currentColor" strokeOpacity={edge} strokeDasharray="3 3" />
      <path d={G.SLAB_UPRIGHTS} fill="none" stroke="currentColor" strokeOpacity={edge} />

      {/* active: a faint signal-blue body on the plane */}
      <m.path
        d={G.PLANE_OUTLINE}
        fill="var(--blue-signal)"
        fillOpacity={TINT}
        stroke="none"
        initial="off"
        animate={on}
        variants={v.accentFade}
      />
      {/* outline, always present, dashed */}
      <path d={G.PLANE_OUTLINE} fill="none" stroke="currentColor" strokeOpacity={edge} strokeDasharray="3 3" />

      <m.g initial="hidden" animate={state} variants={v.group}>
        {children}
      </m.g>

      {/* active plane: solid outline traced in signal blue, then the slab's edges */}
      <g className="text-blue-signal">
        <m.path d={G.PLANE_OUTLINE} fill="none" stroke="currentColor" initial="off" animate={on} variants={v.accent} />
        <m.path
          d={G.SLAB_BOTTOM + G.SLAB_UPRIGHTS}
          fill="none"
          stroke="currentColor"
          initial="off"
          animate={on}
          variants={v.accentLate}
        />
      </g>

      {/* label at the right on a horizontal leader ending in a 5px square */}
      <g>
        <line x1={tx + 6} y1={ty} x2={G.LABEL_X} y2={ty} stroke="currentColor" strokeOpacity={0.45} />
        <rect x={G.LABEL_X - 2.5} y={ty - 2.5} width={5} height={5} fill="currentColor" className="text-ink-muted" />
        <g className="text-blue-signal">
          <m.line
            x1={tx + 6}
            y1={ty}
            x2={G.LABEL_X}
            y2={ty}
            stroke="currentColor"
            initial="off"
            animate={on}
            variants={v.accent}
          />
          <m.rect
            x={G.LABEL_X - 2.5}
            y={ty - 2.5}
            width={5}
            height={5}
            fill="currentColor"
            initial="off"
            animate={on}
            variants={v.accentLate}
          />
        </g>
        <m.text
          x={G.LABEL_TEXT_X}
          y={ty}
          dy="0.35em"
          fill="currentColor"
          className={lit ? 'text-ink' : 'text-ink-muted'}
          style={{ textTransform: 'uppercase', fontVariantNumeric: 'tabular-nums', opacity: open ? numberOpacity : 1 }}
        >
          <tspan fontWeight={500}>{layer.number}</tspan>
          {compact
            ? null
            : wrap(layer.planeLabel).map((line, j) =>
                j === 0 ? (
                  <tspan key={j} dx="0.9em" fontWeight={state === 'active' ? 500 : 400}>
                    {line}
                  </tspan>
                ) : (
                  <m.tspan
                    key={j}
                    x={G.LABEL_TEXT_X}
                    dx={NAME_INDENT}
                    dy="1.35em"
                    fontWeight={state === 'active' ? 500 : 400}
                    style={{ opacity: detail ?? 1 }}
                  >
                    {line}
                  </m.tspan>
                ),
              )}
        </m.text>
      </g>
    </g>
  )
}

/** One-off signal-blue dashes along a set of paths, the way the data moves */
function Pulses({ paths, on, delay, step, dur }: { paths: string[]; on: boolean; delay: number; step: number; dur: number }) {
  return (
    <g aria-hidden>
      {paths.map((d, i) => (
        <path
          key={i}
          d={d}
          pathLength={1}
          className={`${css.pulse} ${on ? css.pulseOn : ''}`}
          style={{ '--delay': `${(delay + i * step).toFixed(3)}s`, '--dur': `${dur}s` } as CSSProperties}
        />
      ))}
    </g>
  )
}

/* ------------------------------------------------------------------------
   01 Data: the flange assembly drawing mapped onto the plane
   ------------------------------------------------------------------------ */

// Plane contents are memoised on their variants and delay, so a change that does
// not touch them (the label column trimmed for phones after hydration, another
// plane's state) does not re-render a few hundred animated marks.
const DataPlane = memo(function DataPlane({ v, src, d }: { v: V; src: string; d: number }) {
  return (
    <g>
      <g transform={`matrix(${G.IMAGE_MATRIX})`}>
        <m.image
          data-reveal
          href={src}
          x={0}
          y={0}
          width={1}
          height={1}
          preserveAspectRatio="none"
          style={{ filter: 'grayscale(1)' }}
          variants={v.fade}
          custom={d + 0.1}
        />
      </g>
      <m.path data-draw d={G.PLANE_OUTLINE} fill="none" stroke="currentColor" variants={v.draw} custom={d} />
      {/* reading the sheet: one signal-blue line crosses it, back edge to front */}
      <m.path aria-hidden d={G.SCAN_LINE} fill="none" stroke="var(--blue-signal)" variants={v.scan} custom={d} />
    </g>
  )
})

/* ------------------------------------------------------------------------
   02 Read and connect: marks directly above the features they were read
   from, tied down by vertical dashed leaders, plus the dot matrix
   ------------------------------------------------------------------------ */

function SemanticPlane({ v, d, compact }: { v: V; d: number; compact: boolean }) {
  return (
    <g>
      <SemanticMarks v={v} d={d} />
      {compact ? null : (
        <g fill="currentColor" className="text-ink-muted" style={{ fontSize: 'calc(var(--fs, 10px) * 0.8)' }}>
          {G.MARKS.map((mk, i) => {
            const [x, y] = mk.anchors[0]
            return (
              <m.text
                data-reveal
                key={mk.id}
                x={x + mk.tag.x}
                y={y + mk.tag.y}
                textAnchor={mk.tag.end ? 'end' : 'start'}
                variants={v.fade}
                custom={d + 0.32 + i * 0.035}
              >
                {mk.id}
              </m.text>
            )
          })}
        </g>
      )}
      <SemanticMatrix v={v} d={d} />
    </g>
  )
}

const SemanticMarks = memo(function SemanticMarks({ v, d }: { v: V; d: number }) {
  let n = 0
  return (
    <>
      {/* leaders drop from each mark to its feature on the drawing */}
      <g stroke="currentColor" strokeOpacity={0.55} strokeDasharray="2 2.5">
        {G.MARKS.flatMap((mk) =>
          mk.anchors.map(([x, y], j) => (
            <m.line
              data-reveal
              key={`${mk.id}-${j}`}
              x1={x}
              y1={y}
              x2={x}
              y2={y + G.SEP_MAX}
              style={{ originY: 0, transformBox: 'fill-box' }}
              variants={v.drop}
              custom={d + 0.3 + (n++ % 17) * 0.022}
            />
          )),
        )}
      </g>
      {/* feet of the leaders, on the drawing: each lands as its leader arrives */}
      <g fill="currentColor">
        {G.MARKS.flatMap((mk, i) =>
          mk.anchors.map(([x, y], j) => (
            <m.circle
              data-reveal
              key={`${mk.id}-f${j}`}
              cx={x}
              cy={y + G.SEP_MAX}
              r={1.5}
              style={{ transformBox: 'fill-box', originX: 0.5, originY: 0.5 }}
              variants={v.dot}
              custom={d + 0.62 + i * 0.022}
            />
          )),
        )}
      </g>

      {/* the marks */}
      <g fill="none" stroke="currentColor">
        {G.MARKS.map((mk, i) =>
          mk.d ? <m.path data-draw key={mk.id} d={mk.d} variants={v.draw} custom={d + 0.12 + i * 0.035} /> : null,
        )}
        {G.MARKS.flatMap((mk, i) =>
          mk.crosses.map(([x, y], j) => (
            <m.path
              data-draw
              key={`${mk.id}-x${j}`}
              d={`M${x - 3.5} ${y}h7M${x} ${y - 3.5}v7`}
              variants={v.drawQuick}
              custom={d + 0.12 + i * 0.035 + j * 0.03}
            />
          )),
        )}
      </g>
      {/* anchor points on the marks */}
      <g fill="currentColor">
        {G.MARKS.flatMap((mk, i) =>
          mk.anchors.map(([x, y], j) => (
            <m.circle
              data-reveal
              key={`${mk.id}-a${j}`}
              cx={x}
              cy={y}
              r={1.5}
              style={{ transformBox: 'fill-box', originX: 0.5, originY: 0.5 }}
              variants={v.dot}
              custom={d + 0.16 + i * 0.035}
            />
          )),
        )}
      </g>
    </>
  )
})

const SemanticMatrix = memo(function SemanticMatrix({ v, d }: { v: V; d: number }) {
  return (
    <>
      {/* dot matrix: a column per extracted feature, a row per attribute */}
      <g stroke="currentColor" strokeOpacity={0.22} fill="none">
        {G.MATRIX_RULES.map((r, i) => (
          <m.path data-draw key={i} d={r} variants={v.drawSlow} custom={d + 0.34 + i * 0.03} />
        ))}
      </g>
      {/* the values fill in as a wave, feature by feature */}
      <g fill="currentColor">
        {G.MATRIX_DOTS.map((dot, i) => (
          <m.circle
            data-reveal
            key={i}
            cx={dot.x}
            cy={dot.y}
            r={dot.r}
            style={{ transformBox: 'fill-box', originX: 0.5, originY: 0.5 }}
            variants={v.dot}
            custom={d + 0.48 + dot.col * 0.03 + (i % G.MATRIX_ROWS) * 0.016}
          />
        ))}
      </g>
    </>
  )
})

/* ------------------------------------------------------------------------
   03 Agents: four nodes on a shared bus, with curved leaders down to the
   marks each one reads
   ------------------------------------------------------------------------ */

const LEADER_PATHS = G.AGENT_LEADERS.map((l) => l.d)

function AgentsPlane({ v, d, pulse }: { v: V; d: number; pulse: boolean }) {
  return (
    <g>
      <AgentsLinks v={v} d={d} />
      {/* each agent reads its marks: a dash runs down every leader */}
      <Pulses paths={LEADER_PATHS} on={pulse} delay={d + 1.05} step={0.035} dur={0.55} />
    </g>
  )
}

const AgentsLinks = memo(function AgentsLinks({ v, d }: { v: V; d: number }) {
  return (
    <>
      <g fill="none" stroke="currentColor" strokeOpacity={0.5}>
        {G.AGENT_LEADERS.map((l, i) => (
          <m.path data-draw key={i} d={l.d} variants={v.draw} custom={d + 0.55 + i * 0.03} />
        ))}
      </g>
      <g fill="none" stroke="currentColor">
        {G.AGENT_BUS.map((p, i) => (
          <m.path data-draw key={`b${i}`} d={p} variants={v.draw} custom={d + 0.18} />
        ))}
        {G.AGENT_STUBS.map((p, i) => (
          <m.path data-draw key={`s${i}`} d={p} variants={v.drawQuick} custom={d + 0.42 + i * 0.04} />
        ))}
      </g>
      <g fill="currentColor">
        {G.AGENT_JUNCTIONS.map(([x, y], i) => (
          <m.circle
            data-reveal
            key={i}
            cx={x}
            cy={y}
            r={1.6}
            style={{ transformBox: 'fill-box', originX: 0.5, originY: 0.5 }}
            variants={v.dot}
            custom={d + 0.4 + i * 0.04}
          />
        ))}
      </g>
      {G.AGENT_NODES.map((n, i) => (
        <m.g
          data-reveal
          key={n.id}
          style={{ transformBox: 'fill-box', originX: 0.5, originY: 0.5 }}
          variants={v.node}
          custom={d + i * 0.07}
        >
          <path d={n.d} fill="var(--white)" stroke="currentColor" />
          <circle cx={n.centre[0]} cy={n.centre[1]} r={1.6} fill="currentColor" />
          <text x={n.label[0]} y={n.label[1]} textAnchor="end" fill="currentColor" fontWeight={500}>
            {n.id}
          </text>
        </m.g>
      ))}
    </>
  )
})

/* ------------------------------------------------------------------------
   04 Value: fine lines from each agent bundling into four outcome terminals
   ------------------------------------------------------------------------ */

const FLOW_PATHS = G.VALUE_FLOWS.map((f) => f.d)

function ValuePlane({
  v,
  d,
  compact,
  state,
  pulse,
}: {
  v: V
  d: number
  compact: boolean
  state: LayerState
  pulse: boolean
}) {
  const lit = state === 'active' || state === 'shown'
  return (
    <g>
      <ValueLines v={v} d={d} />
      {/* every decision runs out to its outcome */}
      <Pulses paths={FLOW_PATHS} on={pulse} delay={d + 1.05} step={0.014} dur={0.7} />
      {compact ? null : (
        <g>
          {G.TERMINALS.map((t, i) => (
            <m.g data-reveal key={i} variants={v.fade} custom={d + 1 + i * 0.06}>
              <line
                x1={t.point[0] + 2}
                y1={t.point[1]}
                x2={G.LABEL_X - 6}
                y2={t.point[1]}
                stroke="currentColor"
                strokeOpacity={0.35}
              />
              <text
                x={G.LABEL_TEXT_X}
                y={t.point[1]}
                dy="0.35em"
                fill="currentColor"
                className={lit ? 'text-ink' : 'text-ink-muted'}
                style={{ textTransform: 'uppercase' }}
              >
                {L.outcomes[i]}
              </text>
            </m.g>
          ))}
        </g>
      )}
    </g>
  )
}

const ValueLines = memo(function ValueLines({ v, d }: { v: V; d: number }) {
  return (
    <>
      {/* leaders rise from each agent to where its lines start */}
      <g stroke="currentColor" strokeOpacity={0.55} strokeDasharray="2 2.5">
        {G.VALUE_SOURCES.map((s, i) => (
          <m.line
            data-reveal
            key={s.id}
            x1={s.point[0]}
            y1={s.point[1]}
            x2={s.point[0]}
            y2={s.point[1] + G.SEP_MAX}
            style={{ originY: 1, transformBox: 'fill-box' }}
            variants={v.drop}
            custom={d + i * 0.05}
          />
        ))}
      </g>
      <g fill="none" stroke="currentColor">
        {G.VALUE_SOURCES.map((s, i) => (
          <m.path data-draw key={s.id} d={s.d} variants={v.drawQuick} custom={d + 0.3 + i * 0.05} />
        ))}
      </g>
      <g fill="none" stroke="currentColor" strokeOpacity={0.42}>
        {G.VALUE_FLOWS.map((f) => (
          <m.path data-draw key={f.order} d={f.d} variants={v.drawSlow} custom={d + 0.35 + f.order * 0.012} />
        ))}
      </g>
      <g fill="none" stroke="currentColor">
        {G.TERMINALS.map((t, i) => (
          <m.path data-draw key={i} d={t.d} variants={v.draw} custom={d + 0.9 + i * 0.05} />
        ))}
      </g>
    </>
  )
})
