'use client'

import { m, useMotionValueEvent, useScroll } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { EASE_IN_OUT, EASE_OUT, T_BASE } from '@/components/Reveal'
import { site } from '@/content/site'
import { EngineSky } from './EngineSky'
import { StageText } from './EngineText'
import { StageVisual } from './EngineVisual'
import { StageProgressContext } from './stageProgress'
import styles from './sky.module.css'

// Pinned scroll controller (CLAUDE.md 6.5). The stage is PANELS x 90vh tall
// with a sticky, full-height inner container. Scroll progress through the
// stage picks the active panel; React state changes only when the index
// changes, and every transition is driven by the index, so each one completes
// cleanly however fast the visitor scrolls.

export const ENGINE_PANEL_VH = 90
/** Share of the pinned scroll held back at each end, so the first and last panels settle */
const END_DWELL = 0.04
/**
 * The stage keeps the nav's height clear at its top for when it is pinned.
 * Before it pins, that band is empty, so the stage tucks part of it under the
 * intro: the first panel sits closer to the intro without changing the pinned
 * layout. Less than --nav-h, so no panel content reaches the intro (which also
 * sits above the stage, so its text stays selectable).
 */
const STAGE_PULL = '40px'
/** Rail pitch in px: one numeral per row */
const RAIL_ROW = 28
/** Where the square sky is anchored as it covers the zone: the band that rings the frame with cloud */
const SKY_FOCUS = '50% 0%'

const panels = site.engine.panels
const PANELS = panels.length

function indexFor(progress: number): number {
  const t = (progress - END_DWELL) / (1 - 2 * END_DWELL)
  return Math.min(PANELS - 1, Math.max(0, Math.floor(t * PANELS)))
}

export function EngineStage() {
  const stage = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: stage, offset: ['start start', 'end end'] })
  const [active, setActive] = useState(0)
  const activeRef = useRef(0)
  // Shared with visuals that follow the scroll within their panel (panel 07)
  const stageProgress = useMemo(() => ({ progress: scrollYProgress, panels: PANELS, dwell: END_DWELL }), [scrollYProgress])

  const select = (p: number) => {
    const i = indexFor(p)
    if (i === activeRef.current) return
    activeRef.current = i
    setActive(i)
  }
  useMotionValueEvent(scrollYProgress, 'change', select)
  // A reload part-way down the page starts on the right panel.
  useEffect(() => {
    select(scrollYProgress.get())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Fetch and decode every drawing before the stage arrives, so no panel ever
  // shows a half-loaded sheet. A hidden stage (mobile) never intersects.
  useEffect(() => {
    const el = stage.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        el.querySelectorAll('img').forEach((img) => {
          img.loading = 'eager'
          img.decode().catch(() => {})
        })
        io.disconnect()
      },
      { rootMargin: '150% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <StageProgressContext.Provider value={stageProgress}>
    <div
      ref={stage}
      data-engine-stage
      className="relative hidden js:md:block"
      style={{ height: `${PANELS * ENGINE_PANEL_VH}vh`, marginTop: `calc(-1 * ${STAGE_PULL})` }}
    >
      <div className="sticky top-0 h-[100svh] pb-[var(--margin)] pt-[var(--nav-h)]">
        {/*
          Desktop: visual on columns 1 to 7, divider in column 8, text on 9 to 12.
          Landscape tablet: visual on 1 to 5, divider in the next gutter, text on 6 to 8.
          Portrait tablet: the two panes stack, visual above text, still pinned.
          --reserve is the height kept free beside or below the visual.
        */}
        <div className="relative h-full [--reserve:22rem] lg:[--reserve:6rem] landscape:[--reserve:6rem]">
          <div
            aria-hidden
            className="absolute inset-y-0 hidden w-px bg-line-on-dark landscape:max-lg:block"
            style={{ left: 'calc((100% - 7 * var(--gutter)) / 8 * 5 + 4.5 * var(--gutter))' }}
          />
          <div
            aria-hidden
            className="absolute inset-y-0 hidden w-px bg-line-on-dark lg:block"
            style={{ left: 'calc((100% - 11 * var(--gutter)) / 12 * 7.5 + 7 * var(--gutter))' }}
          />

          <div className="flex h-full items-center">
            <div className="sheet-grid w-full items-start gap-y-10">
              <div className="col-span-8 lg:col-span-7 landscape:max-lg:col-span-5">
                {/* The frame floats on the halftone sky (founder, Engine round). From 1024px and on
                    landscape tablets the sky fills the visual pane's zone, from the frame line to the
                    divider and from the nav line to the bottom frame line, and the frame is centred in
                    it; on portrait tablets it is a band round the frame. Never taller than the stage allows. */}
                <div className={styles.plate}>
                  <EngineSky focus={SKY_FOCUS} />
                  <div className={styles.frame}>
                    <StageVisual active={active} />
                  </div>
                </div>
              </div>
              <div className="col-span-8 lg:col-span-4 lg:col-start-9 landscape:max-lg:col-span-3 landscape:max-lg:col-start-6">
                <StageText active={active} />
              </div>
            </div>
          </div>

          <Rail active={active} />
        </div>
      </div>
    </div>
    </StageProgressContext.Provider>
  )
}

/**
 * Numeral rail in the right margin, outside the sheet border, read like a
 * drawing's zone marks. A 6px tick on the border line slides to the active
 * numeral.
 */
function Rail({ active }: { active: number }) {
  return (
    <div
      aria-hidden
      className="absolute top-1/2 -translate-y-1/2"
      style={{ right: 'calc(-1 * var(--content-x))', width: 'var(--margin)' }}
    >
      <ol>
        {panels.map((p, i) => (
          <li key={p.number} className="relative flex items-center pl-2.5 xl:pl-3.5" style={{ height: RAIL_ROW }}>
            <span className="t-numeral text-on-dark-muted opacity-60">{p.number}</span>
            <m.span
              className="t-numeral absolute text-on-dark"
              initial={false}
              animate={{ opacity: i === active ? 1 : 0 }}
              transition={{ duration: T_BASE, ease: EASE_OUT }}
            >
              {p.number}
            </m.span>
          </li>
        ))}
      </ol>
      <m.div
        className="absolute left-0 top-0 h-px w-1.5 bg-on-dark"
        initial={false}
        animate={{ y: active * RAIL_ROW + RAIL_ROW / 2 }}
        transition={{ duration: T_BASE, ease: EASE_IN_OUT }}
      />
    </div>
  )
}
