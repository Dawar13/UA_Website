'use client'

import { m } from 'motion/react'
import { EASE_OUT, T_BASE } from '@/components/Reveal'
import { STEPS, STEP_COUNT, StepRows } from './parts'
import { ENTER_DELAY, TRAVEL } from './timeline'

/**
 * The card's text, shared by the desktop and phone stages: every step in one
 * grid cell, so the card is always as tall as its tallest step and nothing
 * moves as the steps change. Only the active step shows; it changes by the
 * active index (out up 12px, in rising 12px, --t-base), never frame by frame.
 * The others stay in the accessibility tree, so a screen reader reads the
 * eleven steps in order.
 */
export function CardSteps({ active, phone = false }: { active: number; phone?: boolean }) {
  return STEPS.map((st, i) => {
    const on = i === active
    return (
      <m.div
        key={st.n}
        className="[grid-area:1/1]"
        style={{ pointerEvents: on ? 'auto' : 'none' }}
        initial={false}
        animate={on ? { opacity: 1, y: 0 } : { opacity: 0, y: i < active ? -TRAVEL : TRAVEL }}
        transition={{ duration: T_BASE, ease: EASE_OUT, delay: on ? ENTER_DELAY : 0 }}
      >
        <p className="t-numeral text-on-dark-muted">
          <span className="text-on-dark">{st.n}</span> / {String(STEP_COUNT).padStart(2, '0')}
        </p>
        <h3 className={phone ? 't-heading mt-2.5 text-balance' : 't-heading mt-3 text-balance lg:mt-4'}>{st.step}</h3>
        <div className={phone ? 'mt-4' : 'mt-5 lg:mt-6'}>
          <StepRows step={st} layout={phone ? 'phone' : 'card'} />
        </div>
      </m.div>
    )
  })
}
