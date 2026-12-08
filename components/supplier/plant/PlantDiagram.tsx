'use client'

import { m } from 'motion/react'
import { useRef, useState } from 'react'
import { Cascade, useCascade } from '@/components/Cascade'
import { Picture } from '@/components/Picture'
import { EASE_IN_OUT, EASE_OUT } from '@/components/Reveal'
import { site, type ImageKey } from '@/content/site'
import { ItemChip, TipContext, type OpenTip } from './ItemChip'
import styles from './plant.module.css'

type Item = { readonly name: string; readonly tip?: string; readonly image?: ImageKey }
type Layer = {
  readonly key: string
  readonly tag: string
  readonly name: string
  readonly ours: boolean
  readonly image?: ImageKey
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

/**
 * The plant in four layers, bottom to top: the customer's shop floor
 * (outlined), Utopian Edge and Utopian AI (ours, blue), the customer's
 * business systems (outlined), joined by the connectors that carry the data.
 *
 * Laid out on the sheet's quarter lines (the drawing is a size container, so
 * 25cqw is the 25% construction line): from 1024px each block's name sits in
 * the first quarter, its items in the rest; Utopian Edge spans three quarters
 * and the box itself stands in the fourth, on the block's base line. Below
 * 768px the box sits in the block's top-right corner.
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
        <Cascade>
          <div className="@container flex flex-col-reverse">
            <Block layer={floor} offset={0} open={open} />
            <Connector
              offset={LINK_AT}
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
        <figcaption className="t-small measure -mx-3 mt-6 w-fit bg-white px-3 text-balance text-ink-muted md:mt-8">{A.caption}</figcaption>
      </figure>
    </TipContext.Provider>
  )
}

function Block({ layer, offset, open }: { layer: Layer; offset: number; open: OpenTip }) {
  const ref = useRef<HTMLDivElement>(null)
  const delay = useCascade(ref, offset)
  const ours = layer.ours
  const box = layer.image
  // The block holding the open tooltip is lifted over the layers above it
  const lifted = open !== null && open.startsWith(`${layer.key}:`)

  return (
    <div ref={ref} className={`relative md:grid md:grid-cols-4 ${lifted ? 'z-10' : ''}`}>
      <m.div
        data-reveal
        data-tone={ours ? 'dark' : undefined}
        className={`relative ${box ? 'md:col-span-3 md:min-h-36' : 'md:col-span-4'} ${ours ? 'text-on-dark' : 'text-ink'}`}
        initial={{ opacity: 0, y: 12 }}
        animate={delay !== null ? { opacity: 1, y: 0 } : undefined}
        transition={{ duration: BLOCK_S, ease: EASE_OUT, delay: delay ?? 0 }}
      >
        {/* The ground: ours chamfered and filled, the customer's outlined. Kept
            apart from the content so the clip never cuts a tooltip. */}
        {ours ? (
          <div aria-hidden className={`chamfer chamfer-m absolute inset-0 ${styles.ours}`} />
        ) : (
          <div aria-hidden className={`hatch absolute inset-0 ${styles.theirs}`} />
        )}
        {/* Our name panel, the first quarter, in section hatching: full height of the block */}
        {ours ? <div aria-hidden className={`hatch absolute inset-y-0 left-0 hidden lg:block ${styles.oursPanel}`} style={{ width: '25cqw' }} /> : null}
        {/* the first quarter's divider, on the 25% construction line */}
        <div
          aria-hidden
          className={`absolute inset-y-0 hidden w-px -translate-x-1/2 lg:block ${ours ? 'bg-blue-signal' : 'bg-blue-deep/60'}`}
          style={{ left: '25cqw' }}
        />

        <div className="relative lg:grid lg:grid-cols-[25cqw_minmax(0,1fr)]">
          {/* Name panel: hatched in signal blue on our blocks; a white plate on the customer's */}
          <div className={`relative px-4 pt-3 md:px-5 md:pt-4 lg:py-4 ${box ? 'pr-32 md:pr-5' : ''}`}>
            <h3 className={`relative ${ours ? '' : '-mx-2 -my-1 w-fit border border-blue-deep/60 bg-white px-2 py-1'}`}>
              <span className={`t-label block ${ours ? 'text-on-dark' : 'text-ink-muted'}`}>{layer.tag}</span>
              <span className="t-title mt-1.5 block">{layer.name}</span>
            </h3>
            {layer.note ? (
              <ul className="relative mt-2.5 space-y-1">
                {layer.note.map((n) => (
                  <li key={n} className="t-label flex items-baseline gap-2">
                    <span aria-hidden className="size-[5px] shrink-0 -translate-y-px bg-on-dark" />
                    {n}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          <ul className="flex flex-wrap items-center gap-1.5 px-4 pt-3 pb-3 md:px-5 md:pb-4 lg:self-center lg:py-4">
            {layer.items.map((item, i) => (
              <ItemChip
                key={item.name}
                tipKey={`${layer.key}:${item.name}`}
                code={`${CODE_LETTER[layer.key] ?? layer.key[0].toUpperCase()}${i + 1}`}
                name={item.name}
                tip={item.tip}
                dark={ours}
                after={
                  item.image ? (
                    <Picture image={item.image} alt="" sizes="64px" className="block shrink-0" imgClassName="block h-12 w-auto" />
                  ) : undefined
                }
              />
            ))}
          </ul>
        </div>
      </m.div>

      {/* Utopian Edge, the box: beside the block on the white ground, standing
          on its base line, as tall as the block (phones: in its corner) */}
      {box ? (
        <m.div
          data-reveal
          className="pointer-events-none absolute top-3 right-3 md:relative md:top-auto md:right-auto"
          initial={{ opacity: 0 }}
          animate={delay !== null ? { opacity: 1 } : undefined}
          transition={{ duration: BLOCK_S, ease: EASE_OUT, delay: (delay ?? 0) + 0.08 }}
        >
          <Picture
            image={box}
            alt=""
            sizes="(min-width: 768px) 200px, 96px"
            className="block h-24 md:absolute md:inset-y-0 md:left-6 md:h-auto md:max-w-[calc(100%-1.5rem)]"
            imgClassName="block h-full w-auto object-contain object-left-bottom"
          />
        </m.div>
      ) : null}
    </div>
  )
}

function Connector({ lanes, offset }: { lanes: Lane[]; offset: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const delay = useCascade(ref, offset)
  return (
    <div
      ref={ref}
      className="flex h-11 gap-6 pl-4 md:h-12 md:gap-10 md:pl-5 lg:pl-[calc(25cqw+1.25rem)]"
    >
      {lanes.map((lane) => (
        <ConnectorLane key={lane.label} lane={lane} delay={delay} />
      ))}
    </div>
  )
}

/** One line with its arrowhead at the target and its label beside it */
function ConnectorLane({ lane, delay }: { lane: Lane; delay: number | null }) {
  const [live, setLive] = useState(false)
  const up = lane.dir === 'up'
  const arrow = (
    <svg aria-hidden width="9" height="6" viewBox="0 0 9 6" className="block shrink-0 fill-ink">
      <path d={up ? 'M4.5 0L8 6H1Z' : 'M1 0H8L4.5 6Z'} />
    </svg>
  )
  return (
    <div className="flex min-w-0 items-center gap-3">
      <m.div
        data-reveal
        className={`flex h-full w-[9px] shrink-0 flex-col ${live ? styles.live : ''}`}
        style={{ originY: up ? 1 : 0 }}
        initial={{ scaleY: 0 }}
        animate={delay !== null ? { scaleY: 1 } : undefined}
        transition={{ duration: LINE_S, ease: EASE_IN_OUT, delay: delay ?? 0 }}
        onAnimationComplete={() => setLive(true)}
      >
        {up ? arrow : null}
        <svg aria-hidden width="9" className="block min-h-0 flex-1 overflow-visible">
          {/* drawn from source to target, so the dashes travel with the data */}
          <line x1="4.5" x2="4.5" y1={up ? '100%' : '0'} y2={up ? '0' : '100%'} className={`stroke-ink ${styles.dash}`} strokeWidth="1" />
        </svg>
        {up ? null : arrow}
      </m.div>
      <m.p
        data-reveal
        className="t-label -mx-1 bg-white px-1 text-ink-muted"
        initial={{ opacity: 0 }}
        animate={delay !== null ? { opacity: 1 } : undefined}
        transition={{ duration: LINE_S, ease: EASE_OUT, delay: (delay ?? 0) + LINE_S * 0.5 }}
      >
        {lane.label}
      </m.p>
    </div>
  )
}
