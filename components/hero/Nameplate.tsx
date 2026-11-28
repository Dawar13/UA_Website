import { Chamfer } from '@/components/Chamfer'
import { site } from '@/content/site'

// Entrance (CLAUDE.md 6.1): 250ms fade with 8px rise, 120ms after first paint.
// A CSS animation, so it runs from the server HTML without waiting for hydration.
// Reduced motion: no animation, the plate is simply there.
const ENTRANCE_CSS = `
@keyframes ua-nameplate-in {
  from { opacity: 0; transform: translate3d(0, 8px, 0); }
  to { opacity: 1; transform: translate3d(0, 0, 0); }
}
@media (prefers-reduced-motion: no-preference) {
  .ua-nameplate { animation: ua-nameplate-in 250ms var(--ease-out) 120ms both; }
}
`

/**
 * The hero title block: a night-blue plate, chamfered top-right (large), with
 * the name (the page's only h1), a 40px rule and the tagline. Text boxes are
 * trimmed to cap height and baseline so the 28px padding is the optical margin.
 */
export function Nameplate({ className = '' }: { className?: string }) {
  const { hero } = site
  return (
    <>
      <style href="ua-nameplate" precedence="default">
        {ENTRANCE_CSS}
      </style>
      <div className={className}>
        <Chamfer size="l" className="ua-nameplate bg-blue-night text-on-dark" style={{ padding: '28px 40px 28px 32px' }}>
          <h1 id="hero-name" className="t-hero [text-box:trim-both_cap_alphabetic]">
            {hero.name}
          </h1>
          <span aria-hidden className="my-5 block h-px w-10 bg-white/30" />
          <p className="t-body text-on-dark-muted [text-box:trim-both_cap_alphabetic]">{hero.tagline}</p>
        </Chamfer>
      </div>
    </>
  )
}
