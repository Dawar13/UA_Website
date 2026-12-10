'use client'

import { m, useInView, type Variants } from 'motion/react'
import { useEffect, useId, useMemo, useRef, useState, type CSSProperties } from 'react'
import { ChamferStroke } from '@/components/Chamfer'
import { GlowLayer } from '@/components/glow/GlowCells'
import { Picture } from '@/components/Picture'
import { EASE_IN_OUT, EASE_OUT } from '@/components/Reveal'
import { site } from '@/content/site'
import { useReducedMotion } from '@/lib/useReducedMotion'
import { LAYOUTS, SCAN_U, SLOT, TRIGGER, type Layout } from './geometry'
import styles from './vision.module.css'

// The inspection view (05 / Machine vision): a line camera's view of a machined hub,
// the founder's photograph, with the analysis drawn over it. A scan line sweeps the
// part and its outline traces in behind the line. As the line clears each checked
// feature, corner brackets lock onto it and its tag and readout row post its state;
// a mark on the body is boxed in signal blue and the part is held; as the line leaves
// the part its overall length is dimensioned, and the result is posted. Plays once 30%
// of the view is in sight and replays after it has left the viewport entirely.
// Transform, opacity and stroke-dashoffset only. Reduced motion and no JavaScript show
// the end state.

const I = site.vision.inspection

/** Seconds. The whole pass takes about 1.0s (founder: "very fast", then "slightly faster") */
const SCAN_DELAY = 0.1
const SWEEP = 0.64
/** Brackets close onto a feature from a little wider */
const LOCK = 0.16
const DRAW = 0.13
/** After the line clears a feature: its brackets lock at once, then these follow */
const FOLLOW = { leader: 0.05, mark: 0.11, tag: 0.11 }
/** The overall length, once the line clears the part: extension lines, the line from its middle out, arrowheads, text */
const DIM = { line: 0.06, arrows: 0.18, text: 0.14 }
const FADE_S = 0.15
const RISE_S = 0.16
/** Share of the view that must be on screen before the scan starts */
const START_AT = 0.3
/** The readout panel's night blue over the photograph */
const PANEL_OPACITY = 0.5

type Phase = 'idle' | 'run' | 'done'

/** When the scan line reaches a point across the photograph (u). The sweep is linear, as a line camera's is. */
function reach(u: number): number {
  const p = (u - SCAN_U.from) / (SCAN_U.to - SCAN_U.from)
  return SCAN_DELAY + SWEEP * Math.min(1, Math.max(0, p))
}

const T = {
  C01: reach(TRIGGER.C01),
  D01: reach(TRIGGER.D01),
  C02: reach(TRIGGER.C02),
  C03: reach(TRIGGER.C03),
}
const RESULT_AT = T.C03 + DIM.text + 0.08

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
const lock: Variants = {
  idle: { opacity: 0, scale: 1.3, transition: instant },
  run: (d: number) => ({ opacity: 1, scale: 1, transition: { delay: d, duration: LOCK, ease: EASE_OUT } }),
  done: { opacity: 1, scale: 1, transition: instant },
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

/**
 * The traced outline is revealed by a clip whose right edge rides with the scan line.
 * Its resting place is the end state (so it is whole without JavaScript); it starts a
 * sweep's width to the left.
 */
function revealVariants(L: Layout): Variants {
  const span = L.scan.to - L.scan.from
  return {
    idle: { x: -span, transition: instant },
    run: { x: 0, transition: { delay: SCAN_DELAY, duration: SWEEP, ease: 'linear' } },
    done: { x: 0, transition: instant },
  }
}

/** The two layouts' values, as custom properties for vision.module.css */
function frameVars(prefix: 'c' | 'w', L: Layout) {
  return {
    [`--${prefix}-ar`]: `${L.vbw} / ${L.vbh}`,
    [`--${prefix}-l`]: L.photo.left,
    [`--${prefix}-t`]: L.photo.top,
    [`--${prefix}-w`]: L.photo.width,
    [`--${prefix}-h`]: L.photo.height,
    [`--${prefix}-mask`]: L.mask,
  }
}
const FRAME_STYLE = {
  '--c': 'var(--chamfer-m)',
  ...frameVars('c', LAYOUTS.compact),
  ...frameVars('w', LAYOUTS.wide),
} as CSSProperties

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
      className={`chamfer relative w-full overflow-hidden bg-blue-night text-on-dark ${styles.frame} ${className}`}
      style={FRAME_STYLE}
    >
      {/* the photograph, placed in percentages of the frame so it registers with the overlay */}
      <Picture image={I.image} alt="" sizes="(min-width: 1024px) 48vw, 100vw" imgClassName={styles.photo} draggable={false} />
      {/* glowing cells under a fine pointer, over the blue ground only (masked off the part) */}
      <GlowLayer className={styles.glow} />
      <Scene L={LAYOUTS.compact} phase={phase} className={styles.compact} />
      <Scene L={LAYOUTS.wide} phase={phase} className={styles.wide} />
      <ChamferStroke colour="var(--line-on-dark)" />
    </div>
  )
}

const upper = { textTransform: 'uppercase' as const }

function Scene({ L, phase, className }: { L: Layout; phase: Phase; className: string }) {
  const ref = useRef<SVGSVGElement>(null)
  const clipId = `trace-${useId().replace(/[^\w-]/g, '')}`
  const scan = useMemo(() => scanVariants(L), [L])
  const reveal = useMemo(() => revealVariants(L), [L])

  // One screen pixel per hairline, and 10px text until the frame is small enough to
  // reach the layout's cap. Written to CSS variables, so nothing re-renders.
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
  const [mx, my] = L.length.mid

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
        fontSize: `var(--fs, ${wide ? 9.5 : 12}px)`,
        fontFamily: 'var(--font-mono)',
        letterSpacing: '0.08em',
      }}
    >
      {/* the readout's panel: a flat night-blue strip from its top rule to the foot, so its text
          holds 4.5:1 over the photograph's lighter streak at the lower left */}
      <rect
        x={0}
        y={L.readout.rules[0]}
        width={L.vbw}
        height={L.vbh - L.readout.rules[0]}
        fill="var(--blue-night)"
        fillOpacity={PANEL_OPACITY}
        stroke="none"
      />
      <m.g initial="idle" animate={phase}>
        <clipPath id={clipId}>
          <m.rect data-reveal x={L.scan.to - L.vbw} y={0} width={L.vbw} height={L.vbh} variants={reveal} />
        </clipPath>

        {L.cameraBase !== null ? (
          <text x={16} y={L.cameraBase} fill="var(--on-dark-muted)" stroke="none" style={upper}>
            {I.camera}
          </text>
        ) : null}

        {/* the part's outline and centre line, traced in behind the scan line */}
        <g clipPath={`url(#${clipId})`}>
          <path d={L.axis} strokeOpacity={0.45} strokeDasharray="14 3 2 3" />
          <path d={L.silhouette} strokeOpacity={0.78} strokeLinejoin="round" />
        </g>

        {/* checks C01 and C02: brackets lock onto the feature, a leader rises to its tag */}
        {L.callouts.map((c) => {
          const t = T[c.id]
          const check = I.checks.find((x) => x.id === c.id)
          if (!check) return null
          const [ex, ey] = c.end
          return (
            <g key={c.id}>
              <m.path data-reveal d={c.brackets} variants={lock} custom={t} />
              <m.path data-draw d={c.leader} strokeOpacity={0.6} variants={draw} custom={t + FOLLOW.leader} />
              <m.rect data-reveal x={ex - 2} y={ey - 2} width={4} height={4} fill="currentColor" stroke="none" variants={fade} custom={t + FOLLOW.mark} />
              <m.text data-reveal x={ex + 7} y={ey} stroke="none" variants={rise} custom={t + FOLLOW.tag}>
                {wide ? (
                  <>
                    <tspan dy="0.35em" fill="var(--on-dark)" style={upper}>
                      {check.name}
                    </tspan>
                    <tspan x={ex + 7} dy="1.45em" fill="var(--on-dark-muted)" style={upper}>
                      {check.id} / {I.pass}
                    </tspan>
                  </>
                ) : (
                  <tspan dy="0.35em" fill="var(--on-dark)">
                    {check.id}
                  </tspan>
                )}
              </m.text>
            </g>
          )
        })}

        {/* the finding: a mark on the body, outlined and boxed in signal blue, led to the hold tag */}
        <m.rect
          data-draw
          x={L.defect.box.x}
          y={L.defect.box.y}
          width={L.defect.box.w}
          height={L.defect.box.h}
          stroke="var(--blue-signal)"
          variants={draw}
          custom={T.D01}
        />
        <m.path data-reveal d={L.defect.scratch} fill="var(--blue-signal)" fillOpacity={0.3} stroke="none" variants={fade} custom={T.D01 + DRAW} />
        <m.path data-draw d={L.defect.scratch} stroke="var(--blue-signal)" strokeLinejoin="round" variants={draw} custom={T.D01} />
        <m.path data-draw d={L.defect.leader} strokeOpacity={0.6} variants={draw} custom={T.D01 + FOLLOW.leader} />
        <m.g data-reveal variants={rise} custom={T.D01 + FOLLOW.tag}>
          <g transform={`translate(${L.defect.chip[0]} ${L.defect.chip[1]})`} stroke="none">
            <rect
              x={`-${chipWidth(chipText(wide).length) / 2}em`}
              y="-0.95em"
              width={`${chipWidth(chipText(wide).length)}em`}
              height="1.9em"
              fill="var(--blue-signal)"
            />
            <text dx="0.04em" dy="0.35em" textAnchor="middle" fill="var(--white)" style={upper} fontWeight={500}>
              {chipText(wide)}
            </text>
          </g>
        </m.g>

        {/* C03, the overall length: dimensioned as the scan line leaves the part */}
        <m.path data-draw d={L.length.ext} strokeOpacity={0.6} variants={draw} custom={T.C03} />
        {L.length.halves.map((d) => (
          <m.path key={d} data-draw d={d} variants={draw} custom={T.C03 + DIM.line} />
        ))}
        <m.path data-reveal d={L.length.arrows} fill="currentColor" stroke="none" variants={fade} custom={T.C03 + DIM.arrows} />
        <m.text data-reveal x={mx} y={my} stroke="none" textAnchor="middle" variants={rise} custom={T.C03 + DIM.text}>
          <tspan dx="0.04em" dy="-0.55em" fill="var(--on-dark)" style={upper}>
            {wide ? checkName('C03') : 'C03'}
          </tspan>
        </m.text>
        {wide ? (
          <m.text data-reveal x={mx} y={my} stroke="none" textAnchor="middle" variants={rise} custom={T.C03 + DIM.text}>
            <tspan dx="0.04em" dy="1.3em" fill="var(--on-dark-muted)" style={upper}>
              C03 / {I.pass}
            </tspan>
          </m.text>
        ) : null}

        {/* the results readout under the part: each row posts as the scan reaches its feature */}
        <g stroke="var(--line-on-dark)">
          {L.readout.rules.map((y) => (
            <line key={y} x1={L.readout.x1} x2={L.readout.x2} y1={y} y2={y} />
          ))}
          {L.readout.divider ? (
            <line x1={L.readout.divider.x} x2={L.readout.divider.x} y1={L.readout.divider.y1} y2={L.readout.divider.y2} />
          ) : null}
        </g>
        {I.checks.map((check) => (
          <ReadoutRow
            key={check.id}
            L={L}
            slot={SLOT[check.id as keyof typeof SLOT]}
            id={check.id}
            name={check.name}
            state={I.pass}
            delay={T[check.id as keyof typeof T] + (check.id === 'C03' ? DIM.text : FOLLOW.tag)}
          />
        ))}
        <ReadoutRow L={L} slot={SLOT.D01} id={I.defect.id} name={I.defect.kind} state={I.defect.state} delay={T.D01 + FOLLOW.tag} hold />

        {/* status bar: the part (or the camera) on the left, the result posted on the right */}
        <line x1={16} x2={L.vbw - 16} y1={L.status.rule} y2={L.status.rule} stroke="var(--line-on-dark)" />
        <text x={16} y={L.status.base} fill="var(--on-dark-muted)" stroke="none" style={upper}>
          {wide ? I.part : I.camera}
        </text>
        <text x={L.vbw - 16} y={L.status.base} textAnchor="end" stroke="none" style={upper}>
          <tspan fill="var(--on-dark-muted)">{I.result.label} / </tspan>
          <m.tspan data-reveal fill="var(--on-dark)" fontWeight={500} variants={fade} custom={RESULT_AT}>
            {I.result.value}
          </m.tspan>
        </text>

        {/* the scan line, with the strip it has just swept */}
        <m.g variants={scan}>
          <rect x={-L.scan.band} y={L.scan.y1} width={L.scan.band} height={L.scan.y2 - L.scan.y1} fill="var(--white)" fillOpacity={0.08} stroke="none" />
          <path d={`M0 ${L.scan.y1}V${L.scan.y2}M-4 ${L.scan.y1}h8M-4 ${L.scan.y2}h8`} />
        </m.g>
      </m.g>
    </svg>
  )
}

const checkName = (id: string) => I.checks.find((c) => c.id === id)?.name ?? id

/** The hold tag: in full where there is room, its reference alone on the compact layout */
const chipText = (wide: boolean) => (wide ? `${I.defect.id} / ${I.defect.kind} / ${I.defect.state}` : I.defect.id)

/** Width of the hold tag in em: monospace advance plus tracking per character, and padding */
const chipWidth = (chars: number) => +(chars * 0.68 + 1.02).toFixed(2)

/** One ruled cell of the results readout under the part */
function ReadoutRow({
  L,
  slot,
  id,
  name,
  state,
  delay,
  hold = false,
}: {
  L: Layout
  slot: number
  id: string
  name: string
  state: string
  delay: number
  hold?: boolean
}) {
  const s = L.readout.slots[slot]
  return (
    <m.text data-reveal y={s.y} dy="0.35em" stroke="none" variants={fade} custom={delay}>
      <tspan x={s.id} fill="var(--on-dark-muted)">
        {id}
      </tspan>
      <tspan x={s.name} fill="var(--on-dark)" style={{ letterSpacing: '0.02em' }}>
        {name}
      </tspan>
      <tspan
        x={s.state}
        textAnchor="end"
        fill={hold ? 'var(--on-dark)' : 'var(--on-dark-muted)'}
        fontWeight={hold ? 500 : 400}
        style={upper}
      >
        {state}
      </tspan>
    </m.text>
  )
}
