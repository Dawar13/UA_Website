'use client'

import { m, useMotionValue, useMotionValueEvent, useScroll, useTransform } from 'motion/react'
import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { useReducedMotion } from '@/lib/useReducedMotion'
import { STEPS, StepLabel, StepNode, StepRows, type StepState } from './parts'

// ---------------------------------------------------------------------------
// The stacked list: short screens (a phone held landscape), reduced motion and
// no JavaScript (flow.module.css). Every step with its three rows, a spine down the left.
// Scroll draws the spine's ink line with its tip held at TIP of the viewport
// height, and it never retracts (like How it works on phones). Each step's node
// turns ink with a check as the tip passes it; the step the tip is on is blue.
// Reduced motion and no JavaScript: the line drawn, every check shown.
// ---------------------------------------------------------------------------

/** Where the tip is held, as a share of the viewport height */
const TIP = 0.5
/** The node's top inside a step: centred on the title row (t-title, 25px) */
const NODE_TOP = 6

export function FlowList() {
  const reduced = useReducedMotion()
  const line = useRef<HTMLDivElement>(null)
  const nodes = useRef<(HTMLSpanElement | null)[]>([])
  /** Node centres, in px from the line's top */
  const offsets = useRef<number[]>([])
  const { scrollYProgress } = useScroll({ target: line, offset: [`start ${TIP * 100}%`, `end ${TIP * 100}%`] })
  const drawn = useMotionValue(0)
  const arrow = useTransform(drawn, [0.97, 1], [0, 1])
  const [reached, setReached] = useState(0)
  const [current, setCurrent] = useState(-1)

  const update = useCallback(
    (v: number) => {
      if (v > drawn.get()) drawn.set(v)
      const len = line.current?.offsetHeight ?? 0
      const passed = (tip: number) => offsets.current.filter((o) => o <= tip + 0.5).length
      setReached(passed(drawn.get() * len))
      setCurrent(passed(v * len) - 1)
    },
    [drawn],
  )

  useLayoutEffect(() => {
    const el = line.current
    if (!el) return
    const measure = () => {
      const top = el.getBoundingClientRect().top
      offsets.current = nodes.current.map((n) => {
        if (!n) return Infinity
        const r = n.getBoundingClientRect()
        return r.top + r.height / 2 - top
      })
      update(scrollYProgress.get())
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [scrollYProgress, update])

  useMotionValueEvent(scrollYProgress, 'change', update)

  const state = (i: number): StepState =>
    reduced ? 'done' : i === current ? 'active' : i < reached ? 'done' : 'todo'

  return (
    <div className="relative pb-6 md:pb-8">
      <div
        ref={line}
        aria-hidden
        className="pointer-events-none absolute bottom-0 w-px bg-line-strong"
        style={{ left: 6, top: NODE_TOP + 6 }}
      >
        <m.div
          data-reveal
          className="absolute inset-0 bg-ink"
          style={{ transformOrigin: '50% 0%', scaleY: reduced ? 1 : drawn }}
        />
        <m.svg
          data-reveal
          width="7"
          height="8"
          viewBox="0 0 7 8"
          className="absolute -left-[3px] bottom-0 max-w-none text-ink"
          style={{ opacity: reduced ? 1 : arrow }}
        >
          <path d="M3.5 8L0 0H7Z" fill="currentColor" />
        </m.svg>
      </div>

      <ol className="relative">
        {STEPS.map((st, i) => (
          <li
            key={st.n}
            data-state={state(i)}
            className="relative pb-7 pl-8 last:pb-0 md:sheet-grid md:pb-10 md:pl-0"
          >
            <span
              ref={(n) => {
                nodes.current[i] = n
              }}
              className="absolute left-0"
              style={{ top: NODE_TOP }}
            >
              <StepNode />
            </span>
            <h3 className="bg-white md:col-span-4 md:ml-8 md:justify-self-start lg:col-span-5">
              <StepLabel step={st} nameClass="t-title" />
            </h3>
            <div className="mt-3 bg-white md:col-span-4 md:col-start-5 md:mt-0 lg:col-span-6 lg:col-start-7">
              <StepRows step={st} layout="list" />
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}
