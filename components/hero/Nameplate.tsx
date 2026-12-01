import { Chamfer } from '@/components/Chamfer'
import { site } from '@/content/site'

/** Phones never set the headline larger than this, however wide the screen */
const HEADLINE_MAX_PHONE = '2rem'
/**
 * On phones the headline is sized from the content column so it breaks into
 * three even lines ("Find any part, / drawing or price / in seconds."): the
 * longest line measures about 8.8em in Archivo 500, and 9.2 leaves room for
 * the fallback font while Archivo loads. Re-measure if the headline changes.
 */
const HEADLINE_FIT_EM = 9.2

// Entrance (CLAUDE.md 6.1): 250ms fade with 8px rise, 120ms after first paint.
// A CSS animation, so it runs from the server HTML without waiting for hydration.
// Reduced motion: no animation, the plate is simply there.
const NAMEPLATE_CSS = `
@keyframes ua-nameplate-in {
  from { opacity: 0; transform: translate3d(0, 8px, 0); }
  to { opacity: 1; transform: translate3d(0, 0, 0); }
}
@media (prefers-reduced-motion: no-preference) {
  .ua-nameplate { animation: ua-nameplate-in 250ms var(--ease-out) 120ms both; }
}
.ua-headline { font-size: clamp(2rem, 3.6vw, 3.5rem); }
@media (max-width: 767.98px) {
  .ua-headline { font-size: min(${HEADLINE_MAX_PHONE}, calc((100vw - 2 * var(--content-x)) / ${HEADLINE_FIT_EM})); }
}
`

/**
 * The hero title block: a night-blue plate, chamfered top-right (large).
 * Founder, after review: the promise is the headline. The tagline sits above
 * it as a small mono line, then the 40px rule, then the headline, the page's
 * only h1, in sentence case on two lines (three on phones), its box held to
 * those lines (10.4em) so the plate ends with the text. Text boxes are
 * trimmed to cap height and baseline so the 28px padding is the optical margin.
 *
 * From 768px the plate sits on the content edge with the specified padding
 * (28 40 28 32). On phones it spans the sheet border, frame line to frame line,
 * like a title block drawn on the border, and its padding is one gutter, so the
 * text starts on the content edge with everything below the hero.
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
          <p className="t-label text-balance text-on-dark-muted [text-box:trim-both_cap_alphabetic]">{hero.tagline}</p>
          <span aria-hidden className="my-5 block h-px w-10 bg-white/30" />
          <h1
            id="hero-name"
            className="ua-headline max-w-[10.4em] font-sans font-medium leading-[1.05] tracking-[-0.02em] text-balance [text-box:trim-both_cap_alphabetic]"
          >
            {hero.headline}
          </h1>
        </Chamfer>
      </div>
    </>
  )
}
