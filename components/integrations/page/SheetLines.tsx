import { PlusMark } from '@/components/SheetSection'

const QUARTERS = [0.25, 0.5, 0.75] as const

type Props = {
  /** Which quarter construction lines run down the sheet; plus marks sit on the rule at all three */
  lines?: readonly number[]
  /** Breakpoint from which the lines show: md like every home section, or lg */
  from?: 'md' | 'lg'
  /**
   * The rule and its plus marks. Off for the first sheet, which opens on the
   * nav line: there the nav's hairline and the frame's top line already draw
   * its top edge, and a rule of its own would double them.
   */
  rule?: boolean
}

/**
 * The rule and construction lines of one white sheet of the detail page, drawn
 * as SheetSection draws them: a full-width rule along the top, a plus mark
 * where it meets each quarter line of the content box, and the chosen quarter
 * lines running the full height. The parent is `relative`.
 */
export function SheetLines({ lines = QUARTERS, from = 'md', rule = true }: Props) {
  const show = from === 'lg' ? 'lg:block' : 'md:block'
  return (
    <>
      {rule ? <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px bg-line" /> : null}
      <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 right-0 sheet-x">
        <div className="relative h-full w-full">
          {QUARTERS.map((q) => (
            <div key={q} className="absolute inset-y-0" style={{ left: `${q * 100}%` }}>
              {lines.includes(q) ? (
                <div className={`absolute inset-y-0 hidden w-px -translate-x-1/2 bg-line ${show}`} />
              ) : null}
              {rule ? <PlusMark colour="var(--line-strong)" /> : null}
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
