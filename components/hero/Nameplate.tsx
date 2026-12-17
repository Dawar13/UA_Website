import { Arrow, Button } from '@/components/Button'
import { Chamfer } from '@/components/Chamfer'
import { Picture } from '@/components/Picture'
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
  .ua-backer { animation: ua-nameplate-in 250ms var(--ease-out) 220ms both; }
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
 *
 * The backer tag (founder, layers round: "put this in corner in small") shares
 * the plate's wrapper, a flex row that wraps in reverse: where both fit, the
 * plate sits bottom-left and the tag bottom-right on the plate's foot line, the
 * hero's free corner; where they do not (phones, where the plate runs frame
 * line to frame line, and the Supplier plate on tablets), the tag wraps onto a
 * line above the plate, still at the right.
 */
type Content = typeof site.hero | typeof site.supplier.hero

/**
 * The Supplier view's plate (founder, supplier round) adds a sub-line and two
 * actions under the headline, and sets the headline's three sentences one to
 * a line ("Quote right." / "Recover every rupee." / "Ship zero rejects.").
 */
export function Nameplate({ className = '', content = site.hero, id = 'hero-name' }: { className?: string; content?: Content; id?: string }) {
  const hero = content
  const more = 'sub' in hero ? hero : null
  return (
    <>
      <style href="ua-nameplate" precedence="default">
        {NAMEPLATE_CSS}
      </style>
      <div className={`flex flex-wrap-reverse items-start gap-x-6 gap-y-3 ${className}`}>
        <Chamfer size="l" className="ua-nameplate basis-full bg-blue-night px-[var(--gutter)] py-7 text-on-dark md:basis-auto md:pl-8 md:pr-10">
          <p className="t-label text-balance text-on-dark-muted [text-box:trim-both_cap_alphabetic]">
            {'tagline' in hero ? hero.tagline : hero.eyebrow}
          </p>
          <span aria-hidden className="my-5 block h-px w-10 bg-white/30" />
          <h1
            id={id}
            className="ua-headline max-w-[10.4em] font-sans font-medium leading-[1.05] tracking-[-0.02em] text-balance [text-box:trim-both_cap_alphabetic]"
          >
            {more
              ? hero.headline.split(/(?<=\.) /).map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))
              : hero.headline}
          </h1>
          {more && (
            <>
              <p className="t-small measure mt-4 text-pretty text-on-dark-muted md:t-body md:mt-6 md:max-w-[34rem]">{more.sub}</p>
              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-1 md:mt-7 md:gap-y-3">
                <Button variant="on-dark" href={more.cta.href} label={more.cta.label} />
                <a
                  href={more.secondary.href}
                  className="group inline-flex min-h-11 items-center gap-3 t-label text-on-dark underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <span>{more.secondary.label}</span>
                  <Arrow className="rotate-90 transition-transform duration-[var(--t-fast)] ease-out group-hover:translate-y-1" />
                </a>
              </div>
            </>
          )}
        </Chamfer>
        <Backer />
      </div>
    </>
  )
}

/**
 * "Backed by" and the Entrepreneurs First wordmark as one small two-tone tag:
 * the label in mono on night blue, then the wordmark in white on a signal-blue
 * band (the logo's own band, recoloured from purple; scripts/build-images.mjs,
 * buildBacker). Flat fills, no chamfer: the chamfer is the nameplate's.
 */
function Backer() {
  const b = site.backer
  return (
    <p className="ua-backer ml-auto flex h-8 items-stretch text-on-dark md:h-9">
      <span className="t-micro flex items-center bg-blue-night px-3 tracking-[0.08em] text-on-dark-muted uppercase">{b.label}</span>
      <span className="flex items-center bg-blue-signal px-3">
        <Picture image={b.image} alt={b.name} sizes="140px" imgClassName="block h-[9px] w-auto md:h-[10px]" />
      </span>
    </p>
  )
}
