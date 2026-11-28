'use client'

import { m, useInView, useMotionValueEvent, useScroll, useTransform } from 'motion/react'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { site } from '@/content/site'
import { useReducedMotion } from '@/lib/useReducedMotion'
import * as G from './geometry'
import { LayersDrawing, type LayerState } from './LayersDrawing'
import css from './LayersSheet.module.css'
import { LayerText } from './LayerText'
import { Readout } from './Readout'

const S = site.layers
const COUNT = S.layers.length
const TOTAL = String(COUNT).padStart(2, '0')
/** --nav-h in app/globals.css: the pane sticks on the nav line */
const NAV_H = 72
/** Scroll over which the planes separate once the pane has stuck: 72px + this share of the viewport */
const SEPARATE_OVER = '-30vh'
/** Where a layer's text takes over: this far down the visible reading area (under the pane; beside it) */
const READING_LINE = { under: 0.35, beside: 0.5 }

/** The compact drawing: label column trimmed to layer numbers, which stay 10px */
const vbRatio = { '--vb-ratio': (G.VBW_COMPACT / G.VBH).toFixed(4) } as CSSProperties

/**
 * Phones, and every other screen where the sheet does not pin, with
 * JavaScript (CLAUDE.md 6.3). The label, heading and intro scroll as usual;
 * then the drawing pane sticks under the nav and the four layer texts scroll
 * up beneath it (on wider screens, beside it). The planes separate, scrubbed,
 * over the first stretch of scroll; as each text reaches the reading line its
 * layer becomes active: solid --blue-signal outline, contents drawing in. A
 * mono counter in the pane names the active layer. The readout, condensed,
 * belongs to layer 02. Without JavaScript the static stacked layout is shown
 * instead (LayersSection).
 */
export function FlowStage() {
  const stageRef = useRef<HTMLDivElement>(null)
  const paneRef = useRef<HTMLDivElement>(null)
  const blocksRef = useRef<HTMLOListElement>(null)
  const reduced = useReducedMotion()
  const inView = useInView(paneRef, { once: true, amount: 0.3 })

  // Plane separation, scrubbed from the moment the pane sticks
  const { scrollYProgress } = useScroll({ target: stageRef, offset: [`start ${NAV_H}px`, `start ${SEPARATE_OVER}`] })
  const sep = useTransform(scrollYProgress, [0, 1], [G.SEP_MIN, G.SEP_MAX])
  const o0 = useTransform(sep, (s) => 1.5 * (s - G.SEP_MAX))
  const o1 = useTransform(sep, (s) => 0.5 * (s - G.SEP_MAX))
  const o2 = useTransform(sep, (s) => -0.5 * (s - G.SEP_MAX))
  const o3 = useTransform(sep, (s) => -1.5 * (s - G.SEP_MAX))
  const hint = useTransform(scrollYProgress, (p) => Math.max(0, 1 - p / 0.15))

  // The active layer: the last text whose top has passed the reading line.
  // The line sits a little way into what is visible below the pane (or, on
  // wider screens where the pane is beside the text, below the nav).
  const [index, setIndex] = useState(0)
  const indexRef = useRef(0)
  const select = () => {
    const pane = paneRef.current
    const list = blocksRef.current
    if (!pane || !list) return
    const p = pane.getBoundingClientRect()
    const items = [...list.children] as HTMLElement[]
    const first = items[0]?.getBoundingClientRect()
    const over = first ? p.left < first.right && p.right > first.left : true
    const top = over ? Math.max(NAV_H, p.bottom) : NAV_H
    const line = top + (window.innerHeight - top) * (over ? READING_LINE.under : READING_LINE.beside)
    let i = 0
    items.forEach((el, k) => {
      if (el.getBoundingClientRect().top <= line) i = k
    })
    if (i !== indexRef.current) {
      indexRef.current = i
      setIndex(i)
    }
  }
  const { scrollY } = useScroll()
  useMotionValueEvent(scrollY, 'change', select)
  useEffect(() => {
    select()
    window.addEventListener('resize', select)
    return () => window.removeEventListener('resize', select)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const states: LayerState[] = S.layers.map((_, i) =>
    !inView ? 'hidden' : i < index ? 'past' : i === index ? 'active' : 'hidden',
  )
  const layer = S.layers[index]

  return (
    <div ref={stageRef} data-layers-flow className={css.flow} style={vbRatio}>
      <div ref={paneRef} data-layers-pane className={css.flowPane}>
        <div aria-hidden className={`${css.flowBar} bg-white`}>
          <p className="t-label text-ink">
            {S.counterWord} <span className="t-numeral">{layer.number}</span>
            <span className="mx-1.5 text-ink-muted">/</span>
            <span className="t-numeral text-ink-muted">{TOTAL}</span>
          </p>
          {/* every name set in one cell and crossfaded, so a longer name never moves anything */}
          <p className="t-micro grid min-w-0 flex-1 justify-items-end text-ink-muted">
            {S.layers.map((l, i) => (
              <span
                key={l.key}
                className="col-start-1 row-start-1 max-w-full truncate transition-opacity duration-[var(--t-base)] ease-out"
                style={{ opacity: i === index ? 1 : 0 }}
              >
                {l.planeLabel}
              </span>
            ))}
          </p>
        </div>

        <div className={css.flowDraw}>
          <div className={css.drawing}>
            <LayersDrawing
              states={states}
              offsets={reduced ? undefined : [o0, o1, o2, o3]}
              compact
              reduced={reduced}
            />
            {/* With reduced motion the planes start apart, so there is nothing to separate */}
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
      </div>

      <ol ref={blocksRef} data-layers-blocks className={css.flowBlocks}>
        {S.layers.map((l, i) => (
          <li key={l.key} className="border-t border-line bg-white pt-6 pb-14 first:mt-8 first:border-t-0 first:pt-0">
            <LayerText layer={l} titleClass="t-title mt-3" bodyClass="t-body mt-3" specsClass="mt-6" />
            {i === 1 ? (
              <Readout shown={index >= 1} reduced={reduced} condensed className="-mx-3 mt-10 bg-white px-3" />
            ) : null}
          </li>
        ))}
      </ol>
    </div>
  )
}
