import { SheetSection } from '@/components/SheetSection'
import { site } from '@/content/site'
import type { View } from '@/lib/view'

/** STUB: replaced by the build. */
export function RoiSection({ view }: { view: View }) {
  const s = site.roi
  const id = view === 'supplier' ? site.supplier.roi.id : s.id
  const label = view === 'supplier' ? site.supplier.roi.label : s.label
  return (
    <SheetSection id={id} labelledBy={`${id}-heading`} label={label}>
      <h2 id={`${id}-heading`} className="t-heading">{s.heading}</h2>
    </SheetSection>
  )
}
