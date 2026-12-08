'use client'

import { m, useMotionValueEvent, useScroll, useTransform } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { EASE_OUT, T_BASE } from '@/components/Reveal'
import { site } from '@/content/site'
import { STEPS, STEP_COUNT, StepLabel, StepNode, StepRows, type StepState } from './parts'
import css from './flow.module.css'

// ---------------------------------------------------------------------------
// Pinned stage, from 768px (CLAUDE.md 6.5's pattern). The track is
// STEP_COUNT x FLOW_STEP_VH of scroll plus one screen, with a sticky,
// full-height inner sheet: the spine of all the steps on the left, the active
// step's card on the right. Scroll progress picks the active step; the
// spine's ink line is scrubbed (scaleY on a 1px line) so its tip reaches each
// node as that step becomes active. Cards change by the active index, not frame
// by frame, so each change completes cleanly even on a fast scroll.
// ---------------------------------------------------------------------------

/** Scroll per step, in vh: eleven steps are 4.4 screens of scroll */
export const FLOW_STEP_VH = 40

/** A short hold at each end, so the first and last steps are not left at a touch */
const DWELL = 0.03
const TRAVEL = 12
/** The incoming card waits a beat so two cards are never legible at once */
const ENTER_DELAY = 0.12

const S = site.supplier.flow
const LAST = STEP_COUNT - 1

const timeOf = (p: number) => Math.min(1, Math.max(0, (p - DWELL) / (1 - 2 * DWELL)))
/** Step i is active over the i-th equal share of the run */
const indexFor = (p: number) => Math.min(LAST, Math.floor(timeOf(p) * STEP_COUNT))
/** The line's tip, in node pitches: it reaches node i as step i becomes active, and rests on the last */
const fillFor = (p: number) => Math.min(LAST, timeOf(p) * STEP_COUNT) / LAST

export function FlowStage() {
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
  }, [])

  const goTo = (i: number) => {
    const el = track.current
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY
    const run = el.offsetHeight - window.innerHeight
    const p = i === 0 ? 0 : DWELL + ((i + 0.5) / STEP_COUNT) * (1 - 2 * DWELL)
    window.scrollTo({ top: top + run * p, behavior: 'smooth' })
  }

  const state = (i: number): StepState => (i === active ? 'active' : i < active ? 'done' : 'todo')

  return (
    <div
      ref={track}
      data-flow-stage
      className={`relative ${css.stage}`}
      style={{ height: `calc(${STEP_COUNT * FLOW_STEP_VH}vh + 100svh)` }}
    >
      <div className="sticky top-0 flex h-[100svh] items-center pb-[var(--margin)] pt-[var(--nav-h)]">
        {/*
          Desktop: the spine on columns 1 to 6, the card on 7 to 12; tablet: 1 to 4 and 5 to 8. The active
          step's leader runs from its name to the 50% construction line between them, ending in a 5px
          square on the line. The card's first line sits level with the first step.
        */}
        <div className="sheet-grid w-full items-start">
          <div className="relative col-span-4 bg-white lg:col-span-6">
            <div aria-hidden className={`absolute w-px bg-line-strong ${css.spineLine}`} style={{ left: 6 }}>
              <m.div className="absolute inset-0 bg-ink" style={{ transformOrigin: '50% 0%', scaleY: fill }} />
            </div>
            <ol aria-label={S.spineLabel} className="relative">
              {STEPS.map((st, i) => (
                <li key={st.n} data-state={state(i)} className={`flex items-center ${css.row}`}>
                  <button
                    type="button"
                    onClick={() => goTo(i)}
                    aria-current={i === active ? 'step' : undefined}
                    className="flex shrink-0 items-center gap-4 text-left"
                  >
                    <StepNode />
                    <StepLabel step={st} nameClass="t-body" />
                  </button>
                  <span aria-hidden className="relative ml-5 h-px flex-1" style={{ marginRight: 'calc(var(--gutter) / -2)' }}>
                    <span className={`absolute inset-0 bg-blue-signal ${css.leader}`} />
                    <span className={`absolute right-0 top-0 size-[5px] -translate-y-1/2 translate-x-1/2 bg-blue-signal ${css.leaderEnd}`} />
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <div
            className="col-span-4 col-start-5 grid bg-white lg:col-span-6 lg:col-start-7"
            style={{ paddingTop: 'calc(var(--row) / 2 - 0.4375rem)' }}
          >
            {STEPS.map((st, i) => {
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
                  <p className="t-numeral text-ink-muted">
                    <span className="text-blue-signal">{st.n}</span> / {String(STEP_COUNT).padStart(2, '0')}
                  </p>
                  <h3 className="t-heading mt-4 text-balance">{st.step}</h3>
                  <div className="mt-8">
                    <StepRows step={st} layout="card" />
                  </div>
                </m.div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
