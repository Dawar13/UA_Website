import { SheetSection } from '@/components/SheetSection'
import { StatementReveal } from '@/components/StatementReveal'
import { site } from '@/content/site'

/** Founder, after review: smaller than the OEM statement, which is half as long */
const SUPPLIER_STATEMENT_CLASS = 't-heading col-span-full text-pretty lg:col-span-9'

/**
 * Supplier 01 / What we do: the statement alone, with the OEM view's
 * line-by-line reveal, set in the heading size (founder, after review: the
 * strip of where a supplier loses money, and its footnote, removed).
 */
export function SupplierWhatWeDo() {
  const s = site.supplier.whatWeDo
  const headingId = `${s.id}-heading`
  return (
    <SheetSection id={s.id} labelledBy={headingId} label={s.label}>
      <div className="sheet-grid">
        <StatementReveal id={headingId} text={s.statement} className={SUPPLIER_STATEMENT_CLASS} />
      </div>
    </SheetSection>
  )
}
