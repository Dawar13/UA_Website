'use client'

import { m, useInView, type Variants } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ChamferStroke } from '@/components/Chamfer'
import { GlowLayer } from '@/components/glow/GlowCells'
import { EASE_IN_OUT, EASE_OUT } from '@/components/Reveal'
import { site } from '@/content/site'
import { useReducedMotion } from '@/lib/useReducedMotion'
import { LAYOUTS, SCAN_FROM, SCAN_TO, TRIGGER, type Layout } from './geometry'

// The inspection view (05 / Machine vision): a line camera's view of the
// turned part on drawing-03. A scan line sweeps along the part; as it passes
// each checked feature a hairline dimension check draws in and its tag shows
// the nominal value and tolerance from the drawing, then a scratch on the hub
// is boxed and the part is held. Plays once 30% of the view is in sight and
// replays after it has left the viewport entirely. Transform, opacity and
// stroke-dashoffset only. Reduced motion and no JavaScript show the end state.

const I = site.vision.inspection

/**
 * Seconds: scan line fades in, sweeps the part, then the result is posted.
 * Quickened three times at the founder's request ("very fast"): the full pass now
 * takes about 1s (3.35s originally, then 2.4s, then 1.5s).
 */
const SCAN_DELAY = 0.1
const SWEEP = 0.7
const DRAW = 0.18
const RESULT_AFTER = 0.05
/** After the scan passes a feature: its measure line draws at once, then these follow (s) */
const FOLLOW = { ticks: 0.05, leader: 0.04, mark: 0.09, tag: 0.09 }
/** Fades and rises of tags, readout rows and the result */
const FADE_S = 0.18
const RISE_S = 0.22
/** Share of the view that must be on screen before the scan starts */
const START_AT = 0.3

type Phase = 'idle' | 'run' | 'done'

/**
 * Time at which the scan line reaches a point along the part (mm). The sweep is
 * linear, as a line camera's is, so the findings arrive evenly spaced.
 */
function reach(mm: number): number {
  const p = (mm - SCAN_FROM) / (SCAN_TO - SCAN_FROM)
  return SCAN_DELAY + SWEEP * Math.min(1, Math.max(0, p))
}

const T = {
  C01: reach(TRIGGER.C01),
  D01: reach(TRIGGER.D01),
  C02: reach(TRIGGER.C02),
  C03: reach(TRIGGER.C03),
  result: SCAN_DELAY + SWEEP + RESULT_AFTER,
}

const instant = { duration: 0 }

/** `custom` on each element is its delay in seconds */
const draw: Variants = {
  idle: { pathLength: 0, opacity: 0, transition: instant },
  run: (d: number) => ({
    pathLength: 1,
    opacity: 1,
    transition: { pathLength: { delay: d, duration: DRAW, ease: EASE_IN_OUT }, opacity: { delay: d, duration: 0.01 } },
  }),
  done: { pathLength: 1, opacity: 1, transition: instant },
}
const fade: Variants = {
  idle: { opacity: 0, transition: instant },
  run: (d: number) => ({ opacity: 1, transition: { delay: d, duration: FADE_S, ease: EASE_OUT } }),
  done: { opacity: 1, transition: instant },
}
const rise: Variants = {
  idle: { opacity: 0, y: 6, transition: instant },
  run: (d: number) => ({ opacity: 1, y: 0, transition: { delay: d, duration: RISE_S, ease: EASE_OUT } }),
  done: { opacity: 1, y: 0, transition: instant },
}

function scanVariants(L: Layout): Variants {
  return {
    idle: { x: L.scan.from, opacity: 0, transition: instant },
    run: {
      x: L.scan.to,
      opacity: [0, 1, 1, 0],
      transition: {
        x: { delay: SCAN_DELAY, duration: SWEEP, ease: 'linear' },
        opacity: { delay: SCAN_DELAY - 0.1, duration: SWEEP + 0.2, times: [0, 0.08, 0.92, 1], ease: 'linear' },
      },
    },
    done: { x: L.scan.to, opacity: 0, transition: instant },
  }
}

export function InspectionView({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  // Play once START_AT of it is in view; reset only once wholly out of view, so it never empties while seen.
  const half = useInView(ref, { amount: START_AT })
  const any = useInView(ref)
  const [run, setRun] = useState(false)
  useEffect(() => {
    if (half) setRun(true)
  }, [half])
  useEffect(() => {
    if (!any) setRun(false)
  }, [any])

  const phase: Phase = reduced ? 'done' : run ? 'run' : 'idle'

  return (
    <div
      ref={ref}
      role="img"
      aria-label={I.label}
      data-surface="dark"
      className={`chamfer relative aspect-[360/324] w-full overflow-hidden bg-blue-night text-on-dark md:aspect-[600/440] ${className}`}
      style={{ ['--c' as string]: 'var(--chamfer-m)' }}
    >
      {/* Glowing cells under a fine pointer, beneath the drawing */}
      <GlowLayer />
      <Scene L={LAYOUTS.compact} phase={phase} className="md:hidden" />
      <Scene L={LAYOUTS.wide} phase={phase} className="hidden md:block" />
      <ChamferStroke colour="var(--line-on-dark)" />
    </div>
  )
}

function Scene({ L, phase, className }: { L: Layout; phase: Phase; className: string }) {
  const ref = useRef<SVGSVGElement>(null)
  const scan = useMemo(() => scanVariants(L), [L])

  // One screen pixel per hairline, and 10px text until the frame is small
  // enough to reach the layout's cap. Written to CSS variables, so nothing re-renders.
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => {
      const w = entry.contentRect.width
      if (!w) return
      const k = L.vbw / w
      el.style.setProperty('--sw', `${k.toFixed(3)}px`)
      el.style.setProperty('--fs', `${Math.min(10 * k, L.fsCap).toFixed(2)}px`)
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [L])

  const wide = L.variant === 'wide'
  const upper = { textTransform: 'uppercase' as const }

  return (
    <svg
      ref={ref}
      aria-hidden
      viewBox={`0 0 ${L.vbw} ${L.vbh}`}
      className={`absolute inset-0 h-full w-full ${className}`}
      fill="none"
      stroke="currentColor"
      style={{
        strokeWidth: 'var(--sw, 1px)',
        // Before measuring (and without JavaScript): about 10px at the usual frame width
        fontSize: `var(--fs, ${L.variant === 'wide' ? 10 : 12}px)`,
        fontFamily: 'var(--font-mono)',
        letterSpacing: '0.08em',
      }}
    >
      <m.g initial="idle" animate={phase}>
        {/* camera label */}
        {L.cameraBase !== null ? (
          <text x={16} y={L.cameraBase} fill="var(--on-dark-muted)" stroke="none" style={upper}>
            {I.camera}
          </text>
        ) : null}

        {/* the part: centre line, silhouette, edges seen side on, and the scratch it carries */}
        <path d={L.centreLine} strokeOpacity={0.32} strokeDasharray="14 3 2 3" />
        <path d={L.tangents} strokeOpacity={0.3} />
        <path d={L.edges} strokeOpacity={0.55} />
        <path d={L.outline} strokeOpacity={0.92} strokeLinejoin="miter" />
        <g strokeOpacity={0.85}>
          {L.scratch.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>

        {/* dimension checks */}
        {L.tags.map((tag, i) => {
          const t = T[tag.id]
          const check = I.checks.find((c) => c.id === tag.id)
          if (!check) return null
          const [ex, ey] = tag.end
          return (
            <g key={tag.id}>
              <m.line data-draw {...tag.line} variants={draw} custom={t} />
              <m.path data-reveal d={tag.ticks} variants={fade} custom={t + FOLLOW.ticks} />
              <m.path data-draw d={tag.leader} strokeOpacity={0.5} variants={draw} custom={t + FOLLOW.leader} />
              <m.rect
                data-reveal
                x={ex - 2}
                y={ey - 2}
                width={4}
                height={4}
                fill="currentColor"
                stroke="none"
                variants={fade}
                custom={t + FOLLOW.mark}
              />
              <m.text data-reveal x={ex + 8} y={ey} stroke="none" variants={rise} custom={t + FOLLOW.tag}>
                {wide ? (
                  <>
                    <tspan dy="0.35em" fill="var(--on-dark)" style={{ letterSpacing: '0.02em' }}>
                      {check.value}
                    </tspan>
                    <tspan x={ex + 8} dy="1.45em" fill="var(--on-dark-muted)" style={upper}>
                      {check.id} / {I.pass}
                    </tspan>
                  </>
                ) : (
                  <tspan dy="0.35em" fill="var(--on-dark)">
                    {check.id}
                  </tspan>
                )}
              </m.text>
              {/* the value and state are also listed in the readout under the part */}
              {L.readout ? (
                <ReadoutRow L={L} row={i} id={check.id} value={check.value} state={I.pass} delay={t + FOLLOW.tag} />
              ) : null}
            </g>
          )
        })}

        {/* the defect: boxed, a leader, and the hold tag in signal blue */}
        <m.rect
          data-draw
          x={L.defectBox.x}
          y={L.defectBox.y}
          width={L.defectBox.w}
          height={L.defectBox.h}
          variants={draw}
          custom={T.D01}
        />
        <m.path data-draw d={L.defectLeader} strokeOpacity={0.5} variants={draw} custom={T.D01 + FOLLOW.leader} />
        <m.g data-reveal variants={rise} custom={T.D01 + FOLLOW.tag}>
          <g transform={`translate(${L.defectEnd[0]} ${L.defectEnd[1]})`} stroke="none">
            <rect x={-2} y={-2} width={4} height={4} fill="currentColor" />
            {wide ? (
              // left of the leader, in the free space under the left flange
              <g transform="translate(-6 0)">
                <rect
                  x={`-${chipWidth(defectText().length)}em`}
                  y="-0.95em"
                  width={`${chipWidth(defectText().length)}em`}
                  height="1.9em"
                  fill="var(--blue-signal)"
                />
                <text dx="-0.47em" dy="0.35em" textAnchor="end" fill="var(--white)" style={upper} fontWeight={500}>
                  {defectText()}
                </text>
              </g>
            ) : (
              <g transform="translate(6 0)">
                <rect y="-0.95em" width={`${chipWidth(I.defect.id.length)}em`} height="1.9em" fill="var(--blue-signal)" />
                <text dx="0.55em" dy="0.35em" fill="var(--white)" style={upper} fontWeight={500}>
                  {I.defect.id}
                </text>
              </g>
            )}
          </g>
        </m.g>
        {L.readout ? (
          <ReadoutRow
            L={L}
            row={L.tags.length}
            id={I.defect.id}
            value={I.defect.kind}
            state={I.defect.state}
            delay={T.D01 + FOLLOW.tag}
            hold
          />
        ) : null}

        {/* status bar: the part on the left, the result posted on the right once the scan ends */}
        <line x1={16} x2={L.vbw - 16} y1={L.status.rule} y2={L.status.rule} stroke="var(--line-on-dark)" />
        <text x={16} y={L.status.base} fill="var(--on-dark-muted)" stroke="none" style={upper}>
          {wide ? I.part : I.camera}
        </text>
        <text x={L.vbw - 16} y={L.status.base} textAnchor="end" stroke="none" style={upper}>
          <tspan fill="var(--on-dark-muted)">{I.result.label} / </tspan>
          <m.tspan data-reveal fill="var(--on-dark)" fontWeight={500} variants={fade} custom={T.result}>
            {I.result.value}
          </m.tspan>
        </text>

        {/* the scan line, with the strip it has just swept */}
        <m.g variants={scan}>
          <rect x={-L.scan.band} y={L.scan.y1} width={L.scan.band} height={L.scan.y2 - L.scan.y1} fill="var(--white)" fillOpacity={0.07} stroke="none" />
          <path d={`M0 ${L.scan.y1}V${L.scan.y2}M-4 ${L.scan.y1}h8M-4 ${L.scan.y2}h8`} />
        </m.g>
      </m.g>
    </svg>
  )
}

const defectText = () => `${I.defect.id} / ${I.defect.kind} / ${I.defect.state}`

/** Width of the hold tag in em: monospace advance plus tracking per character, and padding */
const chipWidth = (chars: number) => (chars * 0.68 + 1.02).toFixed(2)

/** One ruled row of the results readout under the part (both layouts) */
function ReadoutRow({
  L,
  row,
  id,
  value,
  state,
  delay,
  hold = false,
}: {
  L: Layout
  row: number
  id: string
  value: string
  state: string
  delay: number
  hold?: boolean
}) {
  const R = L.readout
  if (!R) return null
  const y = R.top + row * R.rowH
  const [c1, c2, c3] = R.cols
  return (
    <g stroke="none">
      <line x1={c1} x2={c3} y1={y - R.rowH / 2} y2={y - R.rowH / 2} stroke="var(--line-on-dark)" />
      <m.text data-reveal y={y} dy="0.35em" variants={fade} custom={delay}>
        <tspan x={c1} fill="var(--on-dark-muted)">
          {id}
        </tspan>
        <tspan x={c2} fill="var(--on-dark)" style={{ letterSpacing: '0.02em' }}>
          {value}
        </tspan>
        <tspan
          x={c3}
          textAnchor="end"
          fill={hold ? 'var(--on-dark)' : 'var(--on-dark-muted)'}
          fontWeight={hold ? 500 : 400}
          style={{ textTransform: 'uppercase' }}
        >
          {state}
        </tspan>
      </m.text>
    </g>
  )
}
