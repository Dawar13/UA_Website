import { Button } from '@/components/Button'
import { Reveal, RevealGroup, RevealItem, RevealRule } from '@/components/Reveal'
import { site, type IntegrationsBlock } from '@/content/site'
import { SectionIndex } from './SectionIndex'
import { SheetLines } from './SheetLines'
import { GainsTable, SystemsTable } from './Tables'

const page = site.integrationsPage
type DocSection = (typeof page.sections)[number]

/**
 * A section's opening hairline. Below 1024px it spans the text, which is the
 * full content width. From 1024px it runs from the 25% construction line to
 * the content edge: a partition of the sheet that meets the line beside the
 * index, so the sticky index never has a line through it.
 *
 * The text cell is n columns and n - 1 gutters wide (8 from 1024px, 7 from
 * 1280px), so one column and gutter is (100% + gutter) / n. The 25% line lies
 * a quarter gutter left of column 4's start, one column and gutter before the
 * cell; from 1280px the content edge is one column and gutter past the cell.
 */
const PARTITION_X = [
  'lg:left-[calc((100%+var(--gutter))/-8-var(--gutter)/4)]',
  'xl:left-[calc((100%+var(--gutter))/-7-var(--gutter)/4)] xl:right-[calc((100%+var(--gutter))/-7)]',
].join(' ')

/** Hairlines draw in quickly (CLAUDE.md 5.5: scaling from 0 to 1 along their length) */
const RULE_S = 0.6

/**
 * The page's body: one white sheet, a document in two columns. From 1024px
 * the index of sections sticks in columns 1 to 3 and the text runs in columns
 * 5 to 11 (to 12 below 1280px, where 7 columns leave the tables too narrow),
 * with only the 25% construction line drawn between them: the 50% and 75%
 * lines would cut through every paragraph. Paragraphs keep the 60-character
 * measure; the tables take the cell's width. Below 1024px the index is a
 * short list at the top and the text takes the full width.
 *
 * The sheet's own rule opens section 01 from 1024px, beside the top of the
 * index; every other section opens on its own hairline with its numeral.
 */
export function PageBody() {
  return (
    <div className="relative bg-white text-ink">
      <SheetLines lines={[0.25]} from="lg" />

      <div className="relative sheet-x" style={{ paddingBottom: 'var(--section-pad)' }}>
        <div className="lg:sheet-grid">
          <div className="pt-6 lg:col-span-3">
            <SectionIndex
              items={page.sections.map(({ id, number, title }) => ({ id, number, title }))}
              label={page.indexLabel}
            />
          </div>

          <div className="mt-16 md:mt-20 lg:col-span-8 lg:col-start-5 lg:mt-0 xl:col-span-7 xl:col-start-5">
            {page.sections.map((s, i) => (
              <DocSectionView key={s.id} section={s} first={i === 0} />
            ))}

            {/* The trademark note at the foot of the page, under a short note rule */}
            <Reveal className="pt-2">
              <div aria-hidden className="h-px w-10 bg-line-strong" />
              <p className="t-small measure mt-4 text-ink-muted">{page.trademark}</p>
            </Reveal>
          </div>
        </div>
      </div>
    </div>
  )
}

function DocSectionView({ section: s, first }: { section: DocSection; first: boolean }) {
  const titleId = `${s.id}-title`
  return (
    <section id={s.id} aria-labelledby={titleId} className="relative pb-16 pt-6 md:pb-20 lg:pb-24">
      {/* Opening hairline; from 1024px section 01 opens on the sheet's own rule */}
      <RevealRule
        className={`absolute left-0 right-0 top-0 h-px bg-line ${PARTITION_X} ${first ? 'lg:hidden' : ''}`}
        duration={RULE_S}
      />

      <RevealGroup>
        <RevealItem as="p" className="t-numeral text-ink">
          {s.number}
        </RevealItem>
        <RevealItem className="mt-5">
          <h2 id={titleId} className="t-heading measure text-balance">
            {s.title}
          </h2>
        </RevealItem>
      </RevealGroup>

      <div className="mt-8 md:mt-10">
        {s.blocks.map((b, i) => (
          <Reveal key={i} className={i === 0 ? '' : gap(b, s.blocks[i - 1])}>
            <Block block={b} />
          </Reveal>
        ))}
      </div>
    </section>
  )
}

/** Space above a block, by what it is and what it follows */
function gap(b: IntegrationsBlock, prev: IntegrationsBlock): string {
  if (b.kind === 'closing') return 'mt-4'
  if (b.kind === 'cta') return 'mt-8 md:mt-10'
  if (b.kind === 'gains' || b.kind === 'systems') return 'mt-10 md:mt-12'
  // Paragraphs follow each other closely; a list, or a paragraph after a list, stands apart
  return b.kind === 'p' && prev.kind === 'p' ? 'mt-5' : 'mt-8'
}

/** A lead sentence in weight 500, then the text */
function Lead({ lead, text }: { lead: string; text?: string }) {
  return (
    <>
      <span className="font-medium text-ink">{lead}</span>
      {text ? ` ${text}` : null}
    </>
  )
}

function Block({ block: b }: { block: IntegrationsBlock }) {
  switch (b.kind) {
    case 'p':
      return <p className="t-body measure text-ink-muted">{b.text}</p>

    case 'points':
      // A 5px square marks each point, as the schematic's terminals do
      return (
        <ul role="list" className="measure space-y-4">
          {b.items.map((it) => (
            <li key={it.lead} className="t-body relative pl-6 text-ink-muted">
              <span aria-hidden className="absolute left-0 top-[calc(0.87em-2.5px)] size-[5px] bg-ink" />
              <Lead lead={it.lead} text={it.text} />
            </li>
          ))}
        </ul>
      )

    case 'steps':
      return (
        <ol role="list" className="measure border-t border-line">
          {b.items.map((it, i) => (
            <li key={it.lead} className="grid grid-cols-[2.5rem_minmax(0,1fr)] items-baseline border-b border-line py-3.5">
              <span className="t-numeral text-ink">{String(i + 1).padStart(2, '0')}</span>
              <p className="t-body text-ink-muted">
                <Lead lead={it.lead} text={it.text} />
              </p>
            </li>
          ))}
        </ol>
      )

    case 'gains':
      return <GainsTable />

    case 'systems':
      return <SystemsTable />

    case 'closing':
      return <p className="t-small measure text-ink-muted">{site.integrations.closing}</p>

    case 'cta':
      return <Button href={page.cta.href} label={page.cta.label} />
  }
}
