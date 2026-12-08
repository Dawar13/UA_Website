'use client'

import { m } from 'motion/react'
import { useRef, useState } from 'react'
import { Cascade, useCascade } from '@/components/Cascade'
import { ChamferStroke } from '@/components/Chamfer'
import { GlowLayer } from '@/components/glow/GlowCells'
import { Picture } from '@/components/Picture'
import { EASE_IN_OUT, EASE_OUT } from '@/components/Reveal'
import { site, type ImageKey } from '@/content/site'
import { imageSet, mimeType } from '@/lib/images'
import { ItemChip, TipContext, type OpenTip } from './ItemChip'
import styles from './plant.module.css'

type Item = { readonly name: string; readonly tip?: string; readonly images?: readonly ImageKey[] }
type Layer = {
  readonly key: string
  readonly tag: string
  readonly name: string
  readonly ours: boolean
  readonly images?: readonly ImageKey[]
  readonly note?: readonly string[]
  readonly items: readonly Item[]
}
type Lane = { dir: 'up' | 'down'; label: string }

const A = site.supplier.architecture

/** Each layer's letter for its items' codes on the drawing (F1, E2, A3, B4) */
const CODE_LETTER: Record<string, string> = { floor: 'F', edge: 'E', ai: 'A', business: 'B' }
const LAYERS: readonly Layer[] = A.layers

/**
 * Entrance, bottom to top, all in place within about 0.75s: each block fades and
 * rises, then the connector above it draws from its source, then the next
 * block. Once a connector is drawn its dashes start to travel.
 */
const STEP = 0.14
const LINK_AT = 0.08
const BLOCK_S = 0.3
const LINE_S = 0.22

/** The panel's width on the sheet: the content box (sheet-x), for the sky's srcset */
const SKY_SIZES = '(min-width: 1280px) calc(100vw - 144px), (min-width: 768px) calc(100vw - 112px), calc(100vw - 64px)'

/**
 * The plant in four layers, bottom to top: the customer's shop floor
 * (outlined), Utopian Edge and Utopian AI (ours, blue), the customer's
 * business systems (outlined), joined by the connectors that carry the data,
 * all floating on the dithered sky (founder: "put the architecture diagram on
 * top of that"). Bare sky lights in orange cells under a fine pointer.
 *
 * Dense (founder: "should come in a single screen", "denser horizontally"):
 * from 1024px every layer is one band, its name in the first quarter (the
 * panel is a size container, so 25cqw is the 25% construction line) and its
 * items in one row beside it. Utopian Edge and the shop floor end on the 75%
 * line; the hardware stands in the fourth quarter on white plates, each tied
 * in by a leader with square terminals: the Edge box to its block, the two
 * line cameras to their item, and a wire from the cameras up to the box.
 * Below 1024px the bands stack their name over their items, the box sits in
 * the Edge block's corner and the cameras follow their item.
 *
 * DOM order is the reading order, Layer 1 first, with each connector between
 * the layers it joins; `flex-col-reverse` stacks it bottom to top.
 */
export function PlantDiagram({ className = '' }: { className?: string }) {
  const [open, setOpen] = useState<OpenTip>(null)
  const [floor, edge, ai, business] = LAYERS
  const L = A.links
  return (
    <TipContext.Provider value={{ open, setOpen }}>
      <figure aria-label={A.diagramLabel} className={className}>
        {/* The sky is the surface: cells light only where no block or plate is over it */}
        <div data-plant-sky data-surface="dark" className={`@container relative ${styles.panel}`}>
          <Sky />
          <GlowLayer fill="fill-hover-orange" />
          {/* the sheet's quarter lines carried across the sky, in white */}
          <div aria-hidden className="pointer-events-none absolute inset-0 hidden md:block">
            {[25, 50, 75].map((q) => (
              <div key={q} className={`absolute inset-y-0 w-px -translate-x-1/2 ${styles.quarter}`} style={{ left: `${q}%` }} />
            ))}
          </div>
          <Cascade>
            <div className="relative flex flex-col-reverse px-[var(--sky-px)] py-[var(--sky-py)]">
              <Block layer={floor} offset={0} open={open} />
              <Connector
                offset={LINK_AT}
                wire
                lanes={[
                  { dir: 'up', label: L.floorToEdge.up },
                  { dir: 'down', label: L.floorToEdge.down },
                ]}
              />
              <Block layer={edge} offset={STEP} open={open} />
              <Connector offset={STEP + LINK_AT} lanes={[{ dir: 'up', label: L.edgeToAi }]} />
              <Block layer={ai} offset={STEP * 2} open={open} />
              <Connector offset={STEP * 2 + LINK_AT} lanes={[{ dir: 'up', label: L.aiToBusiness }]} />
              <Block layer={business} offset={STEP * 3} open={open} />
            </div>
          </Cascade>
        </div>
        <figcaption className="t-small measure -mx-3 mt-3 w-fit bg-white px-3 text-balance text-ink-muted">{A.caption}</figcaption>
      </figure>
    </TipContext.Provider>
  )
}

/**
 * The dithered sky: wide from 768px, tall on phones. Covers the panel at about
 * its own scale (each dither cell lands near two device pixels on the
 * founder's laptop), drawn pixelated so the dots stay crisp. Lazy, decorative.
 */
function Sky() {
  const wide = imageSet('plant-sky')
  const tall = imageSet('plant-sky-tall')
  const fallback = wide.formats[wide.formats.length - 1]
  return (
    <picture className="pointer-events-none absolute inset-0 block overflow-hidden">
      {tall.formats.map((f) => (
        <source key={`tall-${f}`} media="(max-width: 767px)" type={mimeType(f)} srcSet={tall.srcSet[f]} sizes={SKY_SIZES} />
      ))}
      {wide.formats.slice(0, -1).map((f) => (
        <source key={f} type={mimeType(f)} srcSet={wide.srcSet[f]} sizes={SKY_SIZES} />
      ))}
      <img
        src={wide.src}
        srcSet={wide.srcSet[fallback]}
        sizes={SKY_SIZES}
        width={wide.width}
        height={wide.height}
        alt=""
        loading="lazy"
        decoding="async"
        draggable={false}
        className={`block h-full w-full object-cover object-[80%_50%] ${styles.sky}`}
      />
    </picture>
  )
}

function Block({ layer, offset, open }: { layer: Layer; offset: number; open: OpenTip }) {
  const ref = useRef<HTMLDivElement>(null)
  const delay = useCascade(ref, offset)
  const ours = layer.ours
  // The hardware drawn with this layer: the Edge box (the layer's own), or the line cameras (an item's)
  const box = layer.images?.[0]
  const cameras = layer.items.find((i) => i.images)?.images
  const hardware = layer.images ?? cameras
  // The block holding the open tooltip is lifted over the layers above it
  const lifted = open !== null && open.startsWith(`${layer.key}:`)

  return (
    <div ref={ref} className={`relative lg:flex ${lifted ? 'z-10' : ''}`}>
      <m.div
        data-reveal
        data-tone={ours ? 'dark' : undefined}
        data-surface={ours ? undefined : 'light'}
        className={`relative lg:flex lg:items-center ${hardware ? 'lg:w-[calc(75cqw-var(--sky-px))] lg:shrink-0' : 'lg:flex-1'} ${
          box ? 'lg:min-h-24' : ''
        } ${ours ? 'text-on-dark' : 'text-ink'}`}
        initial={{ opacity: 0, y: 12 }}
        animate={delay !== null ? { opacity: 1, y: 0 } : undefined}
        transition={{ duration: BLOCK_S, ease: EASE_OUT, delay: delay ?? 0 }}
      >
        {/* The ground: ours chamfered and filled, the customer's outlined. Kept
            apart from the content so the clip never cuts a tooltip. */}
        {ours ? (
          <div aria-hidden className={`chamfer chamfer-m absolute inset-0 ${styles.ours}`}>
            <ChamferStroke colour="var(--line-on-dark)" />
          </div>
        ) : (
          <div aria-hidden className={`hatch absolute inset-0 ${styles.theirs}`} />
        )}
        {/* Our name panel, the first quarter, in section hatching: full height of the block */}
        {ours ? (
          <div
            aria-hidden
            className={`hatch absolute inset-y-0 left-0 hidden lg:block ${styles.oursPanel}`}
            style={{ width: 'calc(25cqw - var(--sky-px))' }}
          />
        ) : null}
        {/* the first quarter's divider, on the 25% construction line */}
        <div
          aria-hidden
          className={`absolute inset-y-0 hidden w-px -translate-x-1/2 lg:block ${ours ? 'bg-blue-signal' : 'bg-blue-deep/60'}`}
          style={{ left: 'calc(25cqw - var(--sky-px))' }}
        />

        <div className="relative lg:grid lg:flex-1 lg:grid-cols-[calc(25cqw-var(--sky-px))_minmax(0,1fr)] lg:items-center">
          {/* Name panel: hatched in signal blue on our blocks; a white plate on the customer's */}
          <div className={`relative px-3 pt-3 md:px-4 lg:py-2.5 ${box ? 'pr-24 lg:pr-4' : ''}`}>
            <h3 className={`relative ${ours ? '' : '-mx-2 -my-1 w-fit border border-blue-deep/60 bg-white px-2 py-1'}`}>
              <span className={`t-label block ${ours ? 'text-on-dark' : 'text-ink-muted'}`}>{layer.tag}</span>
              <span className="t-title mt-1 block">{layer.name}</span>
            </h3>
            {layer.note ? (
              <ul className="t-micro relative mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
                {layer.note.map((n) => (
                  <li key={n} className="flex items-center gap-1.5">
                    <span aria-hidden className="size-[5px] shrink-0 bg-on-dark" />
                    {n}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          <ul className="flex flex-wrap items-center gap-1.5 px-3 pt-2.5 pb-3 md:px-4 lg:py-2.5">
            {layer.items.map((item, i) => (
              <ItemChip
                key={item.name}
                tipKey={`${layer.key}:${item.name}`}
                code={`${CODE_LETTER[layer.key] ?? layer.key[0].toUpperCase()}${i + 1}`}
                name={item.name}
                tip={item.tip}
                dark={ours}
                className={item.images ? 'lg:flex-1' : ''}
                after={item.images ? <CameraLeader images={item.images} /> : undefined}
              />
            ))}
          </ul>
        </div>

        {/* Below 1024px the box sits in the Edge block's top-right corner */}
        {box ? (
          <Picture
            image={box}
            alt=""
            sizes="96px"
            className="pointer-events-none absolute top-2.5 right-3 block lg:hidden"
            imgClassName="block h-20 w-auto md:h-24"
          />
        ) : null}
      </m.div>

      {/* From 1024px: the hardware in the fourth quarter, on its plate, as tall as its block */}
      {hardware ? (
        <m.div
          data-reveal
          className="relative hidden pl-[var(--hw-gap)] lg:flex"
          initial={{ opacity: 0 }}
          animate={delay !== null ? { opacity: 1 } : undefined}
          transition={{ duration: BLOCK_S, ease: EASE_OUT, delay: (delay ?? 0) + 0.08 }}
        >
          {/* the box's leader, from its block's edge (the cameras' runs from their item) */}
          {box ? <Leader end={false} className="absolute top-1/2 left-0 w-[var(--hw-gap)] -translate-y-1/2" /> : null}
          {/* No plate (founder): the renders stand on the sky, centred in their column so the
              cameras' wire runs up its axis; the leader carries on to the render's edge */}
          <div className="flex w-[var(--hw-w)] items-center">
            <Leader start={false} className="min-w-0 flex-1" />
            {/* Founder: the box a bit bigger than the cameras, the cameras a little bigger.
                Their boxes are held to the old heights (92 and 60px), so the rows never grow:
                the box's extra 4px reach into the connector gaps above and below it */}
            <div className={`flex shrink-0 items-center gap-3 ${box ? '-my-0.5' : 'py-0.5'}`}>
              {hardware.map((img) => (
                <Picture
                  key={img}
                  image={img}
                  alt=""
                  sizes="(min-width: 1024px) 96px, 1px"
                  className="block shrink-0"
                  imgClassName={`block w-auto ${box ? 'h-24' : 'h-14'}`}
                />
              ))}
            </div>
            <span className="flex-1" />
          </div>
        </m.div>
      ) : null}
    </div>
  )
}

/**
 * The line cameras, after their item. Below 1024px the renders follow it on
 * the block, tied by a short leader; from 1024px the leader runs on past the
 * block's edge to their plate in the fourth quarter (the item grows to carry
 * it: the list's 16px inset plus the gap to the plate).
 */
function CameraLeader({ images }: { images: readonly ImageKey[] }) {
  return (
    <>
      <span className="flex items-center lg:hidden">
        <Leader className="w-4" />
        <span className="flex items-center gap-2 py-1">
          {images.map((img) => (
            <Picture key={img} image={img} alt="" sizes="48px" className="block shrink-0" imgClassName="block h-11 w-auto" />
          ))}
        </span>
      </span>
      <Leader end={false} className="hidden min-w-4 flex-1 lg:block lg:-mr-[calc(1rem+var(--hw-gap))]" />
    </>
  )
}

/**
 * A leader: a 1px line with a 5px square terminal at each end, in night blue.
 * Where one crosses bare sky it is in the fourth quarter, which the sky's
 * position (80% across) keeps mostly on its pale clouds: measured against the
 * real pixels from 1024 to 1920px, at least 5.7:1 on average and 3.4:1 over
 * the worst 6px of any leader (graphics need 3:1).
 */
function Leader({ className = '', start = true, end = true }: { className?: string; start?: boolean; end?: boolean }) {
  const placed = /\babsolute\b/.test(className) ? '' : 'relative'
  return (
    <span aria-hidden className={`${placed} h-[5px] shrink-0 ${className}`}>
      <span className="absolute inset-x-0 top-[2px] h-px bg-blue-night" />
      {start ? <span className="absolute top-0 left-0 size-[5px] bg-blue-night" /> : null}
      {end ? <span className="absolute top-0 right-0 size-[5px] bg-blue-night" /> : null}
    </span>
  )
}

function Connector({ lanes, offset, wire = false }: { lanes: Lane[]; offset: number; wire?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const delay = useCascade(ref, offset)
  return (
    <div
      ref={ref}
      className="relative flex min-h-9 gap-6 pl-3 md:gap-10 md:pl-4 lg:pl-[calc(25cqw-var(--sky-px)+1.25rem)]"
    >
      {lanes.map((lane) => (
        <ConnectorLane key={lane.label} lane={lane} delay={delay} />
      ))}
      {/* the cameras' wire up to the Edge box, in the fourth quarter */}
      {wire ? (
        <div className="absolute inset-y-0 hidden lg:flex" style={{ left: 'calc(75cqw - var(--sky-px) + var(--hw-gap) + var(--hw-w) / 2 - 4.5px)' }}>
          <Line up delay={delay === null ? null : delay + LINE_S * 0.5} />
        </div>
      ) : null}
    </div>
  )
}

/** One line with its arrowhead at the target and its label beside it */
function ConnectorLane({ lane, delay }: { lane: Lane; delay: number | null }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <Line up={lane.dir === 'up'} delay={delay} />
      <m.p
        data-reveal
        data-surface="light"
        className="t-label my-1.5 bg-white px-1.5 py-1 text-ink"
        initial={{ opacity: 0 }}
        animate={delay !== null ? { opacity: 1 } : undefined}
        transition={{ duration: LINE_S, ease: EASE_OUT, delay: (delay ?? 0) + LINE_S * 0.5 }}
      >
        {lane.label}
      </m.p>
    </div>
  )
}

/**
 * A dashed connector across the sky, white dashes over night-blue ones so it
 * reads on the dark sky and on the pale clouds alike. Drawn from its source,
 * then its dashes travel the way the data moves.
 */
function Line({ up, delay }: { up: boolean; delay: number | null }) {
  const [live, setLive] = useState(false)
  const arrow = (
    <svg aria-hidden width="9" height="7" viewBox="0 0 9 7" className="block shrink-0 overflow-visible">
      <path d={up ? 'M4.5 0.5L8.5 6.5H0.5Z' : 'M0.5 0.5H8.5L4.5 6.5Z'} className="fill-white stroke-blue-night" strokeWidth="1" strokeLinejoin="round" />
    </svg>
  )
  return (
    <m.div
      data-reveal
      className={`flex w-[9px] shrink-0 flex-col self-stretch ${live ? styles.live : ''}`}
      style={{ originY: up ? 1 : 0 }}
      initial={{ scaleY: 0 }}
      animate={delay !== null ? { scaleY: 1 } : undefined}
      transition={{ duration: LINE_S, ease: EASE_IN_OUT, delay: delay ?? 0 }}
      onAnimationComplete={() => setLive(true)}
    >
      {up ? arrow : null}
      {/* out of the flow, so the line takes its height from the row, never the row from the line */}
      <span className="relative block min-h-0 flex-1">
        <svg aria-hidden width="9" className="absolute inset-0 block h-full overflow-visible">
          {/* drawn from source to target, so the dashes travel with the data */}
          <line x1="4.5" x2="4.5" y1={up ? '100%' : '0'} y2={up ? '0' : '100%'} className={`stroke-blue-night ${styles.dashUnder}`} strokeWidth="1" />
          <line x1="4.5" x2="4.5" y1={up ? '100%' : '0'} y2={up ? '0' : '100%'} className={`stroke-white ${styles.dash}`} strokeWidth="1" />
        </svg>
      </span>
      {up ? null : arrow}
    </m.div>
  )
}
