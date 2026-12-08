'use client'

import { m, useMotionValueEvent, useScroll, useTransform } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Chamfer } from '@/components/Chamfer'
import { GlowLayer } from '@/components/glow/GlowCells'
import { Picture } from '@/components/Picture'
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
//
// The card is an image frame (founder): the grainy blue ground (`flow-glow`,
// lazy, so phones and the other view never fetch it) in a --chamfer-m frame
// as tall as the spine, under a flat --blue-night tint, with the step's text
// in white on top. Only the text changes; the ground stays put.
// ---------------------------------------------------------------------------

/** Scroll per step, in vh: eleven steps are 3.3 screens of scroll (founder: denser) */
export const FLOW_STEP_VH = 30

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
          step's leader runs from its name across the 50% construction line to the card's left edge, ending
          in a 5px square against the frame. The card is as tall as the spine (at least), top to top.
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
                  {/* Runs across the gutter to the card's left edge, its square against the frame */}
                  <span aria-hidden className="relative ml-5 h-px flex-1" style={{ marginRight: 'calc(var(--gutter) * -1)' }}>
                    <span className={`absolute inset-0 bg-blue-signal ${css.leader}`} />
                    <span className={`absolute right-0 top-0 size-[5px] -translate-y-1/2 bg-blue-signal ${css.leaderEnd}`} />
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <Chamfer
            size="m"
            data-surface="dark"
            className={`col-span-4 col-start-5 transform-gpu overflow-hidden bg-blue-night text-on-dark lg:col-span-6 lg:col-start-7 ${css.card}`}
          >
            <Picture
              image="flow-glow"
              alt=""
              sizes="(min-width: 64rem) 50vw, 45vw"
              className={`pointer-events-none absolute inset-0 block ${css.ground}`}
              imgClassName="block h-full w-full object-cover"
            />
            <div aria-hidden className={`pointer-events-none absolute inset-0 ${css.tint}`} />
            {/* Orange cells over the gradient, under the text (founder, like the plant diagram's sky) */}
            <GlowLayer fill="fill-hover-orange" />
            <div className="relative grid px-6 py-6 lg:px-8 lg:py-7 xl:px-10 xl:py-8">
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
                    <p className="t-numeral text-on-dark-muted">
                      <span className="text-on-dark">{st.n}</span> / {String(STEP_COUNT).padStart(2, '0')}
                    </p>
                    <h3 className="t-heading mt-3 text-balance lg:mt-4">{st.step}</h3>
                    <div className="mt-5 lg:mt-6">
                      <StepRows step={st} layout="card" />
                    </div>
                  </m.div>
                )
              })}
            </div>
          </Chamfer>
        </div>
      </div>
    </div>
  )
}
