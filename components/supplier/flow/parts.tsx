import { site } from '@/content/site'
import css from './flow.module.css'

export type FlowStep = (typeof site.supplier.flow.steps)[number]
export type StepState = 'todo' | 'done' | 'active'

export const STEPS = site.supplier.flow.steps
export const STEP_COUNT = STEPS.length
/** The node's side: a 13px square, so its centre sits on the 1px spine at 6.5px */
export const NODE = 13

/**
 * A step's node on the spine: an outlined square that fills ink once passed
 * and blue while active, with a check drawn in by its stroke. The state comes
 * from the nearest data-state above it (flow.module.css).
 */
export function StepNode({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden width={NODE} height={NODE} viewBox={`0 0 ${NODE} ${NODE}`} className={`block shrink-0 ${className}`}>
      <rect x={0.5} y={0.5} width={NODE - 1} height={NODE - 1} className={css.box} />
      <rect width={NODE} height={NODE} className={css.done} />
      <rect width={NODE} height={NODE} className={css.on} />
      <path d="M3.5 6.5L5.5 8.5L9.5 4.5" pathLength={1} className={css.check} />
    </svg>
  )
}

/**
 * The three rows of a step, in the dense specification style: mono heads on
 * hairline rows. `Today` is muted; `With Utopian` is the emphasised row, in
 * ink at weight 500 behind a small blue marker. From 1024px the heads sit in a
 * column beside the values; below, each head sits above its value. The card
 * (pinned stage) is set in Body, the list in Small and a little denser.
 */
export function StepRows({ step, layout }: { step: FlowStep; layout: 'card' | 'list' }) {
  const rows = site.supplier.flow.rows
  const size = layout === 'card' ? 't-body' : 't-small'
  const row =
    layout === 'card'
      ? 'grid grid-cols-1 gap-y-1 border-b border-line py-3.5 lg:grid-cols-[8rem_minmax(0,1fr)] lg:items-baseline lg:gap-x-6 lg:py-4'
      : 'grid grid-cols-1 gap-y-0.5 border-b border-line py-2.5 md:py-3 lg:grid-cols-[8rem_minmax(0,1fr)] lg:items-baseline lg:gap-x-6'
  return (
    <dl className="border-t border-line-strong">
      <div className={row}>
        <dt className="t-label text-ink-muted">{rows.document}</dt>
        <dd className={`${size} text-ink`}>{step.document}</dd>
      </div>
      <div className={row}>
        <dt className="t-label text-ink-muted">{rows.today}</dt>
        <dd className={`${size} text-ink-muted`}>{step.today}</dd>
      </div>
      <div className={row}>
        <dt className="t-label text-ink">
          <span aria-hidden className="mr-2 inline-block size-[5px] -translate-y-px bg-blue-signal align-middle" />
          {rows.utopian}
        </dt>
        <dd className={`${size} font-medium text-ink`}>{step.utopian}</dd>
      </div>
    </dl>
  )
}

/** A step's number and name, coloured by state; the active one fades to blue through a copy laid over it */
export function StepLabel({ step, nameClass }: { step: FlowStep; nameClass: string }) {
  const text = (
    <>
      <span className="t-numeral w-[2ch] shrink-0">{step.n}</span>
      <span className={nameClass}>{step.step}</span>
    </>
  )
  return (
    <span className="relative flex items-baseline gap-4">
      <span className={`flex items-baseline gap-4 ${css.text}`}>{text}</span>
      <span aria-hidden className={`absolute inset-0 flex items-baseline gap-4 text-blue-signal ${css.blue}`}>
        {text}
      </span>
    </span>
  )
}
