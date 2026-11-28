import { Chamfer } from '@/components/Chamfer'
import { site } from '@/content/site'

/**
 * Width of the name in em when set in the hero style. "Utopian Autonomy" measures
 * 10.17em in Archivo 500 at -0.02em tracking; 10.4 leaves about 2% for the
 * fallback font while Archivo loads. Re-measure if the name changes.
 */
const NAME_FIT_EM = 10.4
/** Phones never set the name larger than this, however wide the screen */
const NAME_MAX_PHONE = '2.25rem'

// Entrance (CLAUDE.md 6.1): 250ms fade with 8px rise, 120ms after first paint.
// A CSS animation, so it runs from the server HTML without waiting for hydration.
// Reduced motion: no animation, the plate is simply there.
//
// Phones (below 768px): the name is sized to fill the content column on one line,
// so it starts and ends exactly on the two content edges.
const NAMEPLATE_CSS = `
@keyframes ua-nameplate-in {
  from { opacity: 0; transform: translate3d(0, 8px, 0); }
  to { opacity: 1; transform: translate3d(0, 0, 0); }
}
@media (prefers-reduced-motion: no-preference) {
  .ua-nameplate { animation: ua-nameplate-in 250ms var(--ease-out) 120ms both; }
}
@media (max-width: 767.98px) {
  .ua-nameplate-name { font-size: min(${NAME_MAX_PHONE}, calc((100vw - 2 * var(--content-x)) / ${NAME_FIT_EM})); }
}
`

/**
 * The hero title block: a night-blue plate, chamfered top-right (large), with
 * the name (the page's only h1), a 40px rule and the tagline. Text boxes are
 * trimmed to cap height and baseline so the 28px padding is the optical margin.
 *
 * From 768px the plate sits on the content edge with the specified padding
 * (28 40 28 32). On phones it spans the sheet border, frame line to frame line,
 * like a title block drawn on the border, and its padding is one gutter, so the
 * name and tagline start on the content edge with everything below the hero.
 */
export function Nameplate({ className = '' }: { className?: string }) {
  const { hero } = site
  return (
    <>
      <style href="ua-nameplate" precedence="default">
        {NAMEPLATE_CSS}
      </style>
      <div className={className}>
        <Chamfer size="l" className="ua-nameplate bg-blue-night px-[var(--gutter)] py-7 text-on-dark md:pl-8 md:pr-10">
          <h1 id="hero-name" className="ua-nameplate-name t-hero [text-box:trim-both_cap_alphabetic]">
            {hero.name}
          </h1>
          <span aria-hidden className="my-5 block h-px w-10 bg-white/30" />
          <p className="t-body text-balance text-on-dark-muted [text-box:trim-both_cap_alphabetic]">{hero.tagline}</p>
        </Chamfer>
      </div>
    </>
  )
}
