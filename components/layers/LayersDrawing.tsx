'use client'

import { m, type MotionValue, type TargetAndTransition, type Transition, type Variants } from 'motion/react'
import { memo, useEffect, useMemo, useRef, type ReactNode } from 'react'
import { EASE_IN_OUT } from '@/components/Reveal'
import { site } from '@/content/site'
import { imageSet } from '@/lib/images'
import * as G from './geometry'

/**
 * hidden: contents not drawn (a plane above the active one, or not yet in view)
 * active: drawn in full, outline solid in --blue-signal
 * past:   drawn, quieter (a plane below the active one)
 * shown:  drawn in full without an active accent (stacked layout)
 */
export type LayerState = 'hidden' | 'active' | 'past' | 'shown'

type Props = {
  /** One state per plane, index 0 is the data plane (bottom) */
  states: readonly LayerState[]
  /** Scrubbed vertical offset per plane (pinned stage only); omitted means fully separated */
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
  const t = (delay: number, duration: number): Transition =>
    reduced ? { duration: 0 } : { delay, duration, ease: EASE_IN_OUT }
  const hide: Transition = reduced ? { duration: 0 } : { duration: 0.2, ease: 'linear' }
  const fadeIn = (delay: number, duration = 0.3): Transition =>
    reduced ? { duration: 0 } : { delay, duration, ease: 'linear' }

  const draw: Variants = {
    hidden: { pathLength: 0, opacity: 0, transition: hide },
    ...onStates((d) => ({
      pathLength: 1,
      opacity: 1,
      transition: { pathLength: t(d, 0.6), opacity: fadeIn(d, 0.01) },
    })),
  }
  const drawSlow: Variants = {
    hidden: draw.hidden,
    ...onStates((d) => ({
      pathLength: 1,
      opacity: 1,
      transition: { pathLength: t(d, 0.8), opacity: fadeIn(d, 0.01) },
    })),
  }
  const fade: Variants = {
    hidden: { opacity: 0, transition: hide },
    ...onStates((d) => ({ opacity: 1, transition: fadeIn(d) })),
  }
  /** Dashed leaders: scale along their length (dashes cannot use pathLength) */
  const drop: Variants = {
    hidden: { scaleY: 0, opacity: 0, transition: hide },
    ...onStates((d) => ({ scaleY: 1, opacity: 1, transition: { scaleY: t(d, 0.5), opacity: fadeIn(d, 0.01) } })),
  }
  const group: Variants = {
    hidden: { opacity: 1 },
    active: { opacity: 1, transition: { duration: reduced ? 0 : 0.4 } },
    past: { opacity: PAST_OPACITY, transition: { duration: reduced ? 0 : 0.4 } },
    shown: { opacity: 1 },
  }
  const accent: Variants = {
    off: { opacity: 0, pathLength: 0, transition: { opacity: hide, pathLength: { delay: 0.2, duration: 0 } } },
    on: { opacity: 1, pathLength: 1, transition: { pathLength: t(0, 0.7), opacity: fadeIn(0, 0.01) } },
  }
  const accentFade: Variants = {
    off: { opacity: 0, transition: hide },
    on: { opacity: 1, transition: fadeIn(0, 0.25) },
  }
  return { draw, drawSlow, fade, drop, group, accent, accentFade }
}

type V = ReturnType<typeof makeVariants>

/** Image file for the data plane: a mid-size width from the generated set */
function dataImageSrc(): string {
  const set = imageSet(L.dataDrawing)
  const first = set.srcSet[set.formats[0]]?.split(',')[0]?.trim().split(' ')[0]
  return first || set.src
}

export function LayersDrawing({
  states,
  offsets,
  labelDetail,
  compact = false,
  reduced = false,
  cascade = 0,
  className = '',
}: Props) {
  const ref = useRef<SVGSVGElement>(null)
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

  const src = useMemo(dataImageSrc, [])
  const delayFor = (i: number) => (states.filter((s) => s !== 'hidden').length > 1 ? i * cascade : 0)

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${vbw} ${G.VBH}`}
      role="img"
      aria-label={L.drawingLabel}
      className={`block h-auto w-full overflow-visible text-ink ${className}`}
      style={{
        strokeWidth: 'var(--sw, 1px)',
        fontSize: 'var(--fs, 10px)',
        fontFamily: 'var(--font-mono)',
        letterSpacing: '0.08em',
      }}
    >
      {/* Planes are drawn bottom to top so higher planes sit over lower ones */}
      <Plane i={0} state={states[0]} offset={offsets?.[0]} detail={labelDetail} v={v} compact={compact}>
        <DataPlane v={v} src={src} d={delayFor(0)} />
      </Plane>
      <Plane i={1} state={states[1]} offset={offsets?.[1]} detail={labelDetail} v={v} compact={compact}>
        <SemanticPlane v={v} d={delayFor(1)} compact={compact} />
      </Plane>
      <Plane i={2} state={states[2]} offset={offsets?.[2]} detail={labelDetail} v={v} compact={compact}>
        <AgentsPlane v={v} d={delayFor(2)} />
      </Plane>
      <Plane i={3} state={states[3]} offset={offsets?.[3]} detail={labelDetail} v={v} compact={compact}>
        <ValuePlane v={v} d={delayFor(3)} compact={compact} state={states[3]} />
      </Plane>
    </svg>
  )
}

/* ------------------------------------------------------------------------
   One plane: dashed outline, contents, active accent and the label
   ------------------------------------------------------------------------ */

function Plane({
  i,
  state,
  offset,
  detail,
  v,
  compact,
  children,
}: {
  i: number
  state: LayerState
  offset?: MotionValue<number>
  detail?: MotionValue<number>
  v: V
  compact: boolean
  children: ReactNode
}) {
  const layer = L.layers[i]
  const on = state === 'active' ? 'on' : 'off'
  const [tx, ty] = G.PLANE_TR
  const lit = state === 'active' || state === 'shown'
  return (
    <g transform={`translate(0 ${G.planeBaseY(i)})`}>
      <m.g style={{ y: offset ?? 0 }}>
        {/* outline, always present, dashed */}
        <path
          d={G.PLANE_OUTLINE}
          fill="none"
          stroke="currentColor"
          strokeOpacity={state === 'hidden' ? 0.38 : 0.5}
          strokeDasharray="3 3"
        />

        <m.g initial="hidden" animate={state} variants={v.group}>
          {children}
        </m.g>

        {/* active plane: solid outline traced in signal blue */}
        <m.path
          d={G.PLANE_OUTLINE}
          fill="none"
          stroke="currentColor"
          className="text-blue-signal"
          initial="off"
          animate={on}
          variants={v.accent}
        />

        {/* label at the right on a horizontal leader ending in a 5px square */}
        <g>
          <line x1={tx + 6} y1={ty} x2={G.LABEL_X} y2={ty} stroke="currentColor" strokeOpacity={0.45} />
          <rect x={G.LABEL_X - 2.5} y={ty - 2.5} width={5} height={5} fill="currentColor" className="text-ink-muted" />
          <m.g initial="off" animate={on} variants={v.accentFade} className="text-blue-signal">
            <line x1={tx + 6} y1={ty} x2={G.LABEL_X} y2={ty} stroke="currentColor" />
            <rect x={G.LABEL_X - 2.5} y={ty - 2.5} width={5} height={5} fill="currentColor" />
          </m.g>
          <text
            x={G.LABEL_TEXT_X}
            y={ty}
            dy="0.35em"
            fill="currentColor"
            className={lit ? 'text-ink' : 'text-ink-muted'}
            style={{ textTransform: 'uppercase', fontVariantNumeric: 'tabular-nums' }}
          >
            <tspan fontWeight={500}>{layer.number}</tspan>
            {compact
              ? null
              : wrap(layer.planeLabel).map((line, j) =>
                  j === 0 ? (
                    <tspan key={j} dx="0.9em">
                      {line}
                    </tspan>
                  ) : (
                    <m.tspan
                      key={j}
                      x={G.LABEL_TEXT_X}
                      dx={NAME_INDENT}
                      dy="1.35em"
                      style={{ opacity: detail ?? 1 }}
                    >
                      {line}
                    </m.tspan>
                  ),
                )}
          </text>
        </g>
      </m.g>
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
    </g>
  )
})

/* ------------------------------------------------------------------------
   02 Semantic understanding: marks directly above the features they were
   read from, tied down by vertical dashed leaders, plus the dot matrix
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
                custom={d + 0.3 + i * 0.04}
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
              custom={d + (n++ % 17) * 0.025}
            />
          )),
        )}
      </g>
      {/* feet of the leaders, on the drawing */}
      <g fill="currentColor">
        {G.MARKS.flatMap((mk, i) =>
          mk.anchors.map(([x, y], j) => (
            <m.circle
              data-reveal
              key={`${mk.id}-f${j}`}
              cx={x}
              cy={y + G.SEP_MAX}
              r={1.5}
              variants={v.fade}
              custom={d + 0.35 + i * 0.02}
            />
          )),
        )}
      </g>

      {/* the marks */}
      <g fill="none" stroke="currentColor">
        {G.MARKS.map((mk, i) =>
          mk.d ? (
            <m.path data-draw key={mk.id} d={mk.d} variants={v.draw} custom={d + 0.1 + i * 0.04} />
          ) : null,
        )}
        {G.MARKS.flatMap((mk, i) =>
          mk.crosses.map(([x, y], j) => (
            <m.path
              data-draw
              key={`${mk.id}-x${j}`}
              d={`M${x - 3.5} ${y}h7M${x} ${y - 3.5}v7`}
              variants={v.draw}
              custom={d + 0.1 + i * 0.04 + j * 0.03}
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
              variants={v.fade}
              custom={d + 0.1 + i * 0.04}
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
          <m.path data-draw key={i} d={r} variants={v.draw} custom={d + 0.3 + i * 0.03} />
        ))}
      </g>
      <g fill="currentColor">
        {G.MATRIX_DOTS.map((dot, i) => (
          <m.circle
            data-reveal
            key={i}
            cx={dot.x}
            cy={dot.y}
            r={dot.r}
            variants={v.fade}
            custom={d + 0.45 + dot.col * 0.035 + (i % G.MATRIX_ROWS) * 0.01}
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

const AgentsPlane = memo(function AgentsPlane({ v, d }: { v: V; d: number }) {
  return (
    <g>
      <g fill="none" stroke="currentColor" strokeOpacity={0.5}>
        {G.AGENT_LEADERS.map((l, i) => (
          <m.path data-draw key={i} d={l.d} variants={v.draw} custom={d + 0.35 + i * 0.03} />
        ))}
      </g>
      <g fill="none" stroke="currentColor">
        {G.AGENT_LINKS.map((p, i) => (
          <m.path data-draw key={i} d={p} variants={v.draw} custom={d + 0.15 + i * 0.05} />
        ))}
      </g>
      <g fill="currentColor">
        {G.AGENT_JUNCTIONS.map(([x, y], i) => (
          <m.circle data-reveal key={i} cx={x} cy={y} r={1.6} variants={v.fade} custom={d + 0.4 + i * 0.05} />
        ))}
      </g>
      {G.AGENT_NODES.map((n, i) => (
        <m.g data-reveal key={n.id} variants={v.fade} custom={d + i * 0.08}>
          <path d={n.d} fill="var(--white)" stroke="currentColor" />
          <circle cx={n.centre[0]} cy={n.centre[1]} r={1.6} fill="currentColor" />
          <text x={n.label[0]} y={n.label[1]} textAnchor="end" fill="currentColor" fontWeight={500}>
            {n.id}
          </text>
        </m.g>
      ))}
    </g>
  )
})

/* ------------------------------------------------------------------------
   04 Value: fine lines from each agent bundling into four outcome terminals
   ------------------------------------------------------------------------ */

function ValuePlane({ v, d, compact, state }: { v: V; d: number; compact: boolean; state: LayerState }) {
  const lit = state === 'active' || state === 'shown'
  return (
    <g>
      <ValueLines v={v} d={d} />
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
          <m.path data-draw key={s.id} d={s.d} variants={v.draw} custom={d + 0.3 + i * 0.05} />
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
