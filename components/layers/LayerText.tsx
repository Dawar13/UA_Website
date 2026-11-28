import { site } from '@/content/site'

export type LayerData = (typeof site.layers.layers)[number]

/** Specification list: mono keys, values in Small, hairline rows */
export function Specs({
  specs,
  className = '',
  rowClass = 'py-2.5',
}: {
  specs: LayerData['specs']
  className?: string
  rowClass?: string
}) {
  return (
    <dl className={`border-t border-line ${className}`}>
      {specs.map((s) => (
        <div key={s.k} className={`grid grid-cols-[6.25rem_minmax(0,1fr)] gap-x-4 border-b border-line ${rowClass}`}>
          <dt className="t-micro pt-[0.36em] text-ink-muted">{s.k}</dt>
          <dd className="t-small text-ink">{s.v}</dd>
        </div>
      ))}
    </dl>
  )
}

/**
 * The text for one layer: tag, title, body, specification list. The class
 * props let the pinned sheet set a denser rhythm when its text area is short.
 */
export function LayerText({
  layer,
  titleAs: Title = 'h3',
  titleClass = 't-heading mt-4',
  bodyClass = 't-body mt-4',
  specsClass = 'mt-7',
  rowClass,
}: {
  layer: LayerData
  titleAs?: 'h3' | 'p'
  titleClass?: string
  bodyClass?: string
  specsClass?: string
  rowClass?: string
}) {
  return (
    <div>
      <p className="t-label text-ink-muted">{layer.tag}</p>
      <Title className={`${titleClass} text-pretty text-ink`}>{layer.title}</Title>
      <p className={`${bodyClass} measure text-ink-muted`}>{layer.body}</p>
      <Specs specs={layer.specs} className={specsClass} rowClass={rowClass} />
    </div>
  )
}
