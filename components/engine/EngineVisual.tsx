'use client'

import { m, useInView } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ChamferStroke } from '@/components/Chamfer'
import { GlowLayer } from '@/components/glow/GlowCells'
import { Picture } from '@/components/Picture'
import { EASE_IN_OUT, EASE_OUT, T_BASE, T_SLOW } from '@/components/Reveal'
import { site, type DrawingKey, type EnginePanel, type EngineVisual as Visual } from '@/content/site'
import { AnnotationOverlay } from './AnnotationOverlay'
import { ArchiveVisual } from './ArchiveVisual'
import { CostStrip } from './CostStrip'
import { EngineSky } from './EngineSky'
import {
  SHEET,
  aspectOf,
  contain,
  detailRect,
  flip,
  gridCells,
  pairRow,
  pairStack,
  rectStyle,
  rectStyleIn,
  type PairLayout,
  type Rect,
} from './geometry'
import { PairMatch } from './PairMatch'
import styles from './sky.module.css'

// Left pane of the engine: a fixed 4:3 frame, chamfered top-right, with a
// white sheet inside on which the drawings sit. The pinned stage stacks one
// layer per visual and cross-dissolves between them; panels 01 and 02 share a
// layer so the single drawing can shrink into the grid.

const panels = site.engine.panels

/**
 * The 01 to 02 move (CLAUDE.md 6.5), quick so a fast scroll never lands on a
 * half-built grid: the drawing shrinks into its cell, then the other three
 * fade in behind it, the whole build done in about 0.6s. Reversing undoes it
 * in about 0.45s.
 */
const SHRINK_S = 0.34
const GRID_STAGGER = 0.04
const GRID_FADE = 0.18
const UNBUILD_FADE = 0.12
const UNBUILD_STAGGER = 0.03
/** The stacked list shows the single drawing this long before it shrinks into the grid, in ms */
const GRID_HOLD_MS = 250
const DETAIL_SETTLE_FROM = 0.965

/** Rendered widths of the frame, for srcset selection */
const SIZES_FULL = '(min-width: 1024px) 55vw, (min-width: 768px) 60vw, 92vw'
const SIZES_HALF = '(min-width: 1024px) 28vw, (min-width: 768px) 30vw, 46vw'
/** The detail is laid out at its full enlarged size: about 2.2 frame widths */
const SIZES_DETAIL = '(min-width: 1024px) 115vw, (min-width: 768px) 135vw, 190vw'

/**
 * Phones: which patch of the square sky each panel's plate shows (object-position
 * of the square, drawn at its own size, in the plate), so the sky changes from
 * panel to panel as the list scrolls, each frame on open sky with cloud round it.
 */
const PHONE_SKY_FOCUS = [
  '30% 0%', // 01: cloud left and above, night sky at the right
  '100% 0%', // 02: night at the upper left, cloud to the right
  '0% 56%', // 03: a dark streak above, cloud below
  '75% 0%', // 04 (tall): night above, cloud down the right
  '50% 100%', // 05 (square): cloud with blue gaps
  '0% 100%', // 06: the dark cloud shadows at the left
  '25% 85%', // 07 (blue frame): mostly white cloud, so the blue panel stands out
  '100% 56%', // 08 (blueprint): white cloud at the right, night at the upper left
]

const isBlue = (v: Visual) => v.kind === 'blueprint' || v.kind === 'archive'
/** Blue visuals that take the glowing cells (the archive animation does not: it moves under the pointer) */
const glows = (v: Visual) => v.kind === 'blueprint'

/* ------------------------------------------------------------------------ */
/* Frame                                                                      */
/* ------------------------------------------------------------------------ */

type FrameProps = {
  blue?: boolean
  /** Glowing cells over the contents (the blueprint) */
  glow?: boolean
  label?: string
  /** Width over height, for the taller phone frames (pair, cost); 4:3 when omitted */
  aspect?: number
  children: ReactNode
}

/** 4:3 frame, chamfer-m, 1px line-on-dark outline drawn above the contents */
export function VisualFrame({ blue = false, glow = false, label, aspect, children }: FrameProps) {
  return (
    <div
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      // The cursor follows the sheet, not the section: blue over white drawings, white over the blueprint
      data-surface={blue ? 'dark' : 'light'}
      className={`chamfer relative w-full overflow-hidden ${aspect ? '' : 'aspect-[4/3]'} ${blue ? 'bg-blue-deep' : 'bg-white'}`}
      style={{ ['--c' as string]: 'var(--chamfer-m)', aspectRatio: aspect }}
    >
      {children}
      {/* The blueprint glows under a fine pointer, over its linework */}
      {glow ? <GlowLayer /> : null}
      {/* A white sheet on a phone's sky takes the plate's night-blue edge (--sheet-edge), or it would
          melt into a white cloud; the blue panels keep theirs */}
      <div className="pointer-events-none absolute inset-0 z-10">
        <ChamferStroke colour={blue ? 'var(--line-on-dark)' : 'var(--sheet-edge, var(--line-on-dark))'} />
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
              ? { duration: GRID_FADE, ease: EASE_OUT, delay: SHRINK_S + j * GRID_STAGGER }
              : { duration: UNBUILD_FADE, ease: EASE_OUT, delay: (drawings.length - 2 - j) * UNBUILD_STAGGER }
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
        transition={{ duration: SHRINK_S, ease: EASE_IN_OUT, delay: built ? 0 : UNBUILD_FADE }}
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

/** Panel 04's two drawings at the rectangles of a pair layout, with the comparison connector over them */
function PairSheets({
  layout,
  drawings,
  play,
  sizes,
}: {
  layout: PairLayout
  drawings: readonly [DrawingKey, DrawingKey]
  play: boolean
  sizes: string
}) {
  return (
    <>
      {drawings.map((d, i) => (
        <div key={d} style={rectStyleIn(layout.rects[i], layout.H)}>
          <Picture
            image={d}
            alt=""
            sizes={sizes}
            draggable={false}
            className="block h-full w-full"
            imgClassName="h-full w-full select-none"
          />
        </div>
      ))}
      <PairMatch layout={layout} drawings={drawings} play={play} />
    </>
  )
}

const aspectsOf = (drawings: readonly [DrawingKey, DrawingKey]) =>
  [aspectOf(drawings[0]), aspectOf(drawings[1])] as const

/**
 * Panel 04: two similar parts side by side. The same three features are traced
 * on both, and leaders run from them under the sheets to a node between them,
 * where each pair is matched: a comparison, not two thumbnails.
 */
function PairVisual({ drawings, play }: { drawings: readonly [DrawingKey, DrawingKey]; play: boolean }) {
  return <PairSheets layout={pairRow(aspectsOf(drawings))} drawings={drawings} play={play} sizes={SIZES_HALF} />
}

/**
 * Phones: the pair one above the other, each sheet the frame's full working
 * width. The node sits in the band between them; the leaders run straight down
 * from the upper sheet and straight up from the lower one.
 */
function PairStackVisual({ drawings, play }: { drawings: readonly [DrawingKey, DrawingKey]; play: boolean }) {
  return <PairSheets layout={pairStack(aspectsOf(drawings))} drawings={drawings} play={play} sizes="92vw" />
}

/** Frame aspect (width over height) of the stacked pair on phones */
function pairStackAspect(drawings: readonly [DrawingKey, DrawingKey]): number {
  return 1 / pairStack(aspectsOf(drawings)).H
}

/** Phones: the cost frame is square, so the sheet keeps its width above the strip */
const COST_PHONE_ASPECT = 1

function CostVisual({ drawing, play, fill = false }: { drawing: DrawingKey; play: boolean; fill?: boolean }) {
  return (
    // `fill`: any frame shape, inset by the sheet margin on every side (padding
    // percentages are of the width, so the inset is even)
    <div className={fill ? 'absolute inset-0 flex flex-col p-[4%]' : 'flex flex-col'} style={fill ? undefined : rectStyle(SHEET)}>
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
    case 'archive':
      return <ArchiveVisual drawing={visual.drawing} focus={visual.focus} zoom={visual.zoom} play={state.play} />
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
            data-surface={isBlue(layer.visual) ? 'dark' : 'light'}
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
            {glows(layer.visual) ? <GlowLayer /> : null}
            {/* On the sky a white sheet needs its own edge, or it melts into a white cloud: a
                night-blue hairline, which dissolves with its layer */}
            {isBlue(layer.visual) ? null : <ChamferStroke colour="var(--blue-night)" />}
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
    const id = window.setTimeout(() => setBuilt(true), GRID_HOLD_MS)
    return () => window.clearTimeout(id)
  }, [seen, panel.visual.kind])

  // The annotation replays on every entry; the other entrances run once.
  const play = panel.visual.kind === 'annotate' ? inView : seen
  const v = panel.visual

  // Phones get a taller frame for the pair (stacked) and the cost build-up
  // (square). This list also serves every width without JavaScript, where the
  // 4:3 frame stays from 768px, so both are rendered and CSS picks one.
  const phone =
    v.kind === 'pair' ? (
      <VisualFrame label={panel.alt} aspect={pairStackAspect(v.drawings)}>
        <PairStackVisual drawings={v.drawings} play={play} />
      </VisualFrame>
    ) : v.kind === 'cost' ? (
      <VisualFrame label={panel.alt} aspect={COST_PHONE_ASPECT}>
        <CostVisual drawing={v.drawing} play={play} fill />
      </VisualFrame>
    ) : null

  const frame = (
    <VisualFrame blue={isBlue(v)} glow={glows(v)} label={panel.alt}>
      <VisualBody visual={v} state={{ built, play, natural: 'cell' }} />
    </VisualFrame>
  )

  return (
    // Phones: the frame floats on a plate of the halftone sky, as in the pinned stage
    <div data-phone-sky className={styles.phonePlate}>
      <EngineSky variant="phone" focus={PHONE_SKY_FOCUS[index] ?? PHONE_SKY_FOCUS[0]} />
      <div ref={ref} className="relative">
        {phone ? (
          <>
            <div className="md:hidden">{phone}</div>
            <div className="hidden md:block">{frame}</div>
          </>
        ) : (
          frame
        )}
      </div>
    </div>
  )
}
