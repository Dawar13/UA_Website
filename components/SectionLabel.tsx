import { SHEET_COUNT, site, type SectionLabelData } from '@/content/site'

type Props = {
  label: SectionLabelData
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
  return (
    <div className="flex items-baseline justify-between gap-6">
      <p id={id} className={`t-label ${strong}`}>
        <span className="t-numeral">{label.index}</span>
        <span className={`mx-2 ${muted}`}>/</span>
        {label.text}
      </p>
      <p className={`t-micro hidden md:block ${muted}`} aria-hidden>
        {site.sheet.word} {label.index} / {String(SHEET_COUNT).padStart(2, '0')}
      </p>
    </div>
  )
}
