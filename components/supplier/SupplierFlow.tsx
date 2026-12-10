import { HydrateWhen } from '@/components/HydrateWhen'
import { Reveal } from '@/components/Reveal'
import { SheetSection } from '@/components/SheetSection'
import type { CSSProperties } from 'react'
import { site } from '@/content/site'
import { FlowList } from './flow/FlowList'
import { FlowPhone } from './flow/FlowPhone'
import { FlowStage } from './flow/FlowStage'
import css from './flow/flow.module.css'
import { STEP_COUNT } from './flow/parts'

/** Where the pinned stage runs (flow.module.css .stage): from 768px wide and 34rem tall, without reduced motion */
const FLOW_PINNED_QUERY = '(min-width: 48rem) and (min-height: 34rem) and (prefers-reduced-motion: no-preference)'
/** Where the phone stage runs (flow.module.css .phone): below 768px wide and at least 36rem tall, without reduced motion */
const FLOW_PHONE_QUERY = '(width < 48rem) and (min-height: 36rem) and (prefers-reduced-motion: no-preference)'
/**
 * Everywhere else, the stacked list: reduced motion, short screens (a phone
 * held landscape) and no JavaScript. Written out, as a media query list cannot
 * negate a list.
 */
const FLOW_STACKED_QUERY =
  '(prefers-reduced-motion: reduce), (min-width: 48rem) and (height < 34rem), (width < 48rem) and (height < 36rem)'

/**
 * 04 / From enquiry to payment (Supplier view, founder, supplier round): the
 * eleven steps of a supplier's order, each with its document, how it is done
 * today and how it is done with Utopian AI (or Utopian Edge). From 768px a
 * pinned stage: the spine of all the steps sticks inside the frame while the
 * active step's card changes beside it, on the founder's blue ground. On
 * phones in portrait the same stage turned (FlowPhone): a rail of the eleven
 * steps over the card, pinned under the nav. On short screens (a phone held
 * landscape), with reduced motion and without JavaScript, a stacked list with
 * every step readable. All three are server-rendered; only the one shown is
 * hydrated.
 *
 * Founder, after review (density): the closing line is short, on a hairline
 * close under the stage or the list, and the section's foot is shorter than
 * --section-pad, so no empty band follows step 11. The top keeps the shared
 * label-to-heading distance (--section-pad-top).
 */
export function SupplierFlow() {
  const s = site.supplier.flow
  const headingId = `${s.id}-heading`
  return (
    <SheetSection id={s.id} labelledBy={headingId} label={s.label} padded={false}>
      <div className="pb-14 pt-(--section-pad-top) md:pb-16 lg:pb-20">
        {/* Above the pinned stage, which starts higher, under the heading (flow.module.css) */}
        <div className="sheet-grid relative z-10">
          <Reveal className="col-span-full bg-white lg:col-span-8">
            <h2 id={headingId} className="t-heading text-balance">
              {s.heading}
            </h2>
          </Reveal>
        </div>

        <div className={css.flow} style={{ '--rows': STEP_COUNT } as CSSProperties}>
          <HydrateWhen query={FLOW_PINNED_QUERY} className="contents">
            <FlowStage />
          </HydrateWhen>

          <HydrateWhen query={FLOW_PHONE_QUERY} className="contents">
            <FlowPhone />
          </HydrateWhen>

          <HydrateWhen query={FLOW_STACKED_QUERY} className={`mt-8 md:mt-10 lg:mt-12 ${css.list}`}>
            <FlowList />
          </HydrateWhen>

          <div className={`sheet-grid relative z-10 ${css.closing}`}>
            <Reveal className="col-span-full border-t border-line-strong bg-white pt-4 md:pt-5">
              <p className="t-title text-balance">{s.closing}</p>
            </Reveal>
          </div>
        </div>
      </div>
    </SheetSection>
  )
}
