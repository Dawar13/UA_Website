import { RevealGroup, RevealItem } from '@/components/Reveal'
import { SheetSection } from '@/components/SheetSection'
import { site } from '@/content/site'
import type { View } from '@/lib/view'
import { CurrencyToggle } from './CurrencyToggle'
import { RoiCalculator } from './RoiCalculator'
import styles from './roi.module.css'

/**
 * The ROI calculator (founder, supplier round): sheet 07 in the OEM view, before
 * Integrations, and 05 in the Supplier view. The same section in both; the
 * agents, inputs, defaults and formulas come from content/roiConfig.ts, the
 * engine from lib/roi.ts, and the section's strings from `site.roi`.
 *
 * Dense (founder, after review: "cover it just in 2 scrolls"): the heading keeps
 * the site's distance below its label (`--section-pad-top`), the gaps under it
 * are tight, and the bottom padding is reduced like Integrations' (96, 72 and
 * 56px), the totals bar closing the section.
 *
 * The currency toggle (INR, USD, JPY; founder: "in blue") takes the empty
 * quarter beside the heading from 1024px, so the section is no taller there.
 */
export function RoiSection({ view }: { view: View }) {
  const s = site.roi
  const supplier = view === 'supplier'
  const id = supplier ? site.supplier.roi.id : s.id
  const label = supplier ? site.supplier.roi.label : s.label
  const headingId = `${id}-heading`
  return (
    <SheetSection id={id} labelledBy={headingId} label={label} padded={false}>
      <div className="pb-14 pt-(--section-pad-top) md:pb-18 lg:pb-24">
        <RevealGroup className="sheet-grid">
          <RevealItem className="col-span-full bg-white md:col-span-6 lg:col-span-8">
            <h2 id={headingId} className="t-heading text-balance">
              {s.heading}
            </h2>
          </RevealItem>
          <RevealItem as="p" className="t-body measure col-span-full mt-2 bg-white text-ink-muted md:col-span-6 md:mt-3 lg:col-span-7 lg:col-start-1 lg:row-start-2">
            {s.sub}
          </RevealItem>
          {/* The currency toggle: under the sub-line below 1024px; from 1024px at the
              top right, centred on the heading's first line, over the quick picks */}
          <RevealItem className={`${styles.currency} col-span-full hidden js:block mt-4 md:mt-5 lg:col-span-4 lg:col-start-9 lg:row-span-2 lg:row-start-1 lg:justify-self-end`}>
            <CurrencyToggle id={`${id}-currency`} />
          </RevealItem>
        </RevealGroup>
        <RoiCalculator view={supplier ? 'supplier' : 'oem'} idBase={id} />
      </div>
    </SheetSection>
  )
}
