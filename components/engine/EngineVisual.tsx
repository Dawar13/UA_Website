'use client'

import { m, useInView } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ChamferStroke } from '@/components/Chamfer'
import { Picture } from '@/components/Picture'
import { EASE_IN_OUT, EASE_OUT, T_BASE, T_SLOW } from '@/components/Reveal'
import { site, type DrawingKey, type EnginePanel, type EngineVisual as Visual } from '@/content/site'
import { AnnotationOverlay } from './AnnotationOverlay'
import { CostStrip } from './CostStrip'
import {
  SHEET,
  aspectOf,
  contain,
  detailRect,
  flip,
  gridCells,
  pairCells,
  rectStyle,
  type Rect,
} from './geometry'

// Left pane of the engine: a fixed 4:3 frame, chamfered top-right, with a
// white sheet inside on which the drawings sit. The pinned stage stacks one
// layer per visual and cross-dissolves between them; panels 01 and 02 share a
// layer so the single drawing can shrink into the grid.

const panels = site.engine.panels

/** The 01 to 02 move: CLAUDE.md 6.5 */
const SHRINK_S = 0.6
const GRID_STAGGER = 0.08
const DETAIL_SETTLE_FROM = 0.965

/** Rendered widths of the frame, for srcset selection */
const SIZES_FULL = '(min-width: 1024px) 55vw, (min-width: 768px) 60vw, 92vw'
const SIZES_HALF = '(min-width: 1024px) 28vw, (min-width: 768px) 30vw, 46vw'
/** The detail is laid out at its full enlarged size: about 2.2 frame widths */
const SIZES_DETAIL = '(min-width: 1024px) 115vw, (min-width: 768px) 135vw, 190vw'

const isBlue = (v: Visual) => v.kind === 'blueprint'

/* ------------------------------------------------------------------------ */
/* Frame                                                                      */
/* ------------------------------------------------------------------------ */

type FrameProps = {
  blue?: boolean
  label?: string
  children: ReactNode
}

/** 4:3 frame, chamfer-m, 1px line-on-dark outline drawn above the contents */
export function VisualFrame({ blue = false, label, children }: FrameProps) {
  return (
    <div
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={`chamfer relative aspect-[4/3] w-full overflow-hidden ${blue ? 'bg-blue-deep' : 'bg-white'}`}
      style={{ ['--c' as string]: 'var(--chamfer-m)' }}
    >
      {children}
      <div className="pointer-events-none absolute inset-0 z-10">
        <ChamferStroke colour="var(--line-on-dark)" />
      </div>
    </div>
  )
}

/** One drawing laid out at an exact rectangle of the frame */
function Sheet({ image, rect, sizes }: { image: DrawingKey; rect: Rect; sizes: string }) {
  return (
    <div style={rectStyle(rect)}>
      <Picture
        image={image}
        alt=""
        sizes={sizes}
        draggable={false}
        className="block h-full w-full"
        imgClassName="h-full w-full select-none"
      />
    </div>
  )
}

/* ------------------------------------------------------------------------ */
/* Visual kinds                                                               */
/* ------------------------------------------------------------------------ */

/**
 * Panels 01 and 02. `natural` is where the lead drawing is laid out: 'full'
 * in the pinned stage (so it is rasterised large and only ever scaled down),
 * 'cell' in the stacked list (so the no-JavaScript render is the finished grid).
 */
function GridVisual({
  drawings,
  built,
  natural,
}: {
  drawings: readonly DrawingKey[]
  built: boolean
  natural: 'full' | 'cell'
}) {
  const cells = gridCells()
  const rects = drawings.map((d, i) => contain(cells[i], aspectOf(d)))
  const full = contain(SHEET, aspectOf(drawings[0]))
  const home = natural === 'full' ? full : rects[0]
  const still = { x: '0%', y: '0%', scale: 1 }
  const asSingle = natural === 'full' ? still : flip(rects[0], full)
  const asGrid = natural === 'full' ? flip(full, rects[0]) : still

  return (
    <>
      {drawings.slice(1).map((d, j) => (
        <m.div
          key={d}
          data-reveal
          style={rectStyle(rects[j + 1])}
          initial={false}
          animate={{ opacity: built ? 1 : 0 }}
          transition={
            built
              ? { duration: T_BASE, ease: EASE_OUT, delay: SHRINK_S + j * GRID_STAGGER }
              : { duration: 0.2, ease: EASE_OUT, delay: (drawings.length - 2 - j) * 0.06 }
          }
        >
          <Picture image={d} alt="" sizes={SIZES_HALF} draggable={false} className="block h-full w-full" imgClassName="h-full w-full" />
        </m.div>
      ))}
      <m.div
        data-reveal
        style={{ ...rectStyle(home), transformOrigin: '50% 50%' }}
        initial={false}
        animate={built ? asGrid : asSingle}
        transition={{ duration: SHRINK_S, ease: EASE_IN_OUT, delay: built ? 0 : 0.2 }}
      >
        <Picture
          image={drawings[0]}
          alt=""
          sizes={natural === 'full' ? SIZES_FULL : SIZES_HALF}
          draggable={false}
          className="block h-full w-full"
          imgClassName="h-full w-full"
        />
      </m.div>
    </>
  )
}

function AnnotateVisual({ play }: { play: boolean }) {
  const { drawing, regions } = site.engine.annotation
  const aspect = aspectOf(drawing)
  const rect = contain(SHEET, aspect)
  return (
    <div style={rectStyle(rect)}>
      <Picture image={drawing} alt="" sizes={SIZES_FULL} draggable={false} className="block h-full w-full" imgClassName="h-full w-full" />
      <AnnotationOverlay items={regions} aspect={aspect} play={play} />
    </div>
  )
}

/** Depth of the bracket under the pair, and its gap from the sheets, in frame units */
const BRACKET_DROP = 0.045
const BRACKET_GAP = 0.014

/**
 * Panel 04: two similar parts side by side, tied by a bracket that drops from
 * each sheet and meets at a node between them: a match, not two thumbnails.
 */
function PairVisual({ drawings, play }: { drawings: readonly [DrawingKey, DrawingKey]; play: boolean }) {
  const cells = pairCells()
  const fitted = drawings.map((d, i) => contain(cells[i], aspectOf(d)))
  const h = Math.max(...fitted.map((r) => r.h))
  const groupH = h + BRACKET_GAP + BRACKET_DROP
  const top = SHEET.y + (SHEET.h - groupH) / 2
  const rects = fitted.map((r) => ({ ...r, y: top + (h - r.h) / 2 }))
  const line = top + h + BRACKET_GAP + BRACKET_DROP
  const ax = rects[0].x + rects[0].w / 2
  const bx = rects[1].x + rects[1].w / 2
  const mid = (ax + bx) / 2
  const draw = (delay: number, duration = T_BASE) =>
    play ? { duration, ease: EASE_IN_OUT, delay } : { duration: 0, delay: T_BASE }

  return (
    <>
      {drawings.map((d, i) => (
        <Sheet key={d} image={d} rect={rects[i]} sizes={SIZES_HALF} />
      ))}
      <div aria-hidden>
        {[ax, bx].map((x) => (
          <m.div
            key={x}
            data-reveal
            className="bg-line-strong"
            style={{
              ...rectStyle({ x, y: top + h + BRACKET_GAP, w: 0, h: BRACKET_DROP }),
              width: 1,
              transformOrigin: '50% 0%',
            }}
            initial={false}
            animate={{ scaleY: play ? 1 : 0 }}
            transition={draw(0.3, 0.3)}
          />
        ))}
        {/* each half grows from its sheet towards the node */}
        {[
          { x: ax, origin: '0% 50%' },
          { x: mid, origin: '100% 50%' },
        ].map(({ x, origin }) => (
          <m.div
            key={origin}
            data-reveal
            className="bg-line-strong"
            style={{ ...rectStyle({ x, y: line, w: mid - ax, h: 0 }), height: 1, transformOrigin: origin }}
            initial={false}
            animate={{ scaleX: play ? 1 : 0 }}
            transition={draw(0.6)}
          />
        ))}
        <m.div
          data-reveal
          className="bg-blue-signal"
          style={{ ...rectStyle({ x: mid, y: line, w: 0, h: 0 }), width: 5, height: 5, marginLeft: -2, marginTop: -2 }}
          initial={false}
          animate={{ opacity: play ? 1 : 0 }}
          transition={draw(0.95, 0.18)}
        />
      </div>
    </>
  )
}

function CostVisual({ drawing, play }: { drawing: DrawingKey; play: boolean }) {
  return (
    <div className="flex flex-col" style={rectStyle(SHEET)}>
      {/* The whole sheet, contained in the height the strip leaves, with clear air above the strip */}
      <div className="relative mb-2.5 min-h-0 flex-1 md:mb-4">
        <Picture
          image={drawing}
          alt=""
          sizes={SIZES_FULL}
          draggable={false}
          className="absolute inset-0 block h-full w-full"
          imgClassName="h-full w-full object-contain"
        />
      </div>
      <CostStrip play={play} />
    </div>
  )
}

function DetailVisual({
  drawing,
  focus,
  zoom,
  play,
}: {
  drawing: DrawingKey
  focus: readonly [number, number]
  zoom: number
  play: boolean
}) {
  const rect = detailRect(aspectOf(drawing), [focus[0], focus[1]], zoom)
  return (
    <m.div
      data-reveal
      style={{ ...rectStyle(rect), transformOrigin: `${focus[0] * 100}% ${focus[1] * 100}%` }}
      initial={false}
      animate={{ scale: play ? 1 : DETAIL_SETTLE_FROM }}
      transition={play ? { duration: T_SLOW, ease: EASE_OUT } : { duration: 0, delay: T_BASE }}
    >
      <Picture image={drawing} alt="" sizes={SIZES_DETAIL} draggable={false} className="block h-full w-full" imgClassName="h-full w-full" />
    </m.div>
  )
}

function SingleVisual({ drawing }: { drawing: DrawingKey }) {
  return <Sheet image={drawing} rect={contain(SHEET, aspectOf(drawing))} sizes={SIZES_FULL} />
}

type VisualState = {
  /** Panel 02's grid has formed */
  built: boolean
  /** The panel is showing: start its entrance (annotation, cost strip, detail) */
  play: boolean
  natural: 'full' | 'cell'
}

function VisualBody({ visual, state }: { visual: Visual; state: VisualState }) {
  switch (visual.kind) {
    case 'single':
      return <SingleVisual drawing={visual.drawing} />
    case 'grid':
      return <GridVisual drawings={visual.drawings} built={state.built} natural={state.natural} />
    case 'annotate':
      return <AnnotateVisual play={state.play} />
    case 'pair':
      return <PairVisual drawings={visual.drawings} play={state.play} />
    case 'cost':
      return <CostVisual drawing={visual.drawing} play={state.play} />
    case 'detail':
      return <DetailVisual drawing={visual.drawing} focus={visual.focus} zoom={visual.zoom} play={state.play} />
    case 'blueprint':
      return <SingleVisual drawing={visual.drawing} />
  }
}

/* ------------------------------------------------------------------------ */
/* Pinned stage                                                               */
/* ------------------------------------------------------------------------ */

/**
 * Layers for the stage. A grid panel that follows a single panel showing the
 * grid's first drawing shares that panel's layer, so the drawing persists and
 * shrinks into place instead of dissolving.
 */
type Layer = { panels: number[]; visual: Visual }

function buildLayers(list: readonly EnginePanel[]): { layers: Layer[]; layerOf: number[] } {
  const layers: Layer[] = []
  const layerOf: number[] = []
  list.forEach((p, i) => {
    const prev = list[i - 1]
    const joins =
      p.visual.kind === 'grid' && prev?.visual.kind === 'single' && prev.visual.drawing === p.visual.drawings[0]
    if (joins) {
      const l = layers[layers.length - 1]
      l.panels.push(i)
      l.visual = p.visual
    } else {
      layers.push({ panels: [i], visual: p.visual })
    }
    layerOf.push(layers.length - 1)
  })
  return { layers, layerOf }
}

const STAGE = buildLayers(panels)

export function StageVisual({ active }: { active: number }) {
  const { layers, layerOf } = STAGE
  const current = layerOf[active]
  // Keep the layer we just left fully opaque underneath, so the incoming one
  // dissolves over it rather than over a blank sheet.
  const [pair, setPair] = useState({ current, previous: -1 })
  if (pair.current !== current) setPair({ current, previous: pair.current })

  return (
    <VisualFrame>
      {layers.map((layer, i) => {
        const isCurrent = i === pair.current
        const isPrevious = i === pair.previous
        const first = layer.panels[0]
        // For a merged layer, the grid is built once its second panel is reached.
        const built = layer.visual.kind === 'grid' && (layer.panels.length === 1 || active > first)
        return (
          <m.div
            key={i}
            className={`absolute inset-0 ${isBlue(layer.visual) ? 'bg-blue-deep' : 'bg-white'}`}
            style={{ zIndex: isCurrent ? 3 : isPrevious ? 2 : 1 }}
            initial={false}
            animate={{ opacity: isCurrent || isPrevious ? 1 : 0 }}
            transition={{ duration: T_BASE, ease: EASE_IN_OUT }}
          >
            <VisualBody
              visual={layer.visual}
              state={{ built, play: layer.panels.includes(active), natural: 'full' }}
            />
          </m.div>
        )
      })}
    </VisualFrame>
  )
}

/* ------------------------------------------------------------------------ */
/* Stacked list (mobile, and without JavaScript)                              */
/* ------------------------------------------------------------------------ */

/** A single panel's visual that plays when it scrolls into view */
export function PanelVisual({ index }: { index: number }) {
  const panel = panels[index]
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { amount: 0.55 })
  const [seen, setSeen] = useState(false)
  const [built, setBuilt] = useState(false)

  useEffect(() => {
    if (inView) setSeen(true)
  }, [inView])

  // Let the single drawing register before it shrinks into the grid.
  useEffect(() => {
    if (!seen || panel.visual.kind !== 'grid') return
    const id = window.setTimeout(() => setBuilt(true), 450)
    return () => window.clearTimeout(id)
  }, [seen, panel.visual.kind])

  // The annotation replays on every entry; the other entrances run once.
  const play = panel.visual.kind === 'annotate' ? inView : seen

  return (
    <div ref={ref}>
      <VisualFrame blue={isBlue(panel.visual)} label={panel.alt}>
        <VisualBody visual={panel.visual} state={{ built, play, natural: 'cell' }} />
      </VisualFrame>
    </div>
  )
}
