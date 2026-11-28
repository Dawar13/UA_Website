'use client'

import { m, useInView, type Variants } from 'motion/react'
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { JS_PENDING, JsPendingStyle, failsafeFired } from './JsPending'
import { EASE_IN_OUT, EASE_OUT } from './Reveal'

type Props = {
  bands: { inputs: string; engine: string; outcomes: string }
  inputs: readonly string[]
  engineTitle: readonly string[]
  engineVerbs: readonly string[]
  outcomes: readonly string[]
  returnLabel: string
  delivered: { label: string; items: readonly string[] }
  scrollHint: string
  title: string
}

// ---------------------------------------------------------------------------
// Geometry. The diagram is laid out in real pixels for the width it is given,
// so type and hairlines are never scaled. Horizontal positions follow the
// sheet: the two buses sit on the quarter construction lines and the engine
// is centred on the half line. Type sizes are fixed; the vertical rhythm
// grows a little on wide screens so the engine never thins into a banner.
// ---------------------------------------------------------------------------

/** Content width at 1440px, used for the server render */
const DEFAULT_W = 1296
/** Below this the diagram scrolls horizontally (CLAUDE.md 6.7) */
const MIN_W = 880

const FS = 12 // node labels, IBM Plex Mono
const ADV = FS * 0.6 // Plex Mono advance width
const TRACK = FS * 0.08 // label tracking, as t-label
const LEAD = 14 // two-line node labels
const PAD = 14 // text inset inside nodes
const CH_NODE = 12 // --chamfer-s
const CH_ENGINE = 20 // --chamfer-m
const TOP = 44 // first node row, below the band labels
const AL = 7 // arrowhead length
const AW = 3.5 // arrowhead half width

const clamp = (min: number, v: number, max: number) => Math.min(max, Math.max(min, v))
const mono = (s: string, track = 0) => s.length * (ADV + track)

/** Node outline with the top-right chamfer, stroked on half pixels inside [x0, x1) by [y0, y1). */
function chamferPath(x0: number, y0: number, x1: number, y1: number, c: number) {
  const l = x0 + 0.5
  const t = y0 + 0.5
  const r = x1 - 0.5
  const b = y1 - 0.5
  return `M${l} ${t}H${r - c}L${r} ${t + c}V${b}H${l}Z`
}

/** Filled arrowhead pointing right, tip at x, on the hairline of pixel row `row`. */
const arrowRight = (x: number, row: number) => `M${x} ${row + 0.5}L${x - AL} ${row + 0.5 - AW}V${row + 0.5 + AW}Z`
/** Filled arrowhead pointing up, tip at y, on the hairline of pixel column `col`. */
const arrowUp = (col: number, y: number) => `M${col + 0.5} ${y}L${col + 0.5 - AW} ${y + AL}H${col + 0.5 + AW}Z`

/** Splits a label into two lines at the space nearest its middle. */
function wrap(label: string, width: number): string[] {
  if (PAD + mono(label) + PAD <= width) return [label]
  const mid = label.length / 2
  let best = -1
  for (let i = 0; i < label.length; i++) {
    if (label[i] === ' ' && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i
  }
  return best < 0 ? [label] : [label.slice(0, best), label.slice(best + 1)]
}

/**
 * nIn inputs and nOut outcomes, both stacked at one pitch. The taller stack
 * (the inputs) starts on TOP and sets the engine's height; the trunk runs
 * through the engine's centre and the shorter stack is centred on it, so with
 * six inputs and five outcomes the two columns of taps interleave at half a
 * pitch and the trunk lines up with the middle outcome.
 */
function layout(W: number, nIn: number, nOut: number) {
  // vertical rhythm: 1 up to the default width, at most 1.25 on very wide screens
  const k = clamp(1, W / DEFAULT_W, 1.25)
  const NH = 2 * Math.round(22 * k) // node height, kept even so centres fall on a pixel row
  const NG = 2 * Math.round(6 * k) // gap between nodes, kept even so the trunk does too for any count
  const P = NH + NG // pitch
  const stack = (n: number) => n * P - NG
  const span = Math.max(stack(nIn), stack(nOut))
  const stackBottom = TOP + span
  const trunk = TOP + span / 2 // centre row of the engine and of both stacks
  const inTop = trunk - stack(nIn) / 2
  const outTop = trunk - stack(nOut) / 2
  const returnY = stackBottom + Math.round(44 * k)
  const ruleY = returnY + Math.round(44 * k)
  const H = ruleY + 44
  const title = Math.round(24 * k) // engine title size
  const S = Math.round(clamp(28, W * 0.03, 44)) // stub from a node to its bus
  const T = Math.round(clamp(40, W * 0.045, 72)) // trunk from a bus to the engine
  const q1 = Math.round(W * 0.25)
  const q2 = Math.round(W * 0.5)
  const q3 = Math.round(W * 0.75)
  const inR = q1 - S
  const eL = q1 + T
  const eR = q3 - T
  const outL = q3 + S
  const inputs = Array.from({ length: nIn }, (_, i) => inTop + i * P)
  const outs = Array.from({ length: nOut }, (_, i) => outTop + i * P)
  return { W, H, NH, NG, S, T, q1, q2, q3, inR, eL, eR, outL, inputs, outs, stackBottom, trunk, returnY, ruleY, title }
}

// ---------------------------------------------------------------------------
// Timeline, in seconds (about 2.3s in all): inputs reveal, connectors draw
// left to right, the engine fills, connectors continue to the outcomes,
// outcomes reveal, then the return line draws right to left.
// ---------------------------------------------------------------------------

const TL = {
  bands: 0,
  inputs: 0,
  inputStep: 0.04, // six inputs land within the first 0.2s, before their stubs draw
  engineOutline: 0.1,
  stubsIn: 0.3,
  busIn: 0.52,
  trunkIn: 0.72,
  engineFill: 0.9,
  engineText: 1.05,
  trunkOut: 1.25,
  busOut: 1.4,
  stubsOut: 1.53,
  outcomes: 1.58,
  outcomeStep: 0.04, // five outcomes have all started before the return line
  returnLine: 1.8,
  returnLabel: 1.95,
  delivered: 2.0,
}

type C = { d: number; t?: number }

const fade: Variants = {
  hidden: { opacity: 0 },
  show: ({ d, t = 0.35 }: C) => ({ opacity: 1, transition: { delay: d, duration: t, ease: EASE_OUT } }),
}

const rise: Variants = {
  hidden: { opacity: 0, y: 8 },
  show: ({ d, t = 0.4 }: C) => ({ opacity: 1, y: 0, transition: { delay: d, duration: t, ease: EASE_OUT } }),
}

const draw: Variants = {
  hidden: { pathLength: 0, opacity: 0 },
  show: ({ d, t = 0.22 }: C) => ({
    pathLength: 1,
    opacity: 1,
    transition: { pathLength: { delay: d, duration: t, ease: 'linear' }, opacity: { delay: d, duration: 0.01 } },
  }),
}

const drawEased: Variants = {
  hidden: draw.hidden,
  show: ({ d, t = 0.5 }: C) => ({
    pathLength: 1,
    opacity: 1,
    transition: { pathLength: { delay: d, duration: t, ease: EASE_IN_OUT }, opacity: { delay: d, duration: 0.01 } },
  }),
}

const growX: Variants = {
  hidden: { scaleX: 0 },
  show: ({ d, t = 0.5 }: C) => ({ scaleX: 1, transition: { delay: d, duration: t, ease: EASE_IN_OUT } }),
}

/**
 * pending: the browser's first render. The server's drawing (static, and hidden
 *          by JS_PENDING) is kept exactly as it is but not hydrated, because it
 *          is replaced as soon as hydration settles; hydrating it as well would
 *          build every animated element twice.
 * static:  server render, reduced motion, or the safety net already fired:
 *          everything in its final state
 * armed:   waiting off screen, everything hidden
 * play:    the timeline runs once
 */
type Mode = 'pending' | 'static' | 'armed' | 'play'

const KEEP_SERVER_MARKUP = { __html: '' }

export function PlatformDiagram(p: Props) {
  const outer = useRef<HTMLDivElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const [W, setW] = useState(DEFAULT_W)
  const [mode, setMode] = useState<Mode>(() => (typeof window === 'undefined' ? 'static' : 'pending'))
  const [ready, setReady] = useState(false)
  const inView = useInView(outer, { once: true, amount: 0.3 })
  const maskId = `ret${useId().replace(/[^a-zA-Z0-9]/g, '')}`

  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const measure = () => setW(Math.max(MIN_W, Math.round(el.getBoundingClientRect().width)))
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    // Stay static for reduced motion, or if the CSS safety net already showed the diagram
    const shown = box.current ? failsafeFired(box.current) : false
    setMode(!shown && !window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'armed' : 'static')
    setReady(true)
  }, [])

  useEffect(() => {
    if (inView && mode === 'armed') setMode('play')
  }, [inView, mode])

  const g = layout(W, p.inputs.length, p.outcomes.length)
  const { H, NH, q1, q2, q3, inR, eL, eR, outL } = g
  const STACK_BOTTOM = g.stackBottom
  const TRUNK = g.trunk
  const RETURN_Y = g.returnY
  const RULE_Y = g.ruleY
  const inW = inR
  const outW = W - outL
  const returnText = mono(p.returnLabel)
  const gapL = Math.round(q2 - returnText / 2 - 12)
  const gapR = Math.round(q2 + returnText / 2 + 12)
  const lastOut = g.outs[g.outs.length - 1] + NH / 2
  const lastIn = g.inputs[g.inputs.length - 1] + NH / 2
  const returnPath = `M${q3 + 0.5} ${lastOut + 1}V${RETURN_Y + 0.5}H${q1 + 0.5}V${lastIn + 1 + AL}`
  const returnDashed = `M${q3 + 0.5} ${lastOut + 1}V${RETURN_Y + 0.5}H${gapR}M${gapL} ${RETURN_Y + 0.5}H${q1 + 0.5}V${lastIn + 1 + AL}`
  const gridTop = STACK_BOTTOM - 2 * NH
  const engineVerbCells = [
    [eL, gridTop],
    [q2, gridTop],
    [eL, gridTop + NH],
    [q2, gridTop + NH],
  ] as const
  const deliveredMid = RULE_Y + 26
  const svgProps = {
    role: 'img',
    'aria-label': p.title,
    width: W,
    height: H,
    viewBox: `0 0 ${W} ${H}`,
    className: 'block h-auto w-full',
    fill: 'none',
  } as const

  return (
    <div ref={outer} className="relative">
      <p aria-hidden className="t-label mb-5 text-right text-ink-muted lg:hidden">
        {p.scrollHint}
      </p>
      <div
        className="-mx-[var(--content-x)] snap-x snap-proximity overflow-x-auto overscroll-x-contain lg:mx-0 lg:overflow-visible"
        style={{ scrollPaddingInline: 'var(--content-x)', scrollbarWidth: 'thin', scrollbarColor: 'var(--line-strong) transparent' }}
      >
        <div className="min-w-[calc(880px+2*var(--content-x))] px-[var(--content-x)] lg:min-w-0 lg:px-0">
          <div ref={box} className={`relative ${ready ? '' : JS_PENDING}`}>
            <JsPendingStyle />
            {mode === 'pending' ? (
              // React leaves the children of an element rendered with dangerouslySetInnerHTML untouched
              <svg {...svgProps} dangerouslySetInnerHTML={KEEP_SERVER_MARKUP} suppressHydrationWarning />
            ) : (
              <m.svg
                key={mode === 'static' ? 'static' : 'live'}
                {...svgProps}
                initial={mode === 'static' ? false : 'hidden'}
                animate={mode === 'armed' ? 'hidden' : 'show'}
              >
                <defs>
                  <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
                    <m.path
                      d={returnPath}
                      stroke="white"
                      strokeWidth="9"
                      variants={drawEased}
                      custom={{ d: TL.returnLine, t: 0.55 }}
                    />
                  </mask>
                </defs>

                {/* Band labels */}
                <m.g variants={fade} custom={{ d: TL.bands }} className="fill-ink-muted font-mono" style={{ fontSize: FS, fontWeight: 500, letterSpacing: TRACK }}>
                  <text x={0} y={12}>
                    {p.bands.inputs.toUpperCase()}
                  </text>
                  <text x={eL} y={12}>
                    {p.bands.engine.toUpperCase()}
                  </text>
                  <text x={outL} y={12}>
                    {p.bands.outcomes.toUpperCase()}
                  </text>
                </m.g>

                {/* Inputs */}
                {p.inputs.map((label, k) => {
                  const top = g.inputs[k]
                  return (
                    <m.g key={label} variants={rise} custom={{ d: TL.inputs + k * TL.inputStep }}>
                      <path d={chamferPath(0, top, inR, top + NH, CH_NODE)} className="fill-white stroke-line-strong" />
                      <NodeLabel x={PAD} centre={top + NH / 2} lines={wrap(label, inW)} />
                    </m.g>
                  )
                })}

                {/* Input stubs, bus (drawn from both ends to the trunk) and trunk */}
                <g className="stroke-ink">
                  {g.inputs.map((top) => (
                    <m.path
                      key={top}
                      d={`M${inR} ${top + NH / 2 + 0.5}H${q1 + 1}`}
                      variants={draw}
                      custom={{ d: TL.stubsIn, t: 0.22 }}
                    />
                  ))}
                  <m.path d={`M${q1 + 0.5} ${g.inputs[0] + NH / 2}V${TRUNK + 1}`} variants={draw} custom={{ d: TL.busIn, t: 0.2 }} />
                  <m.path d={`M${q1 + 0.5} ${lastIn + 1}V${TRUNK}`} variants={draw} custom={{ d: TL.busIn, t: 0.2 }} />
                  <m.path d={`M${q1} ${TRUNK + 0.5}H${eL - AL}`} variants={draw} custom={{ d: TL.trunkIn, t: 0.2 }} />
                </g>
                <m.g variants={fade} custom={{ d: TL.trunkIn - 0.02, t: 0.1 }} className="fill-ink">
                  <rect x={q1 - 2} y={TRUNK - 2} width={5} height={5} />
                </m.g>
                <m.path d={arrowRight(eL, TRUNK)} className="fill-ink" variants={fade} custom={{ d: TL.trunkIn + 0.17, t: 0.1 }} />

                {/* Engine: outline first, then it fills when the inputs arrive */}
                <m.path
                  d={chamferPath(eL, TOP, eR, STACK_BOTTOM, CH_ENGINE)}
                  className="fill-white stroke-line-strong"
                  variants={fade}
                  custom={{ d: TL.engineOutline }}
                />
                <m.path
                  d={chamferPath(eL, TOP, eR, STACK_BOTTOM, CH_ENGINE)}
                  className="fill-blue-deep stroke-blue-deep"
                  variants={fade}
                  custom={{ d: TL.engineFill, t: 0.4 }}
                />
                <m.g variants={fade} custom={{ d: TL.engineText, t: 0.4 }}>
                  <text className="fill-white font-sans" style={{ fontSize: g.title, fontWeight: 500, letterSpacing: '-0.015em' }}>
                    {p.engineTitle.map((line, i) => (
                      <tspan key={line} x={eL + 24} y={TOP + 24 + Math.round(g.title * 0.74) + i * Math.round(g.title * 1.17)}>
                        {line}
                      </tspan>
                    ))}
                  </text>
                </m.g>
                <g className="stroke-line-on-dark">
                  <m.path d={`M${eL + 1} ${gridTop + 0.5}H${eR - 1}`} variants={draw} custom={{ d: TL.engineText, t: 0.3 }} />
                  <m.path d={`M${eL + 1} ${gridTop + NH + 0.5}H${eR - 1}`} variants={draw} custom={{ d: TL.engineText + 0.05, t: 0.3 }} />
                  <m.path d={`M${q2 + 0.5} ${gridTop + 1}V${STACK_BOTTOM - 1}`} variants={draw} custom={{ d: TL.engineText + 0.1, t: 0.2 }} />
                </g>
                {p.engineVerbs.map((verb, i) => {
                  const [x, y] = engineVerbCells[i]
                  return (
                    <m.g key={verb} variants={fade} custom={{ d: TL.engineText + 0.1 + i * 0.05 }} className="font-mono" style={{ fontSize: FS }}>
                      <text x={x + 24} y={y + NH / 2 + 4.5} className="fill-on-dark-muted">
                        {String(i + 1).padStart(2, '0')}
                      </text>
                      <text x={x + 24 + 2 * ADV + 14} y={y + NH / 2 + 4.5} className="fill-white" style={{ fontWeight: 500, letterSpacing: TRACK }}>
                        {verb.toUpperCase()}
                      </text>
                    </m.g>
                  )
                })}

                {/* Trunk out, bus (drawn outwards from the trunk), stubs and arrowheads */}
                <g className="stroke-ink">
                  <m.path d={`M${eR} ${TRUNK + 0.5}H${q3 + 1}`} variants={draw} custom={{ d: TL.trunkOut, t: 0.15 }} />
                  <m.path d={`M${q3 + 0.5} ${TRUNK + 1}V${g.outs[0] + NH / 2}`} variants={draw} custom={{ d: TL.busOut, t: 0.14 }} />
                  <m.path d={`M${q3 + 0.5} ${TRUNK}V${lastOut + 1}`} variants={draw} custom={{ d: TL.busOut, t: 0.14 }} />
                  {g.outs.map((top) => (
                    <m.path
                      key={top}
                      d={`M${q3} ${top + NH / 2 + 0.5}H${outL - AL}`}
                      variants={draw}
                      custom={{ d: TL.stubsOut, t: 0.14 }}
                    />
                  ))}
                </g>
                <m.g variants={fade} custom={{ d: TL.busOut - 0.02, t: 0.1 }} className="fill-ink">
                  <rect x={q3 - 2} y={TRUNK - 2} width={5} height={5} />
                </m.g>
                <m.g variants={fade} custom={{ d: TL.stubsOut + 0.12, t: 0.1 }} className="fill-ink">
                  {g.outs.map((top) => (
                    <path key={top} d={arrowRight(outL, top + NH / 2)} />
                  ))}
                </m.g>

                {/* Outcomes */}
                {p.outcomes.map((label, k) => {
                  const top = g.outs[k]
                  return (
                    <m.g key={label} variants={rise} custom={{ d: TL.outcomes + k * TL.outcomeStep }}>
                      <path d={chamferPath(outL, top, W, top + NH, CH_NODE)} className="fill-white stroke-line-strong" />
                      <NodeLabel x={outL + PAD} centre={top + NH / 2} lines={wrap(label, outW)} />
                    </m.g>
                  )
                })}

                {/* Return loop: dashed, from the outcomes back along the bottom into the input bus */}
                <path d={returnDashed} mask={`url(#${maskId})`} className="stroke-ink-muted" strokeDasharray="4 3" />
                <m.path
                  d={arrowUp(q1, lastIn + 1)}
                  className="fill-ink-muted"
                  variants={fade}
                  custom={{ d: TL.returnLine + 0.5, t: 0.12 }}
                />
                <m.g variants={fade} custom={{ d: TL.returnLabel }}>
                  <rect x={gapL} y={RETURN_Y - 9} width={gapR - gapL} height={19} className="fill-white" />
                  <text
                    x={q2}
                    y={RETURN_Y + 4.5}
                    textAnchor="middle"
                    className="fill-ink-muted font-mono"
                    style={{ fontSize: FS }}
                  >
                    {p.returnLabel}
                  </text>
                </m.g>

                {/* Delivery strip, separated by a hairline; one station on each quarter line */}
                <m.path
                  d={`M0 ${RULE_Y + 0.5}H${W}`}
                  className="stroke-line-strong"
                  variants={growX}
                  custom={{ d: TL.delivered, t: 0.5 }}
                  // Motion sets an SVG element's transform origin itself, so a CSS transformOrigin is ignored
                  style={{ originX: 0 }}
                />
                <m.g variants={fade} custom={{ d: TL.delivered + 0.15 }} className="font-mono" style={{ fontSize: FS }}>
                  <text x={0} y={deliveredMid + 4.5} className="fill-ink-muted" style={{ fontWeight: 500, letterSpacing: TRACK }}>
                    {p.delivered.label.toUpperCase()}
                  </text>
                  {p.delivered.items.map((item, i) => {
                    const x = [q1, q2, q3][i]
                    return (
                      <g key={item}>
                        <rect x={x - 2} y={deliveredMid - 2} width={5} height={5} className="fill-blue-signal" />
                        <text x={x + 14} y={deliveredMid + 4.5} className="fill-ink">
                          {item}
                        </text>
                      </g>
                    )
                  })}
                </m.g>
              </m.svg>
            )}

            {/* Scroll snap points: inputs, engine, outcomes */}
            <span aria-hidden className="absolute top-0 left-0 h-px w-px snap-start" />
            <span aria-hidden className="absolute top-0 left-1/2 h-px w-px snap-center" />
            <span aria-hidden className="absolute top-0 right-0 h-px w-px snap-end" />
          </div>
        </div>
      </div>
    </div>
  )
}

function NodeLabel({ x, centre, lines }: { x: number; centre: number; lines: string[] }) {
  const first = centre + 4.5 - ((lines.length - 1) * LEAD) / 2
  return (
    <text className="fill-ink font-mono" style={{ fontSize: FS }}>
      {lines.map((line, i) => (
        <tspan key={line} x={x} y={first + i * LEAD}>
          {line}
        </tspan>
      ))}
    </text>
  )
}
