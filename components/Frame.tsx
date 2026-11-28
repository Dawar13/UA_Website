import { site } from '@/content/site'

const QUARTERS = [0.25, 0.5, 0.75]
const ZONE_CENTRES = [0.125, 0.375, 0.625, 0.875]

/**
 * The sheet border: a fixed 1px frame inset by --margin (and by the nav height
 * at the top, so the nav sits on its top line). White lines blended with
 * `difference` read on white, on both blues and on photographs.
 * Mobile: left and right lines only. Zone ticks and labels: desktop only.
 */
export function Frame() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-40"
      style={{ mixBlendMode: 'difference' }}
    >
      <div
        className="absolute text-white/30"
        style={{ top: 'var(--nav-h)', left: 'var(--margin)', right: 'var(--margin)', bottom: 'var(--margin)' }}
      >
        {/* border */}
        <div className="absolute inset-y-0 left-0 w-px bg-current" />
        <div className="absolute inset-y-0 right-0 w-px bg-current" />
        <div className="absolute inset-x-0 top-0 hidden h-px bg-current md:block" />
        <div className="absolute inset-x-0 bottom-0 hidden h-px bg-current md:block" />

        {/* zone ticks at each quarter, pointing inward */}
        <div className="hidden lg:block">
          {QUARTERS.map((q) => (
            <div key={`t${q}`}>
              <div className="absolute top-0 h-1.5 w-px bg-current" style={{ left: `${q * 100}%` }} />
              <div className="absolute bottom-0 h-1.5 w-px bg-current" style={{ left: `${q * 100}%` }} />
              <div className="absolute left-0 h-px w-1.5 bg-current" style={{ top: `${q * 100}%` }} />
              <div className="absolute right-0 h-px w-1.5 bg-current" style={{ top: `${q * 100}%` }} />
            </div>
          ))}

          {/* Zone marks sit in the margin outside the border, as on a drawing sheet:
              1 to 4 below the bottom line (the nav occupies the band above the top line),
              A to D beside the left line. Centred in each zone, never over content. */}
          {site.frame.columns.map((c, i) => (
            <span
              key={c}
              className="t-micro absolute -translate-x-1/2 -translate-y-1/2 text-white/60"
              style={{ left: `${ZONE_CENTRES[i] * 100}%`, top: 'calc(100% + var(--margin) * 0.5)' }}
            >
              {c}
            </span>
          ))}
          {site.frame.rows.map((r, i) => (
            <span
              key={r}
              className="t-micro absolute -translate-y-1/2 text-white/60"
              style={{ top: `${ZONE_CENTRES[i] * 100}%`, left: 'calc(var(--margin) * -0.5 - 3px)' }}
            >
              {r}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
