'use client'

import { m, type Variants } from 'motion/react'
import { useRef } from 'react'
import { Cascade, useCascade } from '@/components/Cascade'
import { EASE_IN_OUT, EASE_OUT } from '@/components/Reveal'

export type Capability = { number: string; title: string; body: string }

/**
 * The top rule draws across, and the cells follow it almost at once, in order.
 * Quick on purpose (founder): everything is in place within about 0.75s, so a
 * fast scroll never arrives at empty cells.
 */
const LINE_S = 0.5
const CELL_START = 0.12
const CELL_STEP = 0.07
const RULE_S = 0.35
/** Each line of a cell: fade and rise, and the gap between the numeral, title and body */
const ITEM_S = 0.3
const ITEM_STAGGER = 0.04

// Separators per cell for 1 / 2 / 4 columns (mobile / tablet / desktop).
// From 1024px the cells sit on the quarter construction lines, so each left
// rule is centred on its line, exactly where the line runs above and below.
const LEFT_RULE = ['hidden', 'hidden md:block', 'hidden lg:block', 'hidden md:block']
const TOP_RULE = ['hidden', 'md:hidden', 'lg:hidden', 'lg:hidden']
const PAD = ['', 'md:pl-6', 'lg:pl-6', 'md:pl-6']

const item: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: ITEM_S, ease: EASE_OUT } },
}

export function Capabilities({ items }: { items: readonly Capability[] }) {
  return (
    <Cascade>
      <Rule offset={0} strong />
      {/* a table drawn over the sheet: its white ground stops the construction lines */}
      <ol className="grid grid-cols-1 bg-white md:grid-cols-2 lg:grid-cols-4">
        {items.map((c, i) => (
          <Cell key={c.number} item={c} index={i} />
        ))}
      </ol>
      <Rule offset={CELL_START + items.length * CELL_STEP} />
    </Cascade>
  )
}

/** Full-width hairline that draws from the left; closes the table above and below */
function Rule({ offset, strong = false }: { offset: number; strong?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const delay = useCascade(ref, offset)
  return (
    <div ref={ref} aria-hidden className="relative h-px">
      <m.div
        data-reveal
        className={`absolute inset-0 ${strong ? 'bg-line-strong' : 'bg-line'}`}
        style={{ transformOrigin: '0% 50%' }}
        initial={{ scaleX: 0 }}
        animate={delay !== null ? { scaleX: 1 } : undefined}
        transition={{ duration: LINE_S, ease: EASE_IN_OUT, delay: delay ?? 0 }}
      />
    </div>
  )
}

function Cell({ item: c, index }: { item: Capability; index: number }) {
  const ref = useRef<HTMLLIElement>(null)
  const delay = useCascade(ref, CELL_START + index * CELL_STEP)
  const play = delay !== null
  const d = delay ?? 0

  return (
    <li ref={ref} className={`relative pt-6 pb-8 md:pt-8 md:pb-10 md:pr-6 ${PAD[index]}`}>
      <m.span
        aria-hidden
        data-reveal
        className={`absolute inset-y-0 left-0 w-px bg-line ${LEFT_RULE[index]}`}
        style={{ x: '-50%', originY: 0 }}
        initial={{ scaleY: 0 }}
        animate={play ? { scaleY: 1 } : undefined}
        transition={{ duration: RULE_S, ease: EASE_IN_OUT, delay: d }}
      />
      <m.span
        aria-hidden
        data-reveal
        className={`absolute inset-x-0 top-0 h-px bg-line ${TOP_RULE[index]}`}
        style={{ originX: 0 }}
        initial={{ scaleX: 0 }}
        animate={play ? { scaleX: 1 } : undefined}
        transition={{ duration: RULE_S, ease: EASE_IN_OUT, delay: d }}
      />
      <m.div
        initial="hidden"
        animate={play ? 'show' : 'hidden'}
        variants={{ hidden: {}, show: { transition: { staggerChildren: ITEM_STAGGER, delayChildren: d } } }}
      >
        {/* phones: numeral beside the title, so four stacked cells stay short */}
        <div className="flex items-baseline gap-4 md:block">
          <m.p data-reveal variants={item} className="t-numeral text-ink">
            {c.number}
          </m.p>
          <m.h3 data-reveal variants={item} className="t-title md:mt-6">
            {c.title}
          </m.h3>
        </div>
        <m.p data-reveal variants={item} className="t-small measure mt-3 text-ink-muted">
          {c.body}
        </m.p>
      </m.div>
    </li>
  )
}
