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
 * The pinned stage's sky (founder, Engine round): the founder's cloud picture,
 * re-halftoned at its output size, filling the visual pane's zone, with the
 * drawing frame floating on it. Bare sky lights in orange cells under a fine
 * pointer, as on the plant diagram's sky; the frame is its own surface, so no
 * cell lights under a drawing, and the section's blue cells stop at the
 * zone's edge. Lazy and decorative; night blue shows until it arrives.
 */
export function EngineSky({ focus }: { focus: string }) {
  const set = imageSet('engine-sky')
  const fallback = set.formats[set.formats.length - 1]
  return (
    <div aria-hidden data-engine-sky data-surface="dark" className={`overflow-hidden bg-blue-night ${styles.sky}`}>
      <picture className="pointer-events-none absolute inset-0 block">
        {set.formats.slice(0, -1).map((f) => (
          <source key={f} type={mimeType(f)} srcSet={set.srcSet[f]} sizes={SIZES} />
        ))}
        <img
          data-sky
          src={set.src}
          srcSet={set.srcSet[fallback]}
          sizes={SIZES}
          width={set.width}
          height={set.height}
          alt=""
          loading="lazy"
          decoding="async"
          draggable={false}
          className={`block h-full w-full select-none ${styles.image}`}
          style={{ objectPosition: focus }}
        />
      </picture>
      <GlowLayer fill="fill-hover-orange" />
    </div>
  )
}
