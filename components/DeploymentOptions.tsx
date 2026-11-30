'use client'

import { m, type Variants } from 'motion/react'
import { useRef } from 'react'
import type { ImageKey } from '@/content/site'
import { Cascade, useCascade } from './Cascade'
import { GlowLayer } from './glow/GlowCells'
import { Picture } from './Picture'
import { EASE_OUT } from './Reveal'

export type DeploymentOption = { number: string; title: string; body: string; image: ImageKey }

/**
 * The tiles reveal in order, 100ms apart, each fading and rising over 300ms;
 * inside its frame the image settles from 1.04 to 1 over 400ms, so the
 * artwork arrives a beat after its frame. Transform and opacity only.
 */
const TILE_STEP = 0.1
const REVEAL_S = 0.3
const SETTLE_FROM = 1.04
const SETTLE_S = 0.4
const TEXT_AFTER = 0.08

/**
 * From 768px the tile spans its column, up to 320px, and never so tall that
 * the options run past the bottom frame line when the section opens at the top
 * of a short laptop screen (the founder's is about 708px): 27.5rem is the
 * label, heading offset and the text under the tile. Never under 160px.
 */
const TILE_MAX = 'md:max-w-[clamp(10rem,calc(100svh-27.5rem),20rem)]'
/** Rendered width of the tile: 112px on phones, at most 320px from 768px */
const SIZES = '(min-width: 768px) 320px, 112px'

const item: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: REVEAL_S, ease: EASE_OUT } },
}

export function DeploymentOptions({ options, className = '' }: { options: readonly DeploymentOption[]; className?: string }) {
  return (
    <Cascade>
      <ul className={`grid grid-cols-1 gap-y-10 md:grid-cols-3 md:gap-x-6 md:gap-y-16 lg:col-span-3 lg:gap-x-0 ${className}`}>
        {options.map((o, i) => (
          <Option key={o.number} option={o} index={i} />
        ))}
      </ul>
    </Cascade>
  )
}

function Option({ option, index }: { option: DeploymentOption; index: number }) {
  const ref = useRef<HTMLLIElement>(null)
  const delay = useCascade(ref, index * TILE_STEP)
  const play = delay !== null
  const d = delay ?? 0

  return (
    // Phones: a 112px tile with the numeral and title set beside it like a
    // title block (numeral on its top line, title on its bottom line), the
    // body full width beneath. From 768px: the tile spans its column, up to
    // 320px (TILE_MAX), above the text.
    <li ref={ref} className="grid grid-cols-[7rem_minmax(0,1fr)] gap-x-5 md:block lg:px-6">
      {/* The founder's artwork, decorative beside its title; a fixed square box, so nothing shifts as it loads */}
      <m.div
        aria-hidden
        data-reveal
        data-surface="dark"
        className={`chamfer chamfer-s relative size-28 overflow-hidden bg-blue-signal md:chamfer-m md:aspect-square md:h-auto md:w-full ${TILE_MAX}`}
        initial={{ opacity: 0, y: 12 }}
        animate={play ? { opacity: 1, y: 0 } : undefined}
        transition={{ duration: REVEAL_S, ease: EASE_OUT, delay: d }}
      >
        <m.div
          data-reveal
          className="absolute inset-0"
          initial={{ scale: SETTLE_FROM }}
          animate={play ? { scale: 1 } : undefined}
          transition={{ duration: SETTLE_S, ease: EASE_OUT, delay: d }}
        >
          <Picture
            image={option.image}
            alt=""
            sizes={SIZES}
            draggable={false}
            className="block h-full w-full"
            imgClassName="h-full w-full object-cover select-none"
          />
        </m.div>
        {/* Glowing cells under a fine pointer, over the artwork */}
        <GlowLayer />
      </m.div>
      {/* Only orchestrates the stagger, so on phones it steps out of the grid */}
      <m.div
        className="contents md:block"
        initial="hidden"
        animate={play ? 'show' : 'hidden'}
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.04, delayChildren: d + TEXT_AFTER } } }}
      >
        <div className="flex min-h-28 flex-col justify-between gap-2 md:block md:min-h-0">
          <m.p data-reveal variants={item} className="t-numeral text-ink md:mt-8">
            {option.number}
          </m.p>
          <m.h3 data-reveal variants={item} className="t-title md:mt-4">
            {option.title}
          </m.h3>
        </div>
        <m.p data-reveal variants={item} className="t-small measure col-span-2 mt-4 text-ink-muted md:mt-3">
          {option.body}
        </m.p>
      </m.div>
    </li>
  )
}
