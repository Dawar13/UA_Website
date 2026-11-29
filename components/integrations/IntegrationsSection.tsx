import { Arrow } from '@/components/Button'
import { RevealGroup, RevealItem } from '@/components/Reveal'
import { SheetSection } from '@/components/SheetSection'
import { site } from '@/content/site'
import { IntegrationSchematic } from './IntegrationSchematic'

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
 */
export function IntegrationsSection() {
  const s = site.integrations
  return (
    <SheetSection id={s.id} labelledBy="integrations-heading" label={s.label} padded={false}>
      {/* items-start: the wide text column's white ground ends with its text, not with the schematic */}
      <div className="sheet-grid items-start pb-14 pt-(--section-pad-top) md:pb-18 lg:pb-24">
        <RevealGroup className="col-span-full sheet-grid min-[90rem]:col-span-4 min-[90rem]:block min-[90rem]:bg-white">
          <RevealItem className="col-span-full bg-white md:col-span-4 lg:col-span-6">
            <h2 id="integrations-heading" className="t-heading text-balance">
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
              {s.points.map((p, i) => (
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

            {/* A quiet text link, not a second button: mono label in ink with the standard
                arrow. From 1024 to 1439px it closes the row of points in the last quarter,
                its label centred on the numerals' line (pt 5px + half of 44px = the
                numerals' 20px + half of 14px, under the same 1px rule). */}
            <RevealItem className="mt-4 lg:mt-0 lg:border-t lg:border-line lg:pl-6 lg:pt-[5px] min-[90rem]:mt-4 min-[90rem]:border-t-0 min-[90rem]:pl-0 min-[90rem]:pt-0">
              <a
                href={s.link.href}
                className="group t-label inline-flex min-h-11 items-center gap-3 text-ink transition-colors duration-[var(--t-fast)] hover:text-blue-signal"
              >
                <span>{s.link.label}</span>
                <Arrow className="transition-transform duration-[var(--t-fast)] ease-out group-hover:translate-x-1" />
              </a>
            </RevealItem>
          </div>
        </RevealGroup>

        {/* The schematic lays itself out for its width, vertical below 1024px */}
        <div
          className={`col-span-full mt-8 md:mt-10 lg:mt-12 min-[90rem]:col-span-8 min-[90rem]:col-start-5 min-[90rem]:row-start-1 ${SCHEMATIC_AT_CAP_LINE}`}
        >
          <IntegrationSchematic />
        </div>
      </div>
    </SheetSection>
  )
}
