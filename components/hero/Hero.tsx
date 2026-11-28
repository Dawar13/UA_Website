import { CursorGrid } from '@/components/CursorGrid'
import { Picture } from '@/components/Picture'
import { site } from '@/content/site'
import { HeroSlideshow, type Slide } from './HeroSlideshow'
import { Nameplate } from './Nameplate'

const NIGHT = '7, 25, 63' // --blue-night as RGB, for the overlay stops

/**
 * The legibility overlay (CLAUDE.md 6.1), the one permitted gradient. Bottom to
 * top it is the specified 0.62 / 0.18 at 45% / 0.10, extended at the top with a
 * deeper night-blue band under the nav so its white links keep 4.5:1 on every
 * photograph (the bright skies of hero-04 and hero-05 and the lit truss of
 * hero-01 sit right under it; measured worst case 6.2:1). The band eases out
 * over several stops so it never reads as an edge.
 */
const OVERLAY = `linear-gradient(to bottom,
  rgba(${NIGHT}, 0.8) 0px,
  rgba(${NIGHT}, 0.78) 52px,
  rgba(${NIGHT}, 0.64) 84px,
  rgba(${NIGHT}, 0.42) 116px,
  rgba(${NIGHT}, 0.24) 148px,
  rgba(${NIGHT}, 0.14) 180px,
  rgba(${NIGHT}, 0.1) 212px,
  rgba(${NIGHT}, 0.18) 55%,
  rgba(${NIGHT}, 0.62) 100%)`

/**
 * 01 Hero: full-bleed photographs dissolving into one another, the legibility
 * overlay, the cursor grid (fine pointers only), and the nameplate.
 */
export function Hero() {
  const { hero } = site
  const slides: Slide[] = hero.images.map((img, i) => ({
    origin: img.objectPosition,
    node: (
      <Picture
        image={img.key}
        alt={img.alt}
        sizes="100vw"
        priority={i === 0}
        draggable={false}
        className="absolute inset-0 block h-full w-full"
        imgClassName="h-full w-full object-cover select-none"
        imgStyle={{ objectPosition: img.objectPosition }}
      />
    ),
  }))

  return (
    <section
      id="hero"
      aria-labelledby="hero-name"
      data-tone="dark"
      className="relative h-[100svh] min-h-[600px] overflow-hidden bg-blue-night text-on-dark"
    >
      <HeroSlideshow slides={slides} />
      <div aria-hidden className="pointer-events-none absolute inset-0" style={{ backgroundImage: OVERLAY }} />
      <CursorGrid />
      {/* Phones: frame line to frame line, one content inset above the bottom. From 768px:
          bottom-left on the content edge, 48px above the sheet border's bottom line. */}
      <Nameplate className="absolute bottom-[var(--content-x)] left-[var(--margin)] right-[var(--margin)] md:left-[var(--content-x)] md:right-auto md:bottom-[calc(var(--margin)+48px)]" />
    </section>
  )
}
