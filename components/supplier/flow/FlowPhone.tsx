'use client'

import { m, useMotionValueEvent, useScroll, useTransform } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Chamfer } from '@/components/Chamfer'
import { GlowLayer } from '@/components/glow/GlowCells'
import { Picture } from '@/components/Picture'
import { site } from '@/content/site'
import { CardSteps } from './CardSteps'
import { STEPS, STEP_COUNT, StepNode, type StepState } from './parts'
import { fillFor, indexFor, scrollToStep } from './timeline'
import css from './flow.module.css'

// ---------------------------------------------------------------------------
// The phone stage: the desktop stage turned for a portrait phone (founder,
// mobile round). Below 768px wide, at least 36rem tall, with JavaScript and
// without reduced motion (flow.module.css .phone). The track is STEP_COUNT x
// FLOW_PHONE_STEP_REM of scroll plus one screen; its sheet sticks under the
// nav and holds two things:
//   the rail   all eleven steps in one row across the content box: a node
//              and its number each, on a 1px line whose ink is scrubbed
//              (scaleX) so its tip reaches each node as that step becomes
//              active. Each node is a button that scrolls to its step; the
//              active one drops a blue leader onto the card's top edge.
//   the card   the desktop card: the grainy blue ground under the flat tint,
//              orange cells (fine pointers only), the step's number, name
//              and three rows in white. As tall as the screen allows, up to
//              34rem, and never shorter than its tallest step.
// The scroll timeline, the card's text and its transitions are the desktop
// stage's (timeline.ts, CardSteps.tsx).
// ---------------------------------------------------------------------------

/**
 * Scroll per step on phones, in rem: 140px, one short swipe, the same on every
 * phone (a step in vh would make taller phones scroll further for the same
 * steps). Eleven steps are 1540px of scroll; the section is about 2500px at
 * 360x708, against 3094px for the list.
 */
export const FLOW_PHONE_STEP_REM = 8.75

const S = site.supplier.flow
const LAST = STEP_COUNT - 1

export function FlowPhone() {
  const track = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: track })
  const fill = useTransform(scrollYProgress, fillFor)
  const [active, setActive] = useState(0)
  const activeRef = useRef(0)

  const select = (p: number) => {
    const i = indexFor(p)
    if (i === activeRef.current) return
    activeRef.current = i
    setActive(i)
  }
  useMotionValueEvent(scrollYProgress, 'change', select)
  useEffect(() => {
    // a reload part-way down starts on the right step
    select(scrollYProgress.get())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const state = (i: number): StepState => (i === active ? 'active' : i < active ? 'done' : 'todo')

  return (
    <div
      ref={track}
      data-flow-stage
      className={`relative ${css.phone}`}
      style={{ height: `calc(${STEP_COUNT * FLOW_PHONE_STEP_REM}rem + 100svh)` }}
    >
      <div className={`sticky top-0 flex h-[100svh] flex-col ${css.phoneSheet}`}>
        <div className="relative">
          {/* From the first node's centre to the last one's */}
          <div aria-hidden className={`absolute h-px bg-line-strong ${css.railLine}`}>
            <m.div className="absolute inset-0 bg-ink" style={{ transformOrigin: '0% 50%', scaleX: fill }} />
          </div>
          <ol aria-label={S.spineLabel} className={`relative flex justify-between ${css.rail}`}>
            {STEPS.map((st, i) => (
              <li key={st.n} data-state={state(i)} className={`relative flex justify-center ${css.railItem}`}>
                <button
                  type="button"
                  onClick={() => scrollToStep(track.current, i)}
                  aria-label={`${st.n} ${st.step}`}
                  aria-current={i === active ? 'step' : undefined}
                  className={`flex shrink-0 flex-col items-center ${css.railButton}`}
                >
                  <span className="t-numeral relative">
                    <span className={css.text}>{st.n}</span>
                    <span aria-hidden className={`absolute inset-0 text-blue-signal ${css.blue}`}>
                      {st.n}
                    </span>
                  </span>
                  <StepNode />
                </button>
                {/* Drops from the active node onto the card's top edge (on the last, its cut corner) */}
                <span aria-hidden className={`absolute w-px ${css.drop} ${i === LAST ? css.dropLast : ''}`}>
                  <span className={`absolute inset-0 bg-blue-signal ${css.dropLine}`} />
                  <span className={`absolute bottom-0 left-0 size-[5px] -translate-x-[2px] bg-blue-signal ${css.leaderEnd}`} />
                </span>
              </li>
            ))}
          </ol>
        </div>

        {/* Its own layer, so the text's layers never leave a seam on its edge at fractional pixel ratios */}
        <Chamfer size="m" data-surface="dark" className={`flex-1 transform-gpu bg-blue-night text-on-dark ${css.phoneCard}`}>
          <Picture
            image="flow-glow"
            alt=""
            sizes="54rem"
            className={`pointer-events-none absolute inset-0 block ${css.phoneGround}`}
            imgClassName="block h-full w-full object-cover"
          />
          <div aria-hidden className={`pointer-events-none absolute inset-0 ${css.tint}`} />
          <GlowLayer fill="fill-hover-orange" />
          <div className="relative grid px-5 pb-6 pt-5">
            <CardSteps active={active} phone />
          </div>
        </Chamfer>
      </div>
    </div>
  )
}
