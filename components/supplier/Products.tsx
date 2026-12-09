import type { CSSProperties, ReactNode } from 'react'
import { HydrateWhen } from '@/components/HydrateWhen'
import { Reveal, RevealGroup, RevealItem } from '@/components/Reveal'
import { SheetSection } from '@/components/SheetSection'
import { site } from '@/content/site'
import { ProductFilm } from './film/ProductFilm'
import css from './film/film.module.css'
import { AI_AT, FILM_QUERY, LIST_QUERY } from './film/timeline'

type Item = { readonly name: string; readonly does: string; readonly result: string }

const P = site.supplier.products

/** The title boxes' section hatching: deep blue, close set */
const HATCH = { '--hatch-gap': '6px', '--hatch-ink': 'var(--blue-deep)' } as CSSProperties

/** The list's rows in the shared grid, by its length (static for Tailwind) */
const ROWS: Record<number, string> = { 4: 'lg:row-span-4', 5: 'lg:row-span-5' }

/** Every row of a column: the numeral column (and the hatched box) and the text */
const COLS = 'grid grid-cols-[2.25rem_minmax(0,1fr)]'

/**
 * Supplier 03 / Products. With JavaScript, on screens at least 30rem tall, a
 * scroll film (film/ProductFilm.tsx; founder: "this video scroll part will
 * replace" the columns): the founder's frames play as the page scrolls, one
 * point to a hold, set on the film. Elsewhere (no JavaScript, a phone held
 * landscape) the two columns below stand.
 *
 * The columns: Utopian Edge (hardware) on the left half, Utopian AI
 * (software agents) on the right, from 1024px; stacked below.
 *
 * From 1024px the two columns share one grid of rows (subgrid), so their
 * titles and every card's rule line up across the 50% line. Edge has four
 * cards and AI five: Edge's fifth row holds its footnote (outside the
 * numbered list), so it costs no height.
 *
 * Founder, after review: each title block has a hatched box in the cards'
 * numeral column, hatched one way for Edge and the other for AI, as two
 * adjacent parts are on a section; the kind lines are bold and in ink; the
 * Edge box photograph is gone from this section (it stays in the diagram).
 *
 * Founder, density round ("much denser"): a compact title block (the title in
 * the Heading role at a smaller size, one line where it fits), 16px rows, and
 * from 1280px each card's result in a column beside its description.
 * Below that the result runs in after its label. The section's foot is shorter
 * than --section-pad; its top keeps the shared label rhythm.
 *
 * The nav's Products menu jumps to Utopian AI (#supplier-ai): a marker at the
 * film's first AI point, or the top of the section where the columns stand.
 * html has scroll-padding-top for the nav, so the film lands on that point.
 */
export function Products() {
  const edge = P.edge
  const ai = P.ai
  return (
    <SheetSection id={P.id} labelledBy={`${edge.id}-heading ${ai.id}-heading`} label={P.label} padded={false}>
      <div className={`relative ${css.anchors}`} style={{ '--ai-at': `${AI_AT}vh` } as CSSProperties}>
        <span id={ai.id} aria-hidden className={css.aiAnchor} />
        {/* full bleed: out of the content box to the screen's edges, as the hero */}
        <HydrateWhen query={FILM_QUERY} className={`-mx-(--content-x) ${css.film}`}>
          <ProductFilm />
        </HydrateWhen>
        <HydrateWhen query={LIST_QUERY} className={css.list}>
          {/* rows: title block, five cards (Edge: four and the footnote) */}
          <div className="grid pb-12 pt-(--section-pad-top) lg:grid-cols-2 lg:grid-rows-[auto_repeat(5,auto)]">
            <Column id={edge.id} kind={edge.kind} title={edge.title} items={edge.items} side="left">
              <Reveal className={`${COLS} border-b border-line py-3.5 lg:pr-6`}>
                <p className="t-small measure col-start-2 text-pretty text-ink-muted">{edge.footnote}</p>
              </Reveal>
            </Column>
            <Column id={ai.id} kind={ai.kind} title={ai.title} items={ai.items} side="right" />
          </div>
        </HydrateWhen>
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
      className={`bg-white lg:row-span-6 lg:grid lg:grid-rows-subgrid ${
        right ? 'mt-12 md:mt-16 lg:mt-0 lg:border-l lg:border-line' : ''
      }`}
    >
      {/* Title block: a hatched box in the numeral column, as tall as the kind line and the title */}
      <RevealGroup className={`${COLS} grid-rows-[auto_1fr] pb-5 ${pad}`}>
        <RevealItem className="row-span-2">
          <span aria-hidden className={`hatch block h-full w-6 border border-blue-deep ${right ? 'hatch-reverse' : ''}`} style={HATCH} />
        </RevealItem>
        <RevealItem as="p" className="t-label font-semibold text-ink">
          {kind}
        </RevealItem>
        <RevealItem className="mt-2">
          <h2 id={`${id}-heading`} className="t-heading text-balance [--t-heading-size:clamp(1.375rem,1.8vw,1.75rem)]">
            {title}
          </h2>
        </RevealItem>
      </RevealGroup>

      <RevealGroup as="ol" className={`border-b border-line lg:grid lg:grid-rows-subgrid ${ROWS[items.length]}`}>
        {items.map((item, i) => (
          <RevealItem key={item.name} as="li" className={`${COLS} border-t border-line py-3.5 ${pad}`}>
            <span aria-hidden className="t-numeral pt-[0.35em] text-ink">
              {String(i + 1).padStart(2, '0')}
            </span>
            {/*
              From 1280px: name and description on the left, the result in a column beside them, a third of
              the width and at least 12rem (13.5rem from 1440px, where the last row's result then fits two lines)
            */}
            <div className="xl:grid xl:grid-cols-[minmax(0,1fr)_minmax(12rem,0.5fr)] xl:items-start xl:gap-x-6 min-[90rem]:grid-cols-[minmax(0,1fr)_minmax(13.5rem,0.5fr)]">
              <div>
                <h3 className="t-title">{item.name}</h3>
                <p className="t-small measure mt-1 text-pretty text-ink-muted">{item.does}</p>
              </div>
              <dl className="t-small measure mt-2 xl:mt-0">
                <dt className="t-micro mr-2 inline text-ink xl:mr-0 xl:flex xl:h-[1.5625rem] xl:items-center">
                  <span aria-hidden className="mr-2 inline-block size-[5px] -translate-y-px bg-blue-signal align-middle xl:translate-y-0" />
                  {P.resultLabel}
                </dt>
                <dd className="t-small inline text-pretty text-ink xl:mt-1 xl:block">{item.result}</dd>
              </dl>
            </div>
          </RevealItem>
        ))}
      </RevealGroup>
      {children}
    </div>
  )
}
