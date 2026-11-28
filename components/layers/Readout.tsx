'use client'

import { m, type Variants } from 'motion/react'
import { useId } from 'react'
import { site } from '@/content/site'

const X = site.layers.extraction

type Props = {
  /** Values are filled in when the semantic layer has read the sheet */
  shown: boolean
  reduced?: boolean
  /**
   * 'flow': the title takes its own line above the table.
   * 'above': the title is set in the space just above the table (the row gap
   * of the pinned sheet), so the table's height is only its rows.
   */
  title?: 'flow' | 'above'
  /**
   * Condensed (phones): only the rows listed in extraction.compactRows, in one
   * group, with a note of how many of the values are shown.
   */
  condensed?: boolean
  className?: string
}

/**
 * Columns of every group: REF, FEATURE, VALUE. Fixed widths, so the groups
 * align row for row. They fit the longest entries on one line: "SHT" (3),
 * "PERPENDICULARITY" (16 at 0.68em) and "4 × Ø9, POS Ø0.2 M" (18 at 0.62em),
 * so a group needs about 16.5rem.
 */
const COLS = 'grid grid-cols-[2rem_7.5rem_minmax(0,1fr)]'

/**
 * What the semantic layer read from drawing-01, as a dense mono parts list.
 * Its rows flow into as many groups as its width holds, each with the same
 * three columns: one under 34rem, two from 34rem, three from 52.5rem
 * (5, 5 and 4 rows). An ARIA table, so the reading order stays row by row
 * whatever the layout. The ruled rows are always there; the values fill in.
 */
export function Readout({ shown, reduced = false, title = 'flow', condensed = false, className = '' }: Props) {
  const titleId = useId()
  const rows = condensed ? X.rows.filter((r) => (X.compactRows as readonly string[]).includes(r.id)) : X.rows
  // One group when condensed; otherwise as many as the width holds
  const many = !condensed

  const cell: Variants = {
    off: { opacity: 0, transition: { duration: reduced ? 0 : 0.15 } },
    on: (i: number) => ({ opacity: 1, transition: reduced ? { duration: 0 } : { delay: 0.25 + i * 0.035, duration: 0.25 } }),
  }

  const header = (copy: number) => (
    <div
      key={copy}
      role={copy === 0 ? 'row' : undefined}
      aria-hidden={copy === 0 ? undefined : true}
      className={`${COLS} border-b border-line ${
        copy === 0 ? '' : !many ? 'hidden' : copy === 1 ? 'hidden @min-[34rem]:grid' : 'hidden @min-[52.5rem]:grid'
      }`}
    >
      {X.columns.map((c) => (
        <span
          key={c}
          role={copy === 0 ? 'columnheader' : undefined}
          className="t-micro py-1.5 text-left font-normal text-ink-muted"
        >
          {c}
        </span>
      ))}
    </div>
  )

  return (
    <div className={`@container relative ${className}`}>
      <p
        id={titleId}
        className={`t-micro pb-2 text-ink ${title === 'above' ? 'absolute bottom-full left-0 bg-white px-3' : ''}`}
      >
        {X.title}
      </p>

      <div role="table" aria-labelledby={titleId} className="border-t border-line-strong">
        <div
          role="rowgroup"
          className={`grid gap-x-6 ${many ? '@min-[34rem]:grid-cols-2 @min-[52.5rem]:grid-cols-3' : ''}`}
        >
          {[0, 1, 2].map(header)}
        </div>

        <div
          role="rowgroup"
          className={
            many
              ? 'grid grid-flow-col grid-rows-[repeat(14,auto)] gap-x-6 @min-[34rem]:grid-cols-2 @min-[34rem]:grid-rows-[repeat(7,auto)] @min-[52.5rem]:grid-cols-3 @min-[52.5rem]:grid-rows-[repeat(5,auto)]'
              : 'grid'
          }
        >
          {rows.map((r, n) => (
            <div key={r.id} role="row" className={`${COLS} border-b border-line`}>
              <span role="cell" className="t-micro py-[3px] text-ink-muted">
                <m.span data-reveal className="block" initial="off" animate={shown ? 'on' : 'off'} variants={cell} custom={n}>
                  {r.id}
                </m.span>
              </span>
              <span role="cell" className="t-micro min-w-0 py-[3px] text-ink-muted">
                <m.span data-reveal className="block truncate" initial="off" animate={shown ? 'on' : 'off'} variants={cell} custom={n}>
                  {r.k}
                </m.span>
              </span>
              <span role="cell" className="t-micro min-w-0 py-[3px] text-ink normal-case tracking-[0.02em]">
                <m.span data-reveal className="block truncate" initial="off" animate={shown ? 'on' : 'off'} variants={cell} custom={n + 0.6}>
                  {r.v}
                </m.span>
              </span>
            </div>
          ))}
        </div>
      </div>

      {condensed ? (
        <p className="t-micro mt-2 text-ink-muted">
          {X.compactNote.replace('{shown}', String(rows.length)).replace('{total}', String(X.rows.length))}
        </p>
      ) : null}
    </div>
  )
}
