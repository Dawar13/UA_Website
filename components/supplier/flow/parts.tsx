import { site } from '@/content/site'
import css from './flow.module.css'

export type FlowStep = (typeof site.supplier.flow.steps)[number]
export type StepState = 'todo' | 'done' | 'active'

export const STEPS = site.supplier.flow.steps
export const STEP_COUNT = STEPS.length
/** The node's side: a 13px square, so its centre sits on the 1px spine at 6.5px */
export const NODE = 13

/** Who does the step: Utopian AI, unless the data says the hardware does (`by: 'edge'`) */
export const byOf = (step: FlowStep): 'ai' | 'edge' => ('by' in step ? step.by : 'ai')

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
 * hairline rows. `Today` is muted; the last row, `With Utopian AI` (or `With
 * Utopian Edge`), is the emphasised one, at weight 500 behind a small square.
 *
 * The card (pinned stage) sits on the blue ground: white text, muted white
 * heads and `Today`, --line-on-dark rows under a 30% white rule, set in Body,
 * heads beside the values from 1280px. `phone` is the same card on the phone
 * stage, its rows a little tighter. The list sits on white: ink, Small and a
 * little denser, heads beside the values from 1024px.
 */
export function StepRows({ step, layout }: { step: FlowStep; layout: 'card' | 'phone' | 'list' }) {
  const rows = site.supplier.flow.rows
  const card = layout !== 'list'
  const size = card ? 't-body' : 't-small'
  const head = card ? 'text-on-dark-muted' : 'text-ink-muted'
  const strong = card ? 'text-on-dark' : 'text-ink'
  const muted = card ? 'text-on-dark-muted' : 'text-ink-muted'
  // The head column fits `With Utopian Edge` on one line
  const row =
    layout === 'card'
      ? 'grid grid-cols-1 gap-y-1 border-b border-line-on-dark py-3 xl:grid-cols-[10rem_minmax(0,1fr)] xl:items-baseline xl:gap-x-6 xl:py-3.5'
      : layout === 'phone'
        ? 'grid grid-cols-1 gap-y-1 border-b border-line-on-dark py-2.5'
        : 'grid grid-cols-1 gap-y-0.5 border-b border-line py-2 md:py-2.5 lg:grid-cols-[10rem_minmax(0,1fr)] lg:items-baseline lg:gap-x-6'
  return (
    <dl className={`border-t ${card ? 'border-on-dark/30' : 'border-line-strong'}`}>
      <div className={row}>
        <dt className={`t-label ${head}`}>{rows.document}</dt>
        <dd className={`${size} ${strong}`}>{step.document}</dd>
      </div>
      <div className={row}>
        <dt className={`t-label ${head}`}>{rows.today}</dt>
        <dd className={`${size} ${muted}`}>{step.today}</dd>
      </div>
      <div className={row}>
        <dt className={`t-label ${strong}`}>
          <span aria-hidden className={`mr-2 inline-block size-[5px] -translate-y-px align-middle ${card ? 'bg-on-dark' : 'bg-blue-signal'}`} />
          {rows.by[byOf(step)]}
        </dt>
        <dd className={`${size} font-medium ${strong}`}>{step.utopian}</dd>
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
