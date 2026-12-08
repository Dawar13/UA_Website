import { SheetSection } from '@/components/SheetSection'
import { StatementReveal } from '@/components/StatementReveal'
import { site } from '@/content/site'

/** The statement's style, shared with the Supplier view's What we do (components/supplier/SupplierWhatWeDo.tsx) */
export const STATEMENT_CLASS = 't-statement col-span-full text-pretty lg:col-span-10'

/** 01 / What we do: one statement, columns 1 to 10, revealed line by line. */
export function WhatWeDo() {
  const s = site.whatWeDo
  return (
    <SheetSection id={s.id} labelledBy="what-we-do-heading" label={s.label}>
      <div className="sheet-grid pb-6 md:pb-10 lg:pb-12">
        <StatementReveal
          id="what-we-do-heading"
          text={s.statement}
          className={STATEMENT_CLASS}
        />
      </div>
    </SheetSection>
  )
}
