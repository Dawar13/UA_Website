import { Button } from '@/components/Button'
import { RevealGroup, RevealItem } from '@/components/Reveal'
import type { View } from '@/lib/view'
import { SheetSection } from '@/components/SheetSection'
import { site } from '@/content/site'
import { IntegrationSchematic } from './IntegrationSchematic'
import { OEM_SCHEMATIC } from './schematic/data'

// Class names are written out in full (Tailwind only finds literal ones). The
// wide layout, from 1440px, is the `min-[90rem]:` variant throughout.

/**
 * Where the sub-line sits beside the heading (from 768px to 1439px), its cap
 * line meets the heading's. The heading's cap line is 0.2375 of its size below
 * its line box (see Deployment); t-body's is 0.4375em below its own (half the
 * 0.6em leading plus Archivo's 0.1375em of ascent above the cap height), so
 * the sub-line's box moves by the difference.
 */
const SUBLINE_BESIDE_HEADING = 'md:mt-[calc(var(--t-heading-size)*0.2375_-_1.0625rem*0.4375)] min-[90rem]:mt-6'

/** From 1440px the schematic's top meets the heading's cap line, as Deployment's tiles do */
const SCHEMATIC_AT_CAP_LINE = 'min-[90rem]:mt-[calc(var(--t-heading-size)*0.2375)]'

/**
 * Each point, by layout. Phones and the wide column: a hairline row, the
 * numeral beside the title, the line of text beneath it. Tablets: the same
 * rows with the text in the right half. 1024 to 1439px: one cell per quarter
 * of the sheet, so the quarter construction lines divide them.
 */
const POINT_CELL =
  'border-t border-line py-4 last:border-b md:grid md:grid-cols-2 md:items-baseline md:gap-x-(--gutter) lg:block lg:pt-5 lg:pb-0 lg:pr-6 lg:last:border-b-0 min-[90rem]:px-0 min-[90rem]:py-4 min-[90rem]:last:border-b'
/** Cells after the first start a gutter clear of their quarter line */
const POINT_CELL_AFTER_FIRST = 'lg:pl-6 min-[90rem]:pl-0'
const POINT_HEAD = 'flex items-baseline lg:block min-[90rem]:flex'
const POINT_NUMERAL = 't-numeral w-10 shrink-0 text-ink lg:w-auto min-[90rem]:w-10'
const POINT_TITLE = 't-body font-medium text-ink lg:mt-3 min-[90rem]:mt-0'
const POINT_TEXT = 't-small measure mt-1 pl-10 text-ink-muted md:mt-0 md:pl-0 lg:mt-2 min-[90rem]:mt-1 min-[90rem]:pl-10'

/** Between the text's reveals (the site default is 60ms) */
const TEXT_STAGGER = 0.03

/**
 * 07 / Integrations (INTEGRATIONS_SECTION.md 3): no migration, no rebuild,
 * useful from the first day. A compact sheet: the text, the connection
 * schematic, and a link to the detail page at /integrations.
 *
 * - From 1440px: the text in columns 1 to 4, the schematic in 5 to 12 with
 *   its top on the heading's cap line.
 * - 1024 to 1439px: the heading and sub-line side by side, then the three
 *   points and the link in the four quarters of the sheet, the schematic at
 *   full width beneath.
 * - 768 to 1023px: heading and sub-line side by side, the points as hairline
 *   rows, then the schematic (vertical below 1024px).
 * - Phones: everything stacked.
 *
 * The heading keeps the shared distance below its label (--section-pad-top);
 * only the bottom padding is reduced (96, 72 and 56px), so the sheet fits one
 * 1440 by 900 screen. Wherever a quarter construction line would cross text,
 * that text sits on a white ground and the line stops at its edge.
 *
 * The Supplier view (founder, supplier round) draws the same section from its
 * own groups (site.supplier.integrations: sheet 06, five groups), with its own
 * third point and no link (the detail page is about the OEM set); from 1024
 * to 1439px the empty last quarter carries the points' rule, closing the row.
 * Its ids are prefixed, so both views can share the page.
 */
export function IntegrationsSection({ view = 'oem' }: { view?: View }) {
  const s = site.integrations
  const supplier = view === 'supplier'
  const v = site.supplier.integrations
  const id = supplier ? v.id : s.id
  const headingId = `${id}-heading`
  const points = supplier ? [s.points[0], s.points[1], { ...s.points[2], ...v.startPoint }] : s.points
  const source = supplier ? { groups: v.groups, logos: v.logos, sheet: v.label.index ?? '', glow: 'fill-hover-orange' as const } : OEM_SCHEMATIC
  return (
    <SheetSection id={id} labelledBy={headingId} label={supplier ? v.label : s.label} padded={false}>
      {/* items-start: the wide text column's white ground ends with its text, not with the schematic */}
      <div className="sheet-grid items-start pb-14 pt-(--section-pad-top) md:pb-18 lg:pb-24">
        {/* Quick, like the schematic beside it: six items 30ms apart, all in place within about 0.55s */}
        <RevealGroup stagger={TEXT_STAGGER} className="col-span-full sheet-grid min-[90rem]:col-span-4 min-[90rem]:block min-[90rem]:bg-white">
          <RevealItem className="col-span-full bg-white md:col-span-4 lg:col-span-6">
            <h2 id={headingId} className="t-heading text-balance">
              {s.heading}
            </h2>
          </RevealItem>
          <RevealItem
            as="p"
            className={`t-body measure col-span-full mt-6 bg-white text-ink-muted md:col-span-4 md:col-start-5 lg:col-span-6 lg:col-start-7 ${SUBLINE_BESIDE_HEADING}`}
          >
            {s.subline}
          </RevealItem>

          <div className="col-span-full mt-8 md:mt-10 lg:grid lg:grid-cols-4 min-[90rem]:mt-8 min-[90rem]:block">
            <ol className="bg-white lg:col-span-3 lg:grid lg:grid-cols-3 lg:bg-transparent min-[90rem]:block">
              {points.map((p, i) => (
                <RevealItem as="li" key={p.number} className={`${POINT_CELL} ${i > 0 ? POINT_CELL_AFTER_FIRST : ''}`}>
                  <div className={POINT_HEAD}>
                    <p aria-hidden className={POINT_NUMERAL}>
                      {p.number}
                    </p>
                    <h3 className={POINT_TITLE}>{p.title}</h3>
                  </div>
                  <p className={POINT_TEXT}>{p.body}</p>
                </RevealItem>
              ))}
            </ol>

            {/* The primary button (founder: a blue button), to the detail page. From 1024 to
                1439px it closes the row of points in the last quarter, its label centred on
                the numerals' line (pt 5px + half of 44px = the numerals' 20px + half of 14px,
                under the same 1px rule). */}
            {supplier ? (
              <div aria-hidden className="hidden border-t border-line lg:block min-[90rem]:hidden" />
            ) : (
              <RevealItem className="mt-6 lg:mt-0 lg:border-t lg:border-line lg:pl-6 lg:pt-[5px] min-[90rem]:mt-6 min-[90rem]:border-t-0 min-[90rem]:pl-0 min-[90rem]:pt-0">
                <Button href={s.link.href} label={s.link.label} variant="primary" className="whitespace-nowrap" />
              </RevealItem>
            )}
          </div>
        </RevealGroup>

        {/* The schematic lays itself out for its width, vertical below 1024px */}
        <div
          className={`col-span-full mt-8 md:mt-10 lg:mt-12 min-[90rem]:col-span-8 min-[90rem]:col-start-5 min-[90rem]:row-start-1 ${SCHEMATIC_AT_CAP_LINE}`}
        >
          <IntegrationSchematic source={source} />
        </div>
      </div>
    </SheetSection>
  )
}
