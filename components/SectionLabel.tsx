import { SHEET_COUNT, site } from '@/content/site'

type Props = {
  /**
   * `index` is the sheet number. Without it the label is the text alone, with
   * no numeral and no sheet number on the right: a page's own label, such as
   * INTEGRATIONS on the detail page, which is not a numbered sheet.
   */
  /** `of`: the view's sheet count, when it is not the OEM view's SHEET_COUNT */
  label: { index?: string; text: string; of?: number }
  tone?: 'light' | 'dark'
  /** id for aria-labelledby when the label is the section's accessible name */
  id?: string
}

/**
 * Mono label that opens every section after the hero, for example
 * "01 / WHAT WE DO", with the sheet number set to the right like a drawing
 * title block.
 */
export function SectionLabel({ label, tone = 'light', id }: Props) {
  const muted = tone === 'dark' ? 'text-on-dark-muted' : 'text-ink-muted'
  const strong = tone === 'dark' ? 'text-on-dark' : 'text-ink'
  const { index } = label
  return (
    <div className="flex items-baseline justify-between gap-6">
      <p id={id} className={`t-label ${strong}`}>
        {index ? (
          <>
            <span className="t-numeral">{index}</span>
            <span className={`mx-2 ${muted}`}>/</span>
          </>
        ) : null}
        {label.text}
      </p>
      {index ? (
        <p className={`t-micro hidden md:block ${muted}`} aria-hidden>
          {site.sheet.word} {index} / {String(label.of ?? SHEET_COUNT).padStart(2, '0')}
        </p>
      ) : null}
    </div>
  )
}
