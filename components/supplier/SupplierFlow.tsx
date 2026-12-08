import { SheetSection } from '@/components/SheetSection'
import { site } from '@/content/site'

/** STUB: replaced by the build. */
export function SupplierFlow() {
  const s = site.supplier.flow
  return (
    <SheetSection id={s.id} labelledBy={`${s.id}-heading`} label={s.label}>
      <h2 id={`${s.id}-heading`} className="t-heading">{s.id}</h2>
    </SheetSection>
  )
}
