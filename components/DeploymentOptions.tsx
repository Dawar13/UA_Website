'use client'

import { m, type Variants } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Cascade, useCascade } from './Cascade'
import { DEPLOYMENT_ICONS, type DeploymentIconName } from './icons/DeploymentIcons'
import { EASE_IN_OUT, EASE_OUT, STAGGER, T_BASE } from './Reveal'

export type DeploymentOption = { number: string; title: string; body: string; icon: DeploymentIconName }

/** Squares reveal in order; each icon draws in over 500ms once its square has landed. */
const SQUARE_STEP = 0.15
const DRAW_AFTER = 0.2
const DRAW_S = 0.5

const item: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: T_BASE, ease: EASE_OUT } },
}

export function DeploymentOptions({ options, className = '' }: { options: readonly DeploymentOption[]; className?: string }) {
  // Icons are server-rendered fully drawn (so they show without JavaScript);
  // once hydrated they are reset, ready to draw in. Not with reduced motion.
  const [armed, setArmed] = useState(false)
  useEffect(() => {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) setArmed(true)
  }, [])

  return (
    <Cascade>
      <ul className={`grid grid-cols-1 gap-y-10 md:grid-cols-3 md:gap-x-6 md:gap-y-16 lg:col-span-3 lg:gap-x-0 ${className}`}>
        {options.map((o, i) => (
          <Option key={o.number} option={o} index={i} armed={armed} />
        ))}
      </ul>
    </Cascade>
  )
}

function Option({ option, index, armed }: { option: DeploymentOption; index: number; armed: boolean }) {
  const ref = useRef<HTMLLIElement>(null)
  const delay = useCascade(ref, index * SQUARE_STEP)
  const play = delay !== null
  const d = delay ?? 0

  return (
    // Phones: a 72px square with the numeral and title set beside it like a
    // title block (numeral on its top line, title on its bottom line), the
    // body full width beneath. From 768px: the 120px square above the text.
    <li ref={ref} className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-x-5 md:block lg:px-6">
      <m.div
        data-reveal
        className="chamfer chamfer-s grid size-18 place-items-center bg-blue-signal text-white md:chamfer-m md:size-30"
        initial={{ opacity: 0, y: 12 }}
        animate={play ? { opacity: 1, y: 0 } : undefined}
        transition={{ duration: T_BASE, ease: EASE_OUT, delay: d }}
      >
        <Icon name={option.icon} armed={armed} draw={play} delay={d + DRAW_AFTER} />
      </m.div>
      {/* Only orchestrates the stagger, so on phones it steps out of the grid */}
      <m.div
        className="contents md:block"
        initial="hidden"
        animate={play ? 'show' : 'hidden'}
        variants={{ hidden: {}, show: { transition: { staggerChildren: STAGGER, delayChildren: d + 0.12 } } }}
      >
        <div className="flex min-h-18 flex-col justify-between gap-2 md:block md:min-h-0">
          <m.p data-reveal variants={item} className="t-numeral text-ink md:mt-8">
            {option.number}
          </m.p>
          <m.h3 data-reveal variants={item} className="t-title md:mt-4">
            {option.title}
          </m.h3>
        </div>
        <m.p data-reveal variants={item} className="t-small measure col-span-2 mt-4 text-ink-muted md:mt-3">
          {option.body}
        </m.p>
      </m.div>
    </li>
  )
}

function Icon({ name, armed, draw, delay }: { name: DeploymentIconName; armed: boolean; draw: boolean; delay: number }) {
  const paths = DEPLOYMENT_ICONS[name]
  // A square cap on a zero-length dash paints a 1px dot, so strokes draw with
  // butt caps and take their square caps once complete.
  const [drawn, setDrawn] = useState(false)
  return (
    // Drawn on the 48px grid; on phones it is set at 32px, with the stroke
    // widened in grid units so it still renders as a 1px hairline.
    <svg
      aria-hidden
      width="48"
      height="48"
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      className="size-8 [stroke-width:1.5] md:size-12 md:[stroke-width:1]"
      strokeLinecap={armed && !drawn ? 'butt' : 'square'}
      strokeLinejoin="miter"
    >
      {paths.map((d, i) =>
        armed ? (
          <m.path
            key={d}
            d={d}
            initial={{ pathLength: 0, opacity: 0 }}
            animate={draw ? { pathLength: 1, opacity: 1 } : undefined}
            transition={{
              pathLength: { duration: DRAW_S, ease: EASE_IN_OUT, delay },
              opacity: { duration: 0.01, delay },
            }}
            onAnimationComplete={i === 0 ? () => setDrawn(true) : undefined}
          />
        ) : (
          <path key={d} d={d} />
        ),
      )}
    </svg>
  )
}
