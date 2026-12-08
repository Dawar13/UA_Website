import type { ReactNode } from 'react'
import { ChamferStroke } from '@/components/Chamfer'
import { Picture } from '@/components/Picture'
import { Reveal, RevealGroup, RevealItem } from '@/components/Reveal'
import { SheetSection } from '@/components/SheetSection'
import { site } from '@/content/site'

type Item = { readonly name: string; readonly does: string; readonly result: string }

const P = site.supplier.products

/** The list's rows in the shared grid, by its length (static for Tailwind) */
const ROWS: Record<number, string> = { 4: 'lg:row-span-4', 5: 'lg:row-span-5' }

/**
 * Supplier 03 / Products: Utopian Edge (hardware) on the left half, Utopian AI
 * (software agents) on the right, from 1024px; stacked below.
 *
 * From 1024px the two columns share one grid of rows (subgrid), so their
 * titles and every card's rule line up across the 50% line. Edge has four
 * cards and AI five: Edge's fifth row is its figure, the box itself in a
 * chamfered frame, with the footnote beside it (outside the numbered list).
 *
 * The columns carry the ids the nav's Products menu jumps to. html has
 * scroll-padding-top for the nav, so scroll-mt only adds breathing room.
 */
export function Products() {
  const edge = P.edge
  const ai = P.ai
  return (
    <SheetSection id={P.id} labelledBy={`${edge.id}-heading ${ai.id}-heading`} label={P.label}>
      {/* rows: title block, five cards (Edge: four and the figure) */}
      <div className="grid lg:grid-cols-2 lg:grid-rows-[auto_repeat(5,auto)]">
        <Column id={edge.id} kind={edge.kind} title={edge.title} items={edge.items} side="left">
          <Reveal className="grid grid-cols-[2.5rem_minmax(0,1fr)] border-b border-line py-6 md:grid-cols-[3rem_minmax(0,1fr)] lg:pr-6">
            <div className="col-start-2 flex flex-col items-start gap-4 md:flex-row md:items-end md:gap-6">
              <div className="chamfer chamfer-m relative w-32 shrink-0 bg-white md:w-36">
                <ChamferStroke colour="var(--line-strong)" />
                <Picture
                  image={edge.image}
                  alt={edge.imageAlt}
                  sizes="144px"
                  className="block px-4 pt-5 pb-4"
                  imgClassName="mx-auto block h-auto w-full"
                />
              </div>
              <p className="t-small measure pb-1 text-pretty text-ink-muted">{edge.footnote}</p>
            </div>
          </Reveal>
        </Column>
        <Column id={ai.id} kind={ai.kind} title={ai.title} items={ai.items} side="right" />
      </div>
    </SheetSection>
  )
}

function Column({
  id,
  kind,
  title,
  items,
  side,
  children,
}: {
  id: string
  kind: string
  title: string
  items: readonly Item[]
  side: 'left' | 'right'
  children?: ReactNode
}) {
  const right = side === 'right'
  // Content keeps one gutter from the 50% line; the rules run up to it
  const pad = right ? 'lg:pl-6' : 'lg:pr-6'
  return (
    <div
      id={id}
      className={`scroll-mt-10 bg-white lg:row-span-6 lg:grid lg:grid-rows-subgrid ${
        right ? 'mt-20 md:mt-24 lg:mt-0 lg:border-l lg:border-line' : ''
      }`}
    >
      <RevealGroup className={`pb-8 md:pb-10 lg:pb-12 ${pad}`}>
        <RevealItem as="p" className="t-label text-ink-muted">
          {kind}
        </RevealItem>
        <RevealItem className="mt-5">
          <h2 id={`${id}-heading`} className="t-heading text-balance">
            {title}
          </h2>
        </RevealItem>
      </RevealGroup>

      <RevealGroup as="ol" className={`border-b border-line lg:grid lg:grid-rows-subgrid ${ROWS[items.length]}`}>
        {items.map((item, i) => (
          <RevealItem
            key={item.name}
            as="li"
            className={`grid grid-cols-[2.5rem_minmax(0,1fr)] border-t border-line py-6 md:grid-cols-[3rem_minmax(0,1fr)] ${pad}`}
          >
            <span aria-hidden className="t-numeral pt-[0.35em] text-ink">
              {String(i + 1).padStart(2, '0')}
            </span>
            <div>
              <h3 className="t-title">{item.name}</h3>
              <p className="t-small measure mt-2 text-pretty text-ink-muted">{item.does}</p>
              <dl className="measure mt-3 flex flex-col gap-1.5 md:flex-row md:items-baseline md:gap-3">
                <dt className="t-micro flex shrink-0 items-center gap-2 text-ink">
                  <span aria-hidden className="size-[5px] shrink-0 bg-blue-signal" />
                  {P.resultLabel}
                </dt>
                <dd className="t-small text-pretty text-ink">{item.result}</dd>
              </dl>
            </div>
          </RevealItem>
        ))}
      </RevealGroup>
      {children}
    </div>
  )
}
