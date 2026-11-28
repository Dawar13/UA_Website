'use client'

import { m } from 'motion/react'
import { useRef, type ReactNode, type RefObject } from 'react'
import { MQ, useMediaQuery } from '@/lib/useMediaQuery'
import { useReducedMotion } from '@/lib/useReducedMotion'
import { Cascade, useCascade } from './Cascade'
import { EASE_IN_OUT, EASE_OUT, T_FAST } from './Reveal'

export type Step = { number: string; title: string; body: string; icon: ReactNode }

/**
 * The flow line draws left to right at an even pace, like a plotter pen, and
 * each cell slides in from the left as the line's tip reaches it, so the five
 * steps read in order in about one second. Linear, so the tip's position is
 * known at every moment: a cell in the line's row starts when the tip reaches
 * its left edge.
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

// Separators per cell for 1 / 2 / 5 columns (mobile / tablet / desktop).
// The flow line is the top rule of the first row at every size.
const LEFT_RULE = ['hidden', 'hidden md:block', 'hidden lg:block', 'hidden md:block', 'hidden lg:block']
const TOP_RULE = ['hidden', 'md:hidden', 'lg:hidden', 'lg:hidden', 'lg:hidden']
const PAD = ['', 'md:pl-6', 'lg:pl-6', 'md:pl-6', 'lg:pl-6']

/**
 * When cell i starts, in seconds after the line. Cells under the line (the
 * first row) wait for its tip; cells in the rows below (tablet and mobile)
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
  const cols = desktop ? steps.length : tablet ? 2 : 1
  // The line starts when the first cell comes into view, not when the 1px line
  // itself does, so on desktop the line and the whole row share one moment.
  const firstCell = useRef<HTMLLIElement>(null)
  return (
    <Cascade>
      <FlowLine watch={firstCell} reduced={reduced} />
      {/* A table drawn over the sheet: its white ground stops the construction lines */}
      <ol className="grid grid-cols-1 bg-white md:grid-cols-2 lg:grid-cols-5">
        {steps.map((step, i) => (
          <StepCell
            key={step.number}
            step={step}
            index={i}
            offset={cellOffset(i, cols)}
            reduced={reduced}
            cellRef={i === 0 ? firstCell : undefined}
          />
        ))}
      </ol>
      <BottomRule reduced={reduced} />
    </Cascade>
  )
}

/** One hairline across the top of all five cells, ending in a filled arrowhead. */
function FlowLine({ watch, reduced }: { watch: RefObject<HTMLLIElement | null>; reduced: boolean }) {
  const delay = useCascade(watch, 0)
  const play = delay !== null
  const d = reduced ? 0 : (delay ?? 0)
  return (
    <div aria-hidden className="relative h-px text-ink">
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

/** Closes the table so the construction lines resume from a line; it trails the flow line by one column. */
function BottomRule({ reduced }: { reduced: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const delay = useCascade(ref, CELL_STEP)
  return (
    <div ref={ref} aria-hidden className="relative h-px">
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
  reduced,
  cellRef,
}: {
  step: Step
  index: number
  offset: number
  reduced: boolean
  cellRef?: RefObject<HTMLLIElement | null>
}) {
  const own = useRef<HTMLLIElement>(null)
  const ref = cellRef ?? own
  // A cell scrolled to later (the stacked list on mobile) plays at once (Cascade).
  const delay = useCascade(ref, offset)
  const play = delay !== null
  const d = reduced ? 0 : (delay ?? 0)

  return (
    <li ref={ref} className={`relative pt-8 pb-10 pr-6 ${PAD[index]}`}>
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
        <p className="t-numeral text-ink">{step.number}</p>
        <div className="mt-8 text-ink">{step.icon}</div>
        <h3 className="t-title mt-8">{step.title}</h3>
        <p className="t-small measure mt-3 text-ink-muted">{step.body}</p>
      </m.div>
    </li>
  )
}
