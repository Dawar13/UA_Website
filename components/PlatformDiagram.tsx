'use client'

import { m, useInView, type Variants } from 'motion/react'
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { SvgGlowCells } from './glow/GlowCells'
import { JS_PENDING, JsPendingStyle, failsafeFired } from './JsPending'
import { EASE_IN_OUT, EASE_OUT } from './Reveal'

export type PlatformDiagramProps = {
  bands: { inputs: string; engine: string; outcomes: string }
  inputs: readonly string[]
  engineTitle: readonly string[]
  engineVerbs: readonly string[]
  outcomes: readonly string[]
  returnLabel: string
  delivered: { label: string; items: readonly string[] }
  title: string
}

// ---------------------------------------------------------------------------
// One drawing in two orientations. From 1024px it reads left to right
// (PlatformDiagram); below that it is turned to read top to bottom
// (PlatformDiagramVertical). Both are laid out in real pixels for the width
// they are given, so type and hairlines are never scaled, and both share the
// node style, the connectors and the entrance timeline below.
// ---------------------------------------------------------------------------

const FS = 12 // node labels, IBM Plex Mono
const ADV = FS * 0.6 // Plex Mono advance width
const TRACK = FS * 0.08 // label tracking, as t-label
const LEAD = 14 // two-line node labels
const PAD = 14 // text inset inside nodes
const CH_NODE = 12 // --chamfer-s
const CH_ENGINE = 20 // --chamfer-m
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

/** Filled arrowheads, tip at the given coordinate, on the hairline of pixel row `row` or column `col`. */
const arrowRight = (x: number, row: number) => `M${x} ${row + 0.5}L${x - AL} ${row + 0.5 - AW}V${row + 0.5 + AW}Z`
const arrowLeft = (x: number, row: number) => `M${x} ${row + 0.5}L${x + AL} ${row + 0.5 - AW}V${row + 0.5 + AW}Z`
const arrowUp = (col: number, y: number) => `M${col + 0.5} ${y}L${col + 0.5 - AW} ${y + AL}H${col + 0.5 + AW}Z`
const arrowDown = (col: number, y: number) => `M${col + 0.5} ${y}L${col + 0.5 - AW} ${y - AL}H${col + 0.5 + AW}Z`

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

// ---------------------------------------------------------------------------
// Timeline, in seconds at the original pace (about 2.3s in all; played at
// PACE, so about 1.2s), shared by both orientations:
// inputs reveal, connectors draw towards the engine, the engine fills,
// connectors continue to the outcomes, outcomes reveal, then the return line
// draws back to the inputs.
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

/**
 * Playback pace. Every delay and duration in the timeline above (and in each
 * element's `custom`) is written at the original 2.3s pace and multiplied by
 * this, so the whole drawing speeds up evenly. At 0.5 it completes in about
 * 1.2s, quick enough that a fast scroll never leaves it half drawn (founder).
 */
const PACE = 0.5

const fade: Variants = {
  hidden: { opacity: 0 },
  show: ({ d, t = 0.35 }: C) => ({ opacity: 1, transition: { delay: d * PACE, duration: t * PACE, ease: EASE_OUT } }),
}

const rise: Variants = {
  hidden: { opacity: 0, y: 8 },
  show: ({ d, t = 0.4 }: C) => ({ opacity: 1, y: 0, transition: { delay: d * PACE, duration: t * PACE, ease: EASE_OUT } }),
}

const draw: Variants = {
  hidden: { pathLength: 0, opacity: 0 },
  show: ({ d, t = 0.22 }: C) => ({
    pathLength: 1,
    opacity: 1,
    transition: {
      pathLength: { delay: d * PACE, duration: t * PACE, ease: 'linear' },
      opacity: { delay: d * PACE, duration: 0.01 },
    },
  }),
}

const drawEased: Variants = {
  hidden: draw.hidden,
  show: ({ d, t = 0.5 }: C) => ({
    pathLength: 1,
    opacity: 1,
    transition: {
      pathLength: { delay: d * PACE, duration: t * PACE, ease: EASE_IN_OUT },
      opacity: { delay: d * PACE, duration: 0.01 },
    },
  }),
}

const growX: Variants = {
  hidden: { scaleX: 0 },
  show: ({ d, t = 0.5 }: C) => ({ scaleX: 1, transition: { delay: d * PACE, duration: t * PACE, ease: EASE_IN_OUT } }),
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

/** Measured width, play state and refs shared by both orientations. */
function useDiagram(defaultW: number, minW: number, amount: number) {
  const outer = useRef<HTMLDivElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const [W, setW] = useState(defaultW)
  const [mode, setMode] = useState<Mode>(() => (typeof window === 'undefined' ? 'static' : 'pending'))
  const [ready, setReady] = useState(false)
  const inView = useInView(outer, { once: true, amount })

  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const measure = () => setW(Math.max(minW, Math.round(el.getBoundingClientRect().width)))
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [minW])

  useEffect(() => {
    // Stay static for reduced motion, or if the CSS safety net already showed the diagram
    const shown = box.current ? failsafeFired(box.current) : false
    setMode(!shown && !window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'armed' : 'static')
    setReady(true)
  }, [])

  useEffect(() => {
    if (inView && mode === 'armed') setMode('play')
  }, [inView, mode])

  return { outer, box, W, mode, ready }
}

/** The wrapper, the JS_PENDING handling and the pending/live swap, shared by both orientations. */
function DiagramShell({
  d,
  svgProps,
  children,
}: {
  d: ReturnType<typeof useDiagram>
  svgProps: Record<string, unknown>
  children: ReactNode
}) {
  const { outer, box, mode, ready } = d
  return (
    <div ref={outer} className="relative">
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
            {children}
          </m.svg>
        )}
      </div>
    </div>
  )
}

// ===========================================================================
// Horizontal, from 1024px. Horizontal positions follow the sheet: the two
// buses sit on the quarter construction lines and the engine is centred on
// the half line. Type sizes are fixed; the vertical rhythm grows a little on
// wide screens so the engine never thins into a banner.
// ===========================================================================

/** Content width at 1440px, used for the server render */
const DEFAULT_W = 1296
/** Narrowest layout; the horizontal drawing is shown from 1024px, where the content box is 912px */
const MIN_W = 880
const TOP = 44 // first node row, below the band labels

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

export function PlatformDiagram(p: PlatformDiagramProps) {
  const d = useDiagram(DEFAULT_W, MIN_W, 0.15)
  const { W } = d
  const maskId = `ret${useId().replace(/[^a-zA-Z0-9]/g, '')}`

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
    <DiagramShell d={d} svgProps={svgProps}>
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
          <m.path d={returnPath} stroke="white" strokeWidth="9" variants={drawEased} custom={{ d: TL.returnLine, t: 0.55 }} />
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
          <m.path key={top} d={`M${inR} ${top + NH / 2 + 0.5}H${q1 + 1}`} variants={draw} custom={{ d: TL.stubsIn, t: 0.22 }} />
        ))}
        <m.path d={`M${q1 + 0.5} ${g.inputs[0] + NH / 2}V${TRUNK + 1}`} variants={draw} custom={{ d: TL.busIn, t: 0.2 }} />
        <m.path d={`M${q1 + 0.5} ${lastIn + 1}V${TRUNK}`} variants={draw} custom={{ d: TL.busIn, t: 0.2 }} />
        <m.path d={`M${q1} ${TRUNK + 0.5}H${eL - AL}`} variants={draw} custom={{ d: TL.trunkIn, t: 0.2 }} />
      </g>
      <m.g variants={fade} custom={{ d: TL.trunkIn - 0.02, t: 0.1 }} className="fill-ink">
        <rect x={q1 - 2} y={TRUNK - 2} width={5} height={5} />
      </m.g>
      <m.path d={arrowRight(eL, TRUNK)} className="fill-ink" variants={fade} custom={{ d: TL.trunkIn + 0.17, t: 0.1 }} />

      {/* Engine: outline first, then it fills when the inputs arrive. Its fill, text and grid are a dark surface, for the cursor. */}
      <m.path d={chamferPath(eL, TOP, eR, STACK_BOTTOM, CH_ENGINE)} className="fill-white stroke-line-strong" variants={fade} custom={{ d: TL.engineOutline }} />
      <m.path d={chamferPath(eL, TOP, eR, STACK_BOTTOM, CH_ENGINE)} className="fill-blue-deep stroke-blue-deep" data-surface="dark" variants={fade} custom={{ d: TL.engineFill, t: 0.4 }} />
      {/* Glowing cells under a fine pointer, landing with the fill */}
      <m.g data-surface="dark" variants={fade} custom={{ d: TL.engineFill, t: 0.4 }}>
        <SvgGlowCells x={eL} y={TOP} w={eR - eL} h={STACK_BOTTOM - TOP} chamfer={CH_ENGINE} />
      </m.g>
      <m.g data-surface="dark" variants={fade} custom={{ d: TL.engineText, t: 0.4 }}>
        <text className="fill-white font-sans" style={{ fontSize: g.title, fontWeight: 500, letterSpacing: '-0.015em' }}>
          {p.engineTitle.map((line, i) => (
            <tspan key={line} x={eL + 24} y={TOP + 24 + Math.round(g.title * 0.74) + i * Math.round(g.title * 1.17)}>
              {line}
            </tspan>
          ))}
        </text>
      </m.g>
      <g className="stroke-line-on-dark" data-surface="dark">
        <m.path d={`M${eL + 1} ${gridTop + 0.5}H${eR - 1}`} variants={draw} custom={{ d: TL.engineText, t: 0.3 }} />
        <m.path d={`M${eL + 1} ${gridTop + NH + 0.5}H${eR - 1}`} variants={draw} custom={{ d: TL.engineText + 0.05, t: 0.3 }} />
        <m.path d={`M${q2 + 0.5} ${gridTop + 1}V${STACK_BOTTOM - 1}`} variants={draw} custom={{ d: TL.engineText + 0.1, t: 0.2 }} />
      </g>
      <EngineVerbs verbs={p.engineVerbs} cells={engineVerbCells} inset={24} rowH={NH} />

      {/* Trunk out, bus (drawn outwards from the trunk), stubs and arrowheads */}
      <g className="stroke-ink">
        <m.path d={`M${eR} ${TRUNK + 0.5}H${q3 + 1}`} variants={draw} custom={{ d: TL.trunkOut, t: 0.15 }} />
        <m.path d={`M${q3 + 0.5} ${TRUNK + 1}V${g.outs[0] + NH / 2}`} variants={draw} custom={{ d: TL.busOut, t: 0.14 }} />
        <m.path d={`M${q3 + 0.5} ${TRUNK}V${lastOut + 1}`} variants={draw} custom={{ d: TL.busOut, t: 0.14 }} />
        {g.outs.map((top) => (
          <m.path key={top} d={`M${q3} ${top + NH / 2 + 0.5}H${outL - AL}`} variants={draw} custom={{ d: TL.stubsOut, t: 0.14 }} />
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
      <m.path d={arrowUp(q1, lastIn + 1)} className="fill-ink-muted" variants={fade} custom={{ d: TL.returnLine + 0.5, t: 0.12 }} />
      <m.g variants={fade} custom={{ d: TL.returnLabel }}>
        <rect x={gapL} y={RETURN_Y - 9} width={gapR - gapL} height={19} className="fill-white" />
        <text x={q2} y={RETURN_Y + 4.5} textAnchor="middle" className="fill-ink-muted font-mono" style={{ fontSize: FS }}>
          {p.returnLabel}
        </text>
      </m.g>

      {/* Delivery strip, separated by a hairline; one station on each quarter line */}
      <DeliveryRule y={RULE_Y} W={W} />
      <m.g variants={fade} custom={{ d: TL.delivered + 0.15 }} className="font-mono" style={{ fontSize: FS }}>
        <text x={0} y={deliveredMid + 4.5} className="fill-ink-muted" style={{ fontWeight: 500, letterSpacing: TRACK }}>
          {p.delivered.label.toUpperCase()}
        </text>
        {p.delivered.items.map((item, i) => (
          <Station key={item} x={[q1, q2, q3][i]} mid={deliveredMid} label={item} />
        ))}
      </m.g>
    </DiagramShell>
  )
}

// ===========================================================================
// Vertical, below 1024px: the same drawing turned to read top to bottom.
//
//   A spine runs down the left. The inputs stub into it, it drops into the
//   engine, leaves the engine and feeds the outcomes. The return line leaves
//   the foot of the spine, runs along the bottom, up a lane on the right
//   (with its label set along it) and back into the spine just above the
//   engine, where the inputs join it. Phones use the full content width; from
//   600px the drawing stops at the 75% construction line, which carries the
//   return lane, so tablets keep the nodes at a readable length.
//
//   Every vertical measure is fixed, so the height is the same at every width
//   and the server markup (laid out for a 360px phone) never shifts the page.
// ===========================================================================

/** Content width at 360px (16px margin and gutter), used for the server render */
const V_DEFAULT_W = 296
const V_MIN_W = 240
const V = {
  top: 32, // first input row, below the band label
  nh: 36, // node height
  ng: 8, // gap between nodes
  spine: 12, // the spine's pixel column
  stub: 16, // spine to the nodes' left edge
  lane: 12, // return lane, this far inside the drawing's right edge; nodes stop as far again inside it
  gap: 24, // last node of a stack to the junction row or the return run
  trunk: 44, // junction row to the engine, and the engine to the first outcome
  engine: 160, // engine height
  rule: 32, // return run to the delivery rule
  row: 22, // delivery strip row pitch
  label: 18, // band label baseline above its band
}

function layoutV(W: number, nIn: number, nOut: number, nItems: number) {
  const P = V.nh + V.ng
  const Wd = W >= 600 ? Math.round(W * 0.75) + V.lane : W // drawing width
  const xS = V.spine
  const nodeL = V.spine + V.stub
  const xR = Wd - V.lane
  const nodeR = xR - V.lane
  const inputs = Array.from({ length: nIn }, (_, i) => V.top + i * P)
  const j1 = V.top + nIn * P - V.ng + V.gap // the inputs and the return join the spine here
  const eTop = j1 + V.trunk
  const eBottom = eTop + V.engine
  const outTop = eBottom + V.trunk
  const outs = Array.from({ length: nOut }, (_, i) => outTop + i * P)
  const retY = outTop + nOut * P - V.ng + V.gap
  const ruleY = retY + V.rule
  const rowMid = ruleY + 26
  const H = rowMid + (nItems - 1) * V.row + 22
  const roomy = Wd >= 400
  return {
    Wd,
    xS,
    xR,
    nodeL,
    nodeR,
    inputs,
    outs,
    j1,
    eTop,
    eBottom,
    outTop,
    retY,
    ruleY,
    rowMid,
    H,
    mid: Math.round(nodeR / 2), // engine verb grid divider
    half: Math.round(W / 2), // delivery stations, on the half line
    title: roomy ? 24 : 20,
    inset: roomy ? 24 : 18,
  }
}

export function PlatformDiagramVertical(p: PlatformDiagramProps) {
  const d = useDiagram(V_DEFAULT_W, V_MIN_W, 0.12)
  const { W } = d
  const maskId = `vret${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const g = layoutV(W, p.inputs.length, p.outcomes.length, p.delivered.items.length)
  const { H, xS, xR, nodeL, nodeR, j1, eTop, eBottom, retY } = g
  const NH = V.nh
  const nodeW = nodeR - nodeL
  const firstOut = g.outs[0] + NH / 2
  const lastOut = g.outs[g.outs.length - 1] + NH / 2

  // Return: down from the foot of the spine, along the bottom, up the lane, back into the spine
  const labelLen = mono(p.returnLabel)
  const labelMid = Math.round((j1 + retY) / 2)
  const gapT = Math.round(labelMid - labelLen / 2 - 12)
  const gapB = Math.round(labelMid + labelLen / 2 + 12)
  const returnHead = `M${xS + 0.5} ${lastOut + 1}V${retY + 0.5}H${xR + 0.5}V`
  const returnTail = `V${j1 + 0.5}H${xS + 1 + AL}`
  const returnPath = `${returnHead}${j1 + 0.5}H${xS + 1 + AL}`
  const returnDashed = `${returnHead}${gapB}M${xR + 0.5} ${gapT}${returnTail}`

  const gridTop = eBottom - 2 * NH
  const engineVerbCells = [
    [0, gridTop],
    [g.mid, gridTop],
    [0, gridTop + NH],
    [g.mid, gridTop + NH],
  ] as const

  const svgProps = {
    role: 'img',
    'aria-label': p.title,
    width: W,
    height: H,
    viewBox: `0 0 ${W} ${H}`,
    // Fixed height and no scaling: before hydration the server drawing sits at its own size, top left
    preserveAspectRatio: 'xMinYMin meet',
    className: 'block w-full',
    fill: 'none',
  } as const

  return (
    <DiagramShell d={d} svgProps={svgProps}>
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
          <m.path d={returnPath} stroke="white" strokeWidth="9" variants={drawEased} custom={{ d: TL.returnLine, t: 0.55 }} />
        </mask>
      </defs>

      {/* Band labels, each just above its band and clear of the spine */}
      <m.g variants={fade} custom={{ d: TL.bands }} className="fill-ink-muted font-mono" style={{ fontSize: FS, fontWeight: 500, letterSpacing: TRACK }}>
        <text x={nodeL} y={V.top - V.label}>
          {p.bands.inputs.toUpperCase()}
        </text>
        <text x={nodeL} y={eTop - V.label}>
          {p.bands.engine.toUpperCase()}
        </text>
        <text x={nodeL} y={g.outTop - V.label}>
          {p.bands.outcomes.toUpperCase()}
        </text>
      </m.g>

      {/* Inputs */}
      {p.inputs.map((label, k) => {
        const top = g.inputs[k]
        return (
          <m.g key={label} variants={rise} custom={{ d: TL.inputs + k * TL.inputStep }}>
            <path d={chamferPath(nodeL, top, nodeR, top + NH, CH_NODE)} className="fill-white stroke-line-strong" />
            <NodeLabel x={nodeL + PAD} centre={top + NH / 2} lines={wrap(label, nodeW)} />
          </m.g>
        )
      })}

      {/* Input stubs into the spine, the spine down to the junction row, and the trunk into the engine */}
      <g className="stroke-ink">
        {g.inputs.map((top) => (
          <m.path key={top} d={`M${nodeL} ${top + NH / 2 + 0.5}H${xS}`} variants={draw} custom={{ d: TL.stubsIn, t: 0.18 }} />
        ))}
        <m.path d={`M${xS + 0.5} ${g.inputs[0] + NH / 2}V${j1 + 1}`} variants={draw} custom={{ d: TL.busIn, t: 0.2 }} />
        <m.path d={`M${xS + 0.5} ${j1}V${eTop - AL}`} variants={draw} custom={{ d: TL.trunkIn, t: 0.17 }} />
      </g>
      <m.path d={arrowDown(xS, eTop)} className="fill-ink" variants={fade} custom={{ d: TL.trunkIn + 0.17, t: 0.1 }} />

      {/* Engine: outline first, then it fills when the inputs arrive. It spans the spine, which enters at the top and leaves at the bottom. Its fill, text and grid are a dark surface, for the cursor. */}
      <m.path d={chamferPath(0, eTop, nodeR, eBottom, CH_ENGINE)} className="fill-white stroke-line-strong" variants={fade} custom={{ d: TL.engineOutline }} />
      <m.path d={chamferPath(0, eTop, nodeR, eBottom, CH_ENGINE)} className="fill-blue-deep stroke-blue-deep" data-surface="dark" variants={fade} custom={{ d: TL.engineFill, t: 0.4 }} />
      {/* Glowing cells under a fine pointer, landing with the fill */}
      <m.g data-surface="dark" variants={fade} custom={{ d: TL.engineFill, t: 0.4 }}>
        <SvgGlowCells x={0} y={eTop} w={nodeR} h={eBottom - eTop} chamfer={CH_ENGINE} />
      </m.g>
      <m.g data-surface="dark" variants={fade} custom={{ d: TL.engineText, t: 0.4 }}>
        <text className="fill-white font-sans" style={{ fontSize: g.title, fontWeight: 500, letterSpacing: '-0.015em' }}>
          {p.engineTitle.map((line, i) => (
            <tspan key={line} x={g.inset} y={eTop + g.inset + Math.round(g.title * 0.74) + i * Math.round(g.title * 1.17)}>
              {line}
            </tspan>
          ))}
        </text>
      </m.g>
      <g className="stroke-line-on-dark" data-surface="dark">
        <m.path d={`M1 ${gridTop + 0.5}H${nodeR - 1}`} variants={draw} custom={{ d: TL.engineText, t: 0.3 }} />
        <m.path d={`M1 ${gridTop + NH + 0.5}H${nodeR - 1}`} variants={draw} custom={{ d: TL.engineText + 0.05, t: 0.3 }} />
        <m.path d={`M${g.mid + 0.5} ${gridTop + 1}V${eBottom - 1}`} variants={draw} custom={{ d: TL.engineText + 0.1, t: 0.2 }} />
      </g>
      <EngineVerbs verbs={p.engineVerbs} cells={engineVerbCells} inset={g.inset} rowH={NH} />

      {/* The spine leaves the engine and feeds the outcomes: trunk, spine, stubs and arrowheads */}
      <g className="stroke-ink">
        <m.path d={`M${xS + 0.5} ${eBottom}V${firstOut + 1}`} variants={draw} custom={{ d: TL.trunkOut, t: 0.15 }} />
        <m.path d={`M${xS + 0.5} ${firstOut}V${lastOut + 1}`} variants={draw} custom={{ d: TL.busOut, t: 0.14 }} />
        {g.outs.map((top) => (
          <m.path key={top} d={`M${xS} ${top + NH / 2 + 0.5}H${nodeL - AL}`} variants={draw} custom={{ d: TL.stubsOut, t: 0.1 }} />
        ))}
      </g>
      <m.g variants={fade} custom={{ d: TL.stubsOut + 0.1, t: 0.1 }} className="fill-ink">
        {g.outs.map((top) => (
          <path key={top} d={arrowRight(nodeL, top + NH / 2)} />
        ))}
      </m.g>

      {/* Outcomes */}
      {p.outcomes.map((label, k) => {
        const top = g.outs[k]
        return (
          <m.g key={label} variants={rise} custom={{ d: TL.outcomes + k * TL.outcomeStep }}>
            <path d={chamferPath(nodeL, top, nodeR, top + NH, CH_NODE)} className="fill-white stroke-line-strong" />
            <NodeLabel x={nodeL + PAD} centre={top + NH / 2} lines={wrap(label, nodeW)} />
          </m.g>
        )
      })}

      {/* Return loop: dashed, round the bottom and up the right-hand lane into the spine above the engine */}
      <path d={returnDashed} mask={`url(#${maskId})`} className="stroke-ink-muted" strokeDasharray="4 3" />
      <m.path d={arrowLeft(xS + 1, j1)} className="fill-ink-muted" variants={fade} custom={{ d: TL.returnLine + 0.5, t: 0.12 }} />
      <m.g variants={fade} custom={{ d: TL.returnLabel }}>
        <rect x={xR - 9} y={gapT} width={19} height={gapB - gapT} className="fill-white" />
        {/* Set along the lane, reading upwards as the line runs */}
        <text
          transform={`translate(${xR + 5} ${labelMid}) rotate(-90)`}
          textAnchor="middle"
          className="fill-ink-muted font-mono"
          style={{ fontSize: FS }}
        >
          {p.returnLabel}
        </text>
      </m.g>

      {/* Delivery strip, separated by a hairline: the label, and the three stations stacked on the half line */}
      <DeliveryRule y={g.ruleY} W={W} />
      <m.g variants={fade} custom={{ d: TL.delivered + 0.15 }} className="font-mono" style={{ fontSize: FS }}>
        <text x={0} y={g.rowMid + 4.5} className="fill-ink-muted" style={{ fontWeight: 500, letterSpacing: TRACK }}>
          {p.delivered.label.toUpperCase()}
        </text>
        {p.delivered.items.map((item, i) => (
          <Station key={item} x={g.half} mid={g.rowMid + i * V.row} label={item} />
        ))}
      </m.g>
    </DiagramShell>
  )
}

// ---------------------------------------------------------------------------
// Shared pieces
// ---------------------------------------------------------------------------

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

/** The engine's four numbered verbs in a 2 by 2 grid of rows rowH high. */
function EngineVerbs({
  verbs,
  cells,
  inset,
  rowH,
}: {
  verbs: readonly string[]
  cells: readonly (readonly [number, number])[]
  inset: number
  rowH: number
}) {
  return verbs.map((verb, i) => {
    const [x, y] = cells[i]
    return (
      <m.g key={verb} data-surface="dark" variants={fade} custom={{ d: TL.engineText + 0.1 + i * 0.05 }} className="font-mono" style={{ fontSize: FS }}>
        <text x={x + inset} y={y + rowH / 2 + 4.5} className="fill-on-dark-muted">
          {String(i + 1).padStart(2, '0')}
        </text>
        <text x={x + inset + 2 * ADV + 14} y={y + rowH / 2 + 4.5} className="fill-white" style={{ fontWeight: 500, letterSpacing: TRACK }}>
          {verb.toUpperCase()}
        </text>
      </m.g>
    )
  })
}

/** The delivery strip's hairline, growing from the left. */
function DeliveryRule({ y, W }: { y: number; W: number }) {
  return (
    <m.path
      d={`M0 ${y + 0.5}H${W}`}
      className="stroke-line-strong"
      variants={growX}
      custom={{ d: TL.delivered, t: 0.5 }}
      // Motion sets an SVG element's transform origin itself, so a CSS transformOrigin is ignored
      style={{ originX: 0 }}
    />
  )
}

/** A delivery station: a small blue marker on x, then its name. */
function Station({ x, mid, label }: { x: number; mid: number; label: string }) {
  return (
    <g>
      <rect x={x - 2} y={mid - 2} width={5} height={5} className="fill-blue-signal" />
      <text x={x + 14} y={mid + 4.5} className="fill-ink">
        {label}
      </text>
    </g>
  )
}
