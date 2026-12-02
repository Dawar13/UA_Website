'use client'

import { useScroll } from 'motion/react'
import { useContext, useEffect, useRef, useState } from 'react'
import { Picture } from '@/components/Picture'
import { site, type DrawingKey } from '@/content/site'
import { useReducedMotion } from '@/lib/useReducedMotion'
import { BEHIND, DATABASE, MONITOR, PERSPECTIVE, POSE, archiveLayout, sheetTransform, stepOffset } from './archive/geometry'
import { FRAME_H, SHEET, aspectOf, contain, detailRect, flip, rectStyle } from './geometry'
import { StageProgressContext, panelProgress } from './stageProgress'

/**
 * Engine panel 07 (founder): "Carry what the shop floor learns back to the drawing."
 *
 * Starts as the panel always looked: the detail of the flange section filling
 * the frame, flat. Then, as the visitor scrolls through the panel (founder:
 * "a scroll animation", no tilt):
 *  - the detail draws back into its whole sheet, which shrinks, flat;
 *  - four more sheets step out from behind it, a stack of the archive (plain
 *    sheets with a drawing border: once stacked only a strip of each shows,
 *    inside its paper margin, so drawings there would cost a decode and a
 *    raster each for nothing seen);
 *  - the parts database lands to the right and a hairline draws from the stack
 *    to it, then the analytics dashboard lands beyond it, wired the same way;
 *  - a pulse runs back from the analytics through the database to the drawings.
 *
 * One timeline of paused Web Animations (transform and opacity, plus the
 * connectors' stroke drawing), seeked by scroll: in the pinned stage by the
 * stage's progress within this panel, in the stacked list (phones) by the
 * frame's own way into view. Nothing re-renders while scrolling, and scrolling
 * back runs it backwards. Reduced motion shows the composed end; without
 * JavaScript the flat detail stays.
 */
export type ArchiveVisualProps = { drawing: DrawingKey; focus: [number, number]; zoom: number; play: boolean }

/** This panel's place in the stage, for its share of the scroll */
const PANEL_INDEX = site.engine.panels.findIndex((p) => p.visual.kind === 'archive')

const { labels } = site.engine.archive
const LAYOUT = archiveLayout(BEHIND)

/** The detail is laid out at its full enlarged size, as DetailVisual does, so the same file is reused */
const SIZES_DETAIL = '(min-width: 1024px) 115vw, (min-width: 768px) 135vw, 190vw'
/** Icons, at most a fifth of the frame */
const SIZES_ICON = '(min-width: 1024px) 11vw, (min-width: 768px) 12vw, 18vw'

/** Each sheet further back takes a little more of the blue, so their edges read against each other */
const SHEET_TINT = 0.09
/** The sheets are laid out at frame size and scaled by the pose: this border is a 1px hairline once posed */
const SHEET_LINE = `${+(1 / POSE.scale).toFixed(3)}px`

/* Timeline, in ms of a notional clock that the scroll drives */
const EASE_IN_OUT = 'cubic-bezier(0.65, 0, 0.35, 1)'
const EASE_OUT = 'cubic-bezier(0.16, 1, 0.3, 1)'
/** The incoming layer dissolves first; the sheet then shrinks */
const SHRINK = { at: 160, dur: 380 }
const SHEETS = { at: 420, stagger: 50, dur: 280 }
const DB = { at: 500, dur: 300 }
const LINK_1 = { at: 580, dur: 220 }
const SCREEN = { at: 640, dur: 300 }
const LINK_2 = { at: 720, dur: 200 }
const MARK = 140
/** Pulses: dashboard to database, then database to the drawings */
const PULSE = { at: 920, leg: 140 }
const PULSE_LEN = 12
const LAND_Y = 10
/** The clock's full length */
const TOTAL = PULSE.at + 2 * PULSE.leg
/** The composition completes this far through the panel's scroll, then holds */
const COMPLETE_AT = 0.8

type Size = { w: number; h: number }

const point = (x: number, y: number) => ({ left: `${x * 100}%`, top: `${(y / FRAME_H) * 100}%` })

export function ArchiveVisual({ drawing, focus, zoom }: ArchiveVisualProps) {
  const reduced = useReducedMotion()
  const root = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState<Size | null>(null)
  const stage = useContext(StageProgressContext)
  // Outside the pinned stage (the stacked list): from the frame's top entering the viewport to its centre reaching the middle
  const { scrollYProgress: own } = useScroll({ target: root, offset: ['start end', 'center center'] })

  const aspect = aspectOf(drawing)
  const detail = detailRect(aspect, focus, zoom)
  const whole = contain(SHEET, aspect)
  const pull = flip(detail, whole)

  useEffect(() => {
    const el = root.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => {
      const { width: w, height: h } = entry.contentRect
      setSize((s) => (s && s.w === w && s.h === h ? s : w > 0 ? { w, h } : null))
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Fetch and decode the drawing and the icons well before the panel is reached
  // (the pinned stage does this too; the stacked list on phones does not), so
  // the first frame is never empty and no icon pops in half loaded.
  useEffect(() => {
    const el = root.current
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

  useEffect(() => {
    const el = root.current
    if (!el || !size) return
    const anims = timeline(el, { pull, instant: false })
    anims.forEach((a) => a.pause())
    const seek = (u: number) => {
      const t = Math.min(1, Math.max(0, u)) * TOTAL
      anims.forEach((a) => (a.currentTime = t))
    }
    if (reduced) {
      seek(1)
      return () => anims.forEach((a) => a.cancel())
    }
    const source = stage ? stage.progress : own
    const toU = (p: number) => (stage ? panelProgress(stage, p, PANEL_INDEX) : p) / COMPLETE_AT
    seek(toU(source.get()))
    const off = source.on('change', (p) => seek(toU(p)))
    return () => {
      off()
      anims.forEach((a) => a.cancel())
    }
    // pull is derived from props that never change for a panel
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, size, stage, own])

  return (
    // Not pointer-events: none, so the white sheets (data-surface="light") take the blue cursor
    <div ref={root} aria-hidden className="@container absolute inset-0">
      {/* The sheets, seen in perspective from the frame's centre */}
      <div className="absolute inset-0" style={{ perspective: `${PERSPECTIVE * 100}cqw` }}>
        {/* Back to front, so each sheet paints over the ones behind it */}
        {Array.from({ length: BEHIND }, (_, i) => {
          const k = BEHIND - i
          return (
            <div
              key={k}
              data-archive={`sheet-${k}`}
              data-surface="light"
              className="absolute inset-0 bg-white"
              style={{ transform: sheetTransform(false), transformOrigin: '50% 50%', opacity: 0 }}
            >
              {/* The drawing border, where a sheet's frame line would be */}
              <div className="absolute border-line-strong" style={{ ...rectStyle(SHEET), borderWidth: SHEET_LINE }} />
              <div className="absolute inset-0 bg-blue-deep" style={{ opacity: SHEET_TINT * k }} />
            </div>
          )
        })}
        {/* The front sheet: at rest, exactly the panel's detail */}
        <div
          data-archive="front"
          data-surface="light"
          className="absolute inset-0 overflow-hidden bg-white"
          style={{ transform: sheetTransform(false), transformOrigin: '50% 50%' }}
        >
          <div data-archive="detail" style={{ ...rectStyle(detail), transformOrigin: '50% 50%' }}>
            <Picture image={drawing} alt="" sizes={SIZES_DETAIL} draggable={false} className="block h-full w-full" imgClassName="h-full w-full select-none" />
          </div>
        </div>
      </div>

      {size ? <Links size={size} /> : null}

      {[DATABASE, MONITOR].map((icon) => (
        <div
          key={icon.image}
          data-archive={icon.image}
          style={{ ...rectStyle(icon === DATABASE ? LAYOUT.database : LAYOUT.monitor), opacity: 0 }}
        >
          <Picture image={icon.image} alt="" sizes={SIZES_ICON} draggable={false} className="block h-full w-full" imgClassName="h-full w-full select-none" />
        </div>
      ))}

      {(['stack', 'database', 'monitor'] as const).map((key) => (
        <div key={key} data-archive={`caption-${key}`} className="absolute" style={{ ...point(LAYOUT.captions[key].x, LAYOUT.captions[key].y), opacity: 0 }}>
          {/* A span, not running text: drawing labels keep the dot cursor (CLAUDE.md 5.7) */}
          <span className="t-micro hidden -translate-x-1/2 whitespace-nowrap text-on-dark-muted @min-[440px]:block">{labels[key]}</span>
        </div>
      ))}
    </div>
  )
}

/** Connectors on the row, snapped to whole pixels so the hairlines stay crisp */
function Links({ size }: { size: Size }) {
  const y = Math.round(LAYOUT.row * size.w)
  return (
    <svg className="absolute inset-0 h-full w-full overflow-visible" width={size.w} height={size.h} fill="none">
      {LAYOUT.links.map(([from, to], i) => {
        const a = Math.round(from * size.w)
        const b = Math.round(to * size.w)
        return (
          <g key={i}>
            <path
              data-archive={`link-${i + 1}`}
              d={`M${a} ${y + 0.5}H${b}`}
              pathLength={1}
              strokeDasharray="1 1"
              style={{ stroke: 'var(--on-dark-muted)', strokeDashoffset: 1 }}
              strokeWidth={1}
            />
            {[a, b].map((x, j) => (
              <rect
                key={j}
                data-archive={`mark-${i + 1}-${j}`}
                x={x - 2}
                y={y - 2}
                width={5}
                height={5}
                style={{ fill: 'var(--white)', opacity: 0 }}
              />
            ))}
            {/* The pulse rests at the right-hand end and runs left, the way the data moves */}
            <rect
              data-archive={`pulse-${i + 1}`}
              data-run={a - b + PULSE_LEN}
              x={b - PULSE_LEN}
              y={y - 1}
              width={PULSE_LEN}
              height={3}
              style={{ fill: 'var(--white)', opacity: 0 }}
            />
          </g>
        )
      })}
    </svg>
  )
}

type Run = { pull: { x: string; y: string; scale: number }; instant: boolean }

/** Starts every animation of the sequence; `instant` jumps to the composed end */
function timeline(el: HTMLElement, { pull, instant }: Run): Animation[] {
  const list: Animation[] = []
  const q = (name: string) => el.querySelector<HTMLElement | SVGElement>(`[data-archive="${name}"]`)
  const add = (name: string, keyframes: Keyframe[], start: number, dur: number, easing = EASE_IN_OUT) => {
    const target = q(name)
    if (!target) return
    list.push(
      target.animate(keyframes, {
        duration: instant ? 0 : dur,
        delay: instant ? 0 : start,
        easing,
        fill: 'both',
      }),
    )
  }

  // The detail draws back into its whole sheet while the sheet shrinks
  add('front', [{ transform: sheetTransform(false) }, { transform: sheetTransform(true) }], SHRINK.at, SHRINK.dur)
  add(
    'detail',
    [{ transform: 'translate(0%, 0%) scale(1)' }, { transform: `translate(${pull.x}, ${pull.y}) scale(${pull.scale})` }],
    SHRINK.at,
    SHRINK.dur,
  )

  // The stack steps out from behind it, nearest sheet first
  for (let k = 1; k <= BEHIND; k++) {
    add(
      `sheet-${k}`,
      [
        { transform: sheetTransform(true), opacity: 0 },
        { transform: sheetTransform(true, stepOffset(k)), opacity: 1 },
      ],
      SHEETS.at + (k - 1) * SHEETS.stagger,
      SHEETS.dur,
      EASE_OUT,
    )
  }

  const land = [
    { transform: `translateY(${LAND_Y}px)`, opacity: 0 },
    { transform: 'translateY(0px)', opacity: 1 },
  ]
  const show = [{ opacity: 0 }, { opacity: 1 }]
  const draw = [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }]

  add('caption-stack', show, SHEETS.at + 150, 300, EASE_OUT)

  add(DATABASE.image, land, DB.at, DB.dur, EASE_OUT)
  add('caption-database', show, DB.at + 60, DB.dur, EASE_OUT)
  add('mark-1-0', show, LINK_1.at, MARK, EASE_OUT)
  add('link-1', draw, LINK_1.at, LINK_1.dur)
  add('mark-1-1', show, LINK_1.at + LINK_1.dur - 40, MARK, EASE_OUT)

  add(MONITOR.image, land, SCREEN.at, SCREEN.dur, EASE_OUT)
  add('caption-monitor', show, SCREEN.at + 60, SCREEN.dur, EASE_OUT)
  add('mark-2-0', show, LINK_2.at, MARK, EASE_OUT)
  add('link-2', draw, LINK_2.at, LINK_2.dur)
  add('mark-2-1', show, LINK_2.at + LINK_2.dur - 40, MARK, EASE_OUT)

  // A pulse runs back from the analytics, through the database, to the drawings
  if (!instant) {
    ;[2, 1].forEach((n, i) => {
      const target = q(`pulse-${n}`)
      const run = Number(target?.getAttribute('data-run') ?? 0)
      add(
        `pulse-${n}`,
        [
          { transform: 'translateX(0px)', opacity: 0, offset: 0 },
          { opacity: 1, offset: 0.15 },
          { opacity: 1, offset: 0.8 },
          { transform: `translateX(${run}px)`, opacity: 0, offset: 1 },
        ],
        PULSE.at + i * PULSE.leg,
        PULSE.leg,
        'linear',
      )
    })
  }

  return list
}
