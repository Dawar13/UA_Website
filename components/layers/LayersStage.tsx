'use client'

import { m, useInView, useMotionValueEvent, useScroll, useTransform, type Variants } from 'motion/react'
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { EASE_IN_OUT, EASE_OUT, T_BASE } from '@/components/Reveal'
import { site } from '@/content/site'
import { useReducedMotion } from '@/lib/useReducedMotion'
import * as G from './geometry'
import { LayersDrawing, type LayerState } from './LayersDrawing'
import css from './LayersSheet.module.css'
import { LayerText } from './LayerText'
import { Readout } from './Readout'
import { useSeparation } from './useSeparation'

/** Progress at which the planes reach full separation (the second layer starts at 0.25) */
const SEPARATE_BY = 0.2
/** Progress over which the scroll hint fades out */
const HINT_FADE = 0.025
/** Rail pitch in px, as the engine's */
const RAIL_ROW = 28
/** --nav-h in app/globals.css: the sheet pins with its top on the nav line */
const NAV_H = 72
/** Smallest height the drawing's area may keep before the text gives way (px) */
const MIN_DRAW = 240
/** The readout is set only where the drawing keeps at least this height beside or above it (px) */
const MIN_DRAW_READ = 380

const S = site.layers
const COUNT = S.layers.length

const indexFor = (p: number) => Math.min(COUNT - 1, Math.max(0, Math.floor(p * COUNT)))

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

/** Layer text: the outgoing one fades and moves up 12px, the incoming one rises 12px */
const textVariants: Variants = {
  parked: { opacity: 0, y: 12 },
  on: { opacity: 1, y: 0, transition: { duration: T_BASE, ease: EASE_OUT, delay: 0.08 } },
  off: {
    opacity: 0,
    y: -12,
    transition: { duration: T_BASE * 0.75, ease: EASE_OUT },
    transitionEnd: { y: 12 },
  },
}

const vbRatio = { '--vb-ratio': (G.VBW / G.VBH).toFixed(4) } as CSSProperties

/**
 * The pinned stage: the drawing, readout, layer text, divider and rail, set
 * as areas of the sheet grid in LayersSection (this renders inside a
 * `display: contents` wrapper, beside the headline and intro). Scroll
 * progress through the track opens the stack (smoothed, transform only) and
 * selects the active layer (state changes only when the index does).
 */
export function LayersStage() {
  const trackRef = useRef<HTMLElement | null>(null)
  const drawRef = useRef<HTMLDivElement>(null)
  const paneRef = useRef<HTMLDivElement>(null)
  const stackRef = useRef<HTMLDivElement>(null)
  const readRef = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()

  // The track belongs to the server-rendered sheet; find it before useScroll reads the ref.
  useIsoLayoutEffect(() => {
    trackRef.current = drawRef.current?.closest<HTMLElement>('[data-layers-track]') ?? null
  }, [])

  const inView = useInView(drawRef, { once: true, amount: 0.3 })
  const { scrollYProgress } = useScroll({ target: trackRef, offset: [`start ${NAV_H}px`, 'end end'] })

  const [index, setIndex] = useState(0)
  const indexRef = useRef(0)
  const select = (p: number) => {
    const i = indexFor(p)
    if (i === indexRef.current) return
    indexRef.current = i
    setIndex(i)
  }
  useMotionValueEvent(scrollYProgress, 'change', select)
  // A reload part-way down the page starts on the right layer.
  useEffect(() => {
    select(scrollYProgress.get())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Measured fallbacks, so the sheet holds at any size (LayersSheet.module.css).
  // From the most generous setting down, the first that fits is kept:
  //   readout  as designed, with the readout under the layer text (or under
  //            the drawing, in portrait), where the drawing keeps MIN_DRAW_READ
  //   0        as designed, the readout set aside (kept for screen readers)
  //   1        dense text: intro and body in Small, a tighter rhythm
  //   2        dense, and in landscape the text takes a column from the drawing
  //   3        as 2, and the headline sits closer under the label row
  // The text is top-aligned in its area; it fits when the longest layer ends
  // inside it, and the drawing when its area keeps at least MIN_DRAW.
  useIsoLayoutEffect(() => {
    const pane = paneRef.current
    const stack = stackRef.current
    const draw = drawRef.current
    const read = readRef.current
    const grid = pane?.closest<HTMLElement>('[data-layers-grid]')
    if (!pane || !stack || !draw || !read || !grid) return
    const flag = (el: HTMLElement, name: string, on: boolean) => {
      if (on) el.setAttribute(`data-${name}`, '')
      else el.removeAttribute(`data-${name}`)
    }
    const steps = [
      { read: true, level: 0 },
      { read: false, level: 0 },
      { read: false, level: 1 },
      { read: false, level: 2 },
      { read: false, level: 3 },
    ]
    // Transitions are suspended while measuring: with reduced motion every
    // property carries a 0.01ms transition (app/globals.css), so a size read
    // straight after a flag changes would still be the old one.
    const fit = () => {
      grid.setAttribute('data-fitting', '')
      try {
        for (const s of steps) {
          flag(grid, 'read', s.read)
          flag(pane, 'dense', s.level >= 1)
          flag(grid, 'dense', s.level >= 1)
          flag(grid, 'wide', s.level >= 2)
          flag(grid, 'compact', s.level >= 3)
          const textFits = stack.offsetHeight <= pane.clientHeight + 0.5
          const room = s.read ? MIN_DRAW_READ : MIN_DRAW
          if (textFits && draw.clientHeight >= room && (!s.read || read.offsetHeight > 2)) return
        }
      } finally {
        grid.removeAttribute('data-fitting')
      }
    }
    fit()
    // The grid's own size, and the text's: a web font that arrives after the
    // first fit changes the text's height but not the grid's. fit() always
    // starts from the top, so running it again settles on the same result.
    const ro = new ResizeObserver(fit)
    ro.observe(grid)
    ro.observe(stack)
    const intro = grid.querySelector<HTMLElement>('[data-layers-intro]')
    if (intro) ro.observe(intro)
    document.fonts?.ready.then(fit).catch(() => {})
    document.fonts?.addEventListener('loadingdone', fit)
    return () => {
      ro.disconnect()
      document.fonts?.removeEventListener('loadingdone', fit)
    }
  }, [])

  // The stack opens over the start of the track, smoothed and eased (useSeparation)
  const run = useTransform(scrollYProgress, (p) => Math.min(1, Math.max(0, p / SEPARATE_BY)))
  const { offsets, labelDetail } = useSeparation(run)
  // A function transform, so Motion keeps it on the main thread with the
  // track's own offsets (an accelerated scroll timeline ignores them here).
  const hint = useTransform(scrollYProgress, (p) => Math.max(0, 1 - p / HINT_FADE))

  const states: LayerState[] = S.layers.map((_, i) =>
    !inView ? 'hidden' : i < index ? 'past' : i === index ? 'active' : 'hidden',
  )

  const goTo = (i: number) => {
    const el = trackRef.current
    if (!el) return
    const navH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || NAV_H
    const top = el.getBoundingClientRect().top + window.scrollY - navH
    const span = el.offsetHeight - (window.innerHeight - navH)
    const p = i === 0 ? 0 : (i + 0.4) / COUNT
    window.scrollTo({ top: top + span * p, behavior: reduced ? 'auto' : 'smooth' })
  }

  return (
    <>
      {/* the exploded drawing, centred in its area and as large as the area allows */}
      <div ref={drawRef} className={css.draw}>
        <div className={css.drawing} style={vbRatio}>
          <LayersDrawing
            states={states}
            offsets={reduced ? undefined : offsets}
            labelDetail={reduced ? undefined : labelDetail}
            reduced={reduced}
          />
          {/* With reduced motion the planes start apart, so there is nothing to separate.
              Bottom right of the drawing, under the plane labels: empty while the planes are
              stacked (the only time it shows). */}
          {reduced ? null : (
            <m.p
              aria-hidden
              className="t-micro pointer-events-none absolute bottom-0 right-0 flex items-center gap-3 whitespace-nowrap text-ink-muted"
              style={{ opacity: hint }}
            >
              <span className="block h-px w-6 bg-ink-muted" />
              {S.scrollHint}
            </m.p>
          )}
        </div>
      </div>

      <div aria-hidden className={css.divider} />

      {/* Every layer is mounted in one cell, so the area never depends on which one is showing */}
      <div ref={paneRef} data-layers-text className={`${css.text} group/pane`} aria-hidden>
        {/* white ground masks the quarter construction lines behind the text */}
        <div ref={stackRef} className="-mx-3 grid bg-white px-3">
          {S.layers.map((l, i) => (
            <m.div
              key={l.key}
              className="col-start-1 row-start-1"
              initial={i === index ? 'on' : 'parked'}
              animate={i === index ? 'on' : 'off'}
              variants={textVariants}
              style={{ pointerEvents: i === index ? 'auto' : 'none' }}
            >
              <LayerText
                layer={l}
                titleAs="p"
                titleClass="t-title mt-3 group-data-dense/pane:mt-2"
                bodyClass="t-body mt-3 group-data-dense/pane:t-small group-data-dense/pane:mt-2"
                specsClass="mt-6 group-data-dense/pane:mt-4"
                rowClass="py-2.5 group-data-dense/pane:py-2"
              />
            </m.div>
          ))}
        </div>
      </div>

      {/* what the semantic layer read from the sheet, where there is room for it;
          the white ground masks the construction lines */}
      <div ref={readRef} data-layers-read className={css.read}>
        <Readout shown={inView && index >= 1} reduced={reduced} className="-mx-3 bg-white px-3" />
      </div>

      <nav aria-label={S.railLabel} className={css.rail}>
        <ol>
          {S.layers.map((l, i) => (
            <li key={l.key} style={{ height: RAIL_ROW }}>
              <button
                type="button"
                onClick={() => goTo(i)}
                aria-label={l.tag}
                aria-current={i === index ? 'step' : undefined}
                className={`t-numeral flex h-full w-full cursor-pointer items-center pl-2.5 xl:pl-3.5 ${
                  i === index ? 'text-ink' : 'text-ink-muted'
                }`}
              >
                {l.number}
              </button>
            </li>
          ))}
        </ol>
        {/* a 6px tick on the border line slides to the active layer */}
        <m.span
          aria-hidden
          className="absolute left-0 top-0 block h-px w-1.5 bg-ink"
          initial={false}
          animate={{ y: index * RAIL_ROW + RAIL_ROW / 2 }}
          transition={{ duration: T_BASE, ease: EASE_IN_OUT }}
        />
      </nav>

      {/* every layer, in order, for assistive technology */}
      <div className="sr-only">
        {S.layers.map((l) => (
          <LayerText key={l.key} layer={l} />
        ))}
      </div>
    </>
  )
}
