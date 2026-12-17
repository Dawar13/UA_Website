import { CursorGrid } from '@/components/CursorGrid'
import { Picture } from '@/components/Picture'
import { site } from '@/content/site'
import { HeroFilm } from './HeroFilm'
import { Nameplate } from './Nameplate'

const NIGHT = '7, 25, 63' // --blue-night as RGB, for the overlay stops

/**
 * The legibility overlay (CLAUDE.md 6.1), the one permitted gradient. Bottom to
 * top it is the specified 0.62 / 0.18 at 45% / 0.10, extended at the top with a
 * deeper night-blue band under the nav so its white links keep 4.5:1 over every
 * frame of the films (the factory clip's bright sky sits right under it). The
 * band eases out over several stops so it never reads as an edge.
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

type HeroContent = typeof site.hero | typeof site.supplier.hero

/**
 * 01 Hero: the founder's three films, full bleed, dissolving one into the next
 * over the first clip's poster; the legibility overlay; the cursor grid (fine
 * pointers only); and the nameplate.
 *
 * The Supplier view (founder, supplier round) is the same hero with its own
 * films and nameplate copy. Its poster is lazy, so the OEM view never fetches
 * it; when the Supplier view is chosen before paint, the head script preloads
 * it at high priority instead (lib/view.ts).
 */
export function Hero({ content = site.hero, id = 'hero' }: { content?: HeroContent; id?: string }) {
  const hero = content
  const supplier = id !== 'hero'
  const [first] = hero.videos
  // The first clip's exact first frame: the LCP image, painted before any video loads
  const poster = (
    <Picture
      image={first.poster}
      alt={first.alt}
      sizes="100vw"
      priority={!supplier}
      draggable={false}
      className="absolute inset-0 block h-full w-full"
      imgClassName="h-full w-full object-cover select-none"
      imgStyle={{ objectPosition: first.objectPosition }}
    />
  )

  return (
    <section
      id={id}
      aria-labelledby={`${id}-name`}
      data-hero
      data-tone="dark"
      className="relative h-[100svh] min-h-[600px] overflow-hidden bg-blue-night text-on-dark"
    >
      <HeroFilm clips={hero.videos.map((v) => ({ src: v.src, objectPosition: v.objectPosition }))} poster={poster} />
      <div aria-hidden className="pointer-events-none absolute inset-0" style={{ backgroundImage: OVERLAY }} />
      <CursorGrid />
      {/* Phones: frame line to frame line, one content inset above the bottom. From 768px:
          the plate bottom-left on the content edge, 48px above the sheet border's bottom
          line, and the backer tag in the bottom-right corner (Nameplate). */}
      <Nameplate content={hero} id={`${id}-name`} className="absolute bottom-[var(--content-x)] left-[var(--margin)] right-[var(--margin)] md:left-[var(--content-x)] md:right-[var(--content-x)] md:bottom-[calc(var(--margin)+48px)]" />
    </section>
  )
}
