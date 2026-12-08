import { Reveal, RevealGroup, RevealItem } from '@/components/Reveal'
import { SheetSection } from '@/components/SheetSection'
import { StatementReveal } from '@/components/StatementReveal'
import { site } from '@/content/site'

// Separators per cell for 1 / 2 / 4 columns (phone / tablet / desktop), as in
// the Machine vision capability cells: a left rule on the quarter (or half)
// line, a top rule where a cell starts a new row. The padding is on the
// cell's two parts, so the rule between them runs from divider to divider.
const LEFT_RULE = ['hidden', 'hidden md:block', 'hidden lg:block', 'hidden md:block']
const TOP_RULE = ['', 'border-t md:border-t-0', 'border-t lg:border-t-0', 'border-t lg:border-t-0']
const PAD = ['md:pr-6', 'md:pl-6 md:pr-6', 'md:pr-6 lg:pl-6', 'md:pl-6 md:pr-6']

/** Founder, after review: smaller than the OEM statement, which is half as long */
const SUPPLIER_STATEMENT_CLASS = 't-heading col-span-full text-pretty lg:col-span-9'

/**
 * Supplier 01 / What we do: the statement, with the OEM view's line-by-line
 * reveal, set in the heading size; then a compact strip of where a supplier
 * loses money today and what changes, on the quarter lines, and the footnote.
 */
export function SupplierWhatWeDo() {
  const s = site.supplier.whatWeDo
  const headingId = `${s.id}-heading`
  return (
    <SheetSection id={s.id} labelledBy={headingId} label={s.label}>
      <div className="sheet-grid">
        <StatementReveal id={headingId} text={s.statement} className={SUPPLIER_STATEMENT_CLASS} />
      </div>

      {/* The strip follows the statement at the site's heading-to-content gap (32/40/48px).
          It sits on a white ground with its own rules, so the quarter
          construction lines become its column dividers and never cross its text */}
      <RevealGroup
        as="ul"
        className="mt-8 grid border-t border-b border-line-strong border-b-line bg-white md:mt-10 md:grid-cols-2 lg:mt-12 lg:grid-cols-4"
      >
        {s.strip.rows.map((row, i) => (
          <RevealItem
            key={row.loss}
            as="li"
            className={`relative row-span-2 grid grid-rows-subgrid border-line-strong md:border-line ${TOP_RULE[i]}`}
          >
            <span aria-hidden className={`absolute inset-y-0 left-0 w-px bg-line ${LEFT_RULE[i]}`} />
            <dl className="row-span-2 grid grid-rows-subgrid">
              <div className={`pt-4 pb-4 md:pt-5 ${PAD[i]}`}>
                <dt className="t-micro text-ink-muted">{s.strip.loss}</dt>
                <dd className="t-small mt-2 text-pretty text-ink-muted">{row.loss}</dd>
              </div>
              <div className={`border-t border-line pt-4 pb-5 md:pb-6 ${PAD[i]}`}>
                <dt className="t-micro flex items-center gap-2 text-ink">
                  <span aria-hidden className="size-[5px] shrink-0 bg-blue-signal" />
                  {s.strip.change}
                </dt>
                <dd className="t-small mt-2 text-pretty text-ink">{row.change}</dd>
              </div>
            </dl>
          </RevealItem>
        ))}
      </RevealGroup>

      <Reveal as="p" className="t-small -mx-3 mt-4 w-fit bg-white px-3 text-ink-muted md:mt-5">
        {s.footnote}
      </Reveal>
    </SheetSection>
  )
}
