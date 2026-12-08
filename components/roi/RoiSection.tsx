import { RevealGroup, RevealItem } from '@/components/Reveal'
import { SheetSection } from '@/components/SheetSection'
import { site } from '@/content/site'
import type { View } from '@/lib/view'
import { RoiCalculator } from './RoiCalculator'

/**
 * The ROI calculator (founder, supplier round): sheet 07 in the OEM view, before
 * Integrations, and 05 in the Supplier view. The same section in both; the
 * agents, inputs, defaults and formulas come from content/roiConfig.ts, the
 * engine from lib/roi.ts, and the section's strings from `site.roi`.
 */
export function RoiSection({ view }: { view: View }) {
  const s = site.roi
  const supplier = view === 'supplier'
  const id = supplier ? site.supplier.roi.id : s.id
  const label = supplier ? site.supplier.roi.label : s.label
  const headingId = `${id}-heading`
  return (
    <SheetSection id={id} labelledBy={headingId} label={label}>
      <RevealGroup className="sheet-grid">
        <RevealItem className="col-span-full bg-white md:col-span-6 lg:col-span-8">
          <h2 id={headingId} className="t-heading text-balance">
            {s.heading}
          </h2>
        </RevealItem>
        <RevealItem as="p" className="t-body measure col-span-full mt-6 bg-white text-ink-muted md:col-span-6 lg:col-span-7">
          {s.sub}
        </RevealItem>
      </RevealGroup>
      <RoiCalculator view={supplier ? 'supplier' : 'oem'} idBase={id} />
    </SheetSection>
  )
}
