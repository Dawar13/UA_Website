'use client'

import { GlowLayer } from '@/components/glow/GlowCells'
import { imageSet, mimeType } from '@/lib/images'
import styles from './sky.module.css'

/**
 * The square halftone covers the zone, so it is drawn at the larger of the
 * zone's two sides: about 62% of the viewport's width on desktop (the zone runs
 * from the frame line to the column-8 divider), its height on squarer screens.
 */
const SIZES = '(min-width: 1024px) max(62vw, calc(100vh - 120px)), max(100vw, calc(100vh - 120px))'

/**
 * Phones draw the square at a fixed size, whatever the phone's width, so its
 * dots land on whole device pixels: at 2x the 1200 file is shown 1:1, at 3x
 * the 1800, a 4px pitch either way. Every panel's plate asks for the same
 * file, so it is fetched once.
 */
export const PHONE_SKY_PX = 600
const PHONE_SIZES = `(min-width: ${PHONE_SKY_PX}px) 100vw, ${PHONE_SKY_PX}px`

/**
 * The Engine's halftone sky (founder, Engine round): the founder's cloud
 * picture, re-halftoned at its output size, with the drawing frame floating on
 * it. `stage`: the pinned stage's sky, filling the visual pane's zone. `phone`:
 * the stacked list's plate behind one panel's frame, below 768px only, `focus`
 * placing the panel's own patch of the square. Bare sky lights in orange cells
 * under a fine pointer, as on the plant diagram's sky; the frame is its own
 * surface, so no cell lights under a drawing, and the section's blue cells
 * stop at the sky's edge. Lazy and decorative; night blue shows until it
 * arrives.
 */
export function EngineSky({ focus, variant = 'stage' }: { focus: string; variant?: 'stage' | 'phone' }) {
  const set = imageSet('engine-sky')
  const fallback = set.formats[set.formats.length - 1]
  const phone = variant === 'phone'
  const sizes = phone ? PHONE_SIZES : SIZES
  return (
    <div
      aria-hidden
      data-engine-sky
      data-surface="dark"
      className={`overflow-hidden bg-blue-night ${phone ? styles.phoneSky : styles.sky}`}
    >
      <picture className="pointer-events-none absolute inset-0 block">
        {set.formats.slice(0, -1).map((f) => (
          <source key={f} type={mimeType(f)} srcSet={set.srcSet[f]} sizes={sizes} />
        ))}
        <img
          data-sky
          src={set.src}
          srcSet={set.srcSet[fallback]}
          sizes={sizes}
          width={set.width}
          height={set.height}
          alt=""
          loading="lazy"
          decoding="async"
          draggable={false}
          className={`block h-full w-full select-none ${phone ? styles.phoneImage : styles.image}`}
          style={{ objectPosition: focus }}
        />
      </picture>
      <GlowLayer fill="fill-hover-orange" />
    </div>
  )
}
