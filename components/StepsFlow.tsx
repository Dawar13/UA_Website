'use client'

import { m, useInView, useMotionValue, useMotionValueEvent, useScroll, useTransform } from 'motion/react'
import { useRef, type ReactNode, type RefObject } from 'react'
import { MQ, useMediaQuery } from '@/lib/useMediaQuery'
import { useReducedMotion } from '@/lib/useReducedMotion'
import { Cascade, useCascade } from './Cascade'
import { EASE_IN_OUT, EASE_OUT, T_FAST } from './Reveal'

export type Step = { number: string; title: string; body: string; icon: ReactNode }

/*
 * One list, two drawings of the same flow.
 *
 * Tablet and desktop: the flow line runs across the top of the cells. It draws
 * left to right at an even pace, like a plotter pen, and each cell slides in
 * from the left as the line's tip reaches it, so the five steps read in order
 * in about one second. Linear, so the tip's position is known at every moment:
 * a cell in the line's row starts when the tip reaches its left edge.
 *
 * Phones: the cells stack, so the line turns and runs down their left edge,
 * arrowhead at the bottom. Scroll draws it: its tip sits at PHONE_TIP of the
 * viewport height and never retracts. Each step branches off it when the tip
 * reaches the step's tick: the tick draws out from the line and the step
 * slides in from it, the same travel as on desktop.
 */
const LINE_S = 0.8
const LINE_EASE = 'linear'
/** Time for the tip to cross one desktop column; also the pace of rows below the line */
const CELL_STEP = LINE_S / 5
/** The tip clears the cell's left rule and reaches its numeral */
const CELL_LEAD = 0.02
const CELL_S = 0.3
const CELL_TRAVEL = 14
const RULE_S = 0.4
/** Phones: where the tip of the vertical line sits, as a share of the viewport height */
const PHONE_TIP = 0.75
/** The same line as an IntersectionObserver margin, the viewport's bottom pulled up to the tip (1 - PHONE_TIP) */
const PHONE_TIP_MARGIN = '0px 0px -25% 0px'
const TICK_S = 0.2

// Separators per cell for 1 / 2 / 5 columns (phone / tablet / desktop).
// The flow line is the top rule of the first row at every size; on phones the
// vertical line ties the steps together, so they have no separators.
const LEFT_RULE = ['hidden', 'hidden md:block', 'hidden lg:block', 'hidden md:block', 'hidden lg:block']
const TOP_RULE = ['hidden', 'hidden', 'hidden md:block lg:hidden', 'hidden md:block lg:hidden', 'hidden md:block lg:hidden']
const PAD = ['md:pl-0', 'md:pl-6', 'md:pl-0 lg:pl-6', 'md:pl-6', 'md:pl-0 lg:pl-6']

/**
 * When cell i starts, in seconds after the line (tablet and desktop). Cells
 * under the line (the first row) wait for its tip; cells in the rows below
 * follow at the same pace, one after another, in reading order.
 */
function cellOffset(i: number, cols: number): number {
  if (i === 0) return 0
  if (i < cols) return (LINE_S * i) / cols + CELL_LEAD
  return (LINE_S * (cols - 1)) / cols + (i - cols + 1) * CELL_STEP
}

export function StepsFlow({ steps }: { steps: Step[] }) {
  // Reduced motion: everything at once. Motion already drops the travel and the
  // rule draws (transforms); the delays go too, so nothing waits on the line.
  const reduced = useReducedMotion()
  const desktop = useMediaQuery(MQ.desktop)
  const tablet = useMediaQuery(MQ.tablet)
  const cols = desktop ? steps.length : 2
  // The line starts when the first cell comes into view, not when the 1px line
  // itself does, so on desktop the line and the whole row share one moment.
  const firstCell = useRef<HTMLLIElement>(null)
  const list = useRef<HTMLDivElement>(null)
  return (
    <Cascade>
      <FlowLine watch={firstCell} reduced={reduced} />
      {/* Static from 768px, so the table's white ground stays under the flow line's arrowhead */}
      <div ref={list} className="relative pb-6 md:static md:pb-0">
        <PhoneLine list={list} reduced={reduced} />
        {/* A table drawn over the sheet: its white ground stops the construction lines */}
        <ol className="grid grid-cols-1 gap-y-9 md:grid-cols-2 md:gap-y-0 md:bg-white lg:grid-cols-5">
          {steps.map((step, i) => (
            <StepCell
              key={step.number}
              step={step}
              index={i}
              offset={cellOffset(i, cols)}
              phone={!tablet}
              reduced={reduced}
              cellRef={i === 0 ? firstCell : undefined}
            />
          ))}
        </ol>
      </div>
      <BottomRule reduced={reduced} />
    </Cascade>
  )
}

/** One hairline across the top of all five cells, ending in a filled arrowhead (tablet and desktop). */
function FlowLine({ watch, reduced }: { watch: RefObject<HTMLLIElement | null>; reduced: boolean }) {
  const delay = useCascade(watch, 0)
  const play = delay !== null
  const d = reduced ? 0 : (delay ?? 0)
  return (
    <div aria-hidden className="relative hidden h-px text-ink md:block">
      <m.div
        data-reveal
        className="absolute inset-0 bg-current"
        style={{ transformOrigin: '0% 50%' }}
        initial={{ scaleX: 0 }}
        animate={play ? { scaleX: 1 } : undefined}
        transition={{ duration: LINE_S, ease: LINE_EASE, delay: d }}
      />
      <m.svg
        data-reveal
        width="8"
        height="7"
        viewBox="0 0 8 7"
        className="absolute right-0 -top-[3px]"
        initial={{ opacity: 0 }}
        animate={play ? { opacity: 1 } : undefined}
        transition={{ duration: T_FAST, delay: reduced ? 0 : d + LINE_S - 0.06 }}
      >
        <path d="M8 3.5L0 0V7Z" fill="currentColor" />
      </m.svg>
    </div>
  )
}

/**
 * Phones: the flow line down the left edge of the stacked steps, drawn by
 * scroll. Progress runs from the list's top reaching the tip line to its
 * bottom reaching it, and only ever grows, so the line never undraws.
 */
function PhoneLine({ list, reduced }: { list: RefObject<HTMLDivElement | null>; reduced: boolean }) {
  const { scrollYProgress } = useScroll({
    target: list,
    offset: [`start ${PHONE_TIP * 100}%`, `end ${PHONE_TIP * 100}%`],
  })
  const drawn = useMotionValue(0)
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    if (v > drawn.get()) drawn.set(v)
  })
  const arrow = useTransform(drawn, [0.97, 1], [0, 1])

  return (
    <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-px text-ink md:hidden">
      <m.div
        data-reveal
        className="absolute inset-0 bg-current"
        style={{ transformOrigin: '50% 0%', scaleY: reduced ? 1 : drawn }}
      />
      <m.svg
        data-reveal
        width="7"
        height="8"
        viewBox="0 0 7 8"
        className="absolute -left-[3px] bottom-0 max-w-none"
        style={{ opacity: reduced ? 1 : arrow }}
      >
        <path d="M3.5 8L0 0H7Z" fill="currentColor" />
      </m.svg>
    </div>
  )
}

/** Closes the table so the construction lines resume from a line; it trails the flow line by one column. */
function BottomRule({ reduced }: { reduced: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const delay = useCascade(ref, CELL_STEP)
  return (
    <div ref={ref} aria-hidden className="relative hidden h-px md:block">
      <m.div
        data-reveal
        className="absolute inset-0 bg-line"
        style={{ transformOrigin: '0% 50%' }}
        initial={{ scaleX: 0 }}
        animate={delay !== null ? { scaleX: 1 } : undefined}
        transition={{ duration: LINE_S, ease: LINE_EASE, delay: reduced ? 0 : (delay ?? 0) }}
      />
    </div>
  )
}

function StepCell({
  step,
  index,
  offset,
  phone,
  reduced,
  cellRef,
}: {
  step: Step
  index: number
  offset: number
  phone: boolean
  reduced: boolean
  cellRef?: RefObject<HTMLLIElement | null>
}) {
  const own = useRef<HTMLLIElement>(null)
  const ref = cellRef ?? own
  // Tablet and desktop: a shared clock; a cell scrolled to later plays at once (Cascade).
  const delay = useCascade(ref, offset)
  // Phones: the moment the line's tip reaches this step's tick. The tick is
  // display:none from 768px, so this never fires there.
  const tick = useRef<HTMLSpanElement>(null)
  const tipped = useInView(tick, { once: true, margin: PHONE_TIP_MARGIN })
  const play = reduced || (phone ? tipped : delay !== null)
  const d = reduced || phone ? 0 : (delay ?? 0)

  return (
    <li ref={ref} className={`relative pl-7 md:pt-8 md:pb-10 md:pr-6 ${PAD[index]}`}>
      {/* phones: the step's tick on the vertical line, centred on the numeral and icon row */}
      <m.span
        ref={tick}
        aria-hidden
        data-reveal
        className="absolute left-0 top-4 h-px w-4 bg-current text-ink md:hidden"
        style={{ transformOrigin: '0% 50%' }}
        initial={{ scaleX: 0 }}
        animate={play ? { scaleX: 1 } : undefined}
        transition={{ duration: TICK_S, ease: EASE_OUT }}
      />
      <m.span
        aria-hidden
        data-reveal
        className={`absolute inset-y-0 left-0 w-px bg-line ${LEFT_RULE[index]}`}
        style={{ transformOrigin: '50% 0%' }}
        initial={{ scaleY: 0 }}
        animate={play ? { scaleY: 1 } : undefined}
        transition={{ duration: RULE_S, ease: EASE_IN_OUT, delay: d }}
      />
      <m.span
        aria-hidden
        data-reveal
        className={`absolute inset-x-0 top-0 h-px bg-line ${TOP_RULE[index]}`}
        style={{ transformOrigin: '0% 50%' }}
        initial={{ scaleX: 0 }}
        animate={play ? { scaleX: 1 } : undefined}
        transition={{ duration: RULE_S, ease: EASE_IN_OUT, delay: d }}
      />
      <m.div
        data-reveal
        initial={{ opacity: 0, x: -CELL_TRAVEL }}
        animate={play ? { opacity: 1, x: 0 } : undefined}
        transition={{ duration: reduced ? T_FAST : CELL_S, ease: EASE_OUT, delay: d }}
      >
        {/* phones: numeral and icon share one row; from 768px they stack as before */}
        <div className="flex h-8 items-center gap-4 md:block md:h-auto">
          <p className="t-numeral text-ink">{step.number}</p>
          <div className="text-ink md:mt-8">{step.icon}</div>
        </div>
        <h3 className="t-title mt-3 md:mt-8">{step.title}</h3>
        <p className="t-small measure mt-2 text-ink-muted md:mt-3">{step.body}</p>
      </m.div>
    </li>
  )
}
