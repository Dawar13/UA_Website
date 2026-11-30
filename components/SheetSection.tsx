import type { CSSProperties, ReactNode } from 'react'
import type { SectionLabelData } from '@/content/site'
import { GlowLayer } from './glow/GlowCells'
import { SectionLabel } from './SectionLabel'

type Tone = 'white' | 'deep' | 'night'

const TONE: Record<Tone, string> = {
  white: 'bg-white text-ink',
  deep: 'bg-blue-deep text-on-dark',
  night: 'bg-blue-night text-on-dark',
}

type Props = {
  id: string
  /** id of the h2 that names the section */
  labelledBy: string
  label: SectionLabelData
  tone?: Tone
  /** Quarter construction lines; on by default for white sections only */
  construction?: boolean
  /** Section padding top and bottom from --section-pad; set false to manage it yourself */
  padded?: boolean
  /** The section places its own SectionLabel (a pinned sheet that carries the label with it) */
  ownLabel?: boolean
  className?: string
  style?: CSSProperties
  children: ReactNode
}

/**
 * A sheet of the drawing: full-width top rule, plus marks where the rule meets
 * the quarter construction lines, the mono section label, then content.
 * Content sits in the `sheet-x` box; use `sheet-grid` inside for columns.
 */
export function SheetSection({
  id,
  labelledBy,
  label,
  tone = 'white',
  construction,
  padded = true,
  ownLabel = false,
  className = '',
  style,
  children,
}: Props) {
  const dark = tone !== 'white'
  const showConstruction = construction ?? !dark
  const lineColour = dark ? 'var(--line-on-dark)' : 'var(--line)'
  const markColour = dark ? 'var(--line-on-dark)' : 'var(--line-strong)'

  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      data-tone={dark ? 'dark' : 'light'}
      className={`relative ${TONE[tone]} ${className}`}
      style={style}
    >
      {/* full-width section rule */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px" style={{ background: lineColour }} />

      {/* quarter construction lines and plus marks */}
      <div aria-hidden className="pointer-events-none absolute inset-y-0 sheet-x left-0 right-0">
        <div className="relative h-full w-full">
          {[0.25, 0.5, 0.75].map((q) => (
            <div key={q} className="absolute inset-y-0" style={{ left: `${q * 100}%` }}>
              {/* From 768px up; on phones three lines across one text column would cut every paragraph */}
              {showConstruction ? (
                <div className="absolute inset-y-0 hidden w-px -translate-x-1/2 md:block" style={{ background: lineColour }} />
              ) : null}
              <PlusMark colour={markColour} />
            </div>
          ))}
        </div>
      </div>

      {/* Blue sheets glow under a fine pointer, beneath everything on them (founder) */}
      {dark ? <GlowLayer /> : null}

      <div className={`relative sheet-x ${padded ? 'section-y' : ''}`}>
        {ownLabel ? null : (
          <div className="absolute inset-x-0 top-0 sheet-x pt-6">
            <SectionLabel label={label} tone={dark ? 'dark' : 'light'} />
          </div>
        )}
        {children}
      </div>
    </section>
  )
}

/** 9px plus mark, 1px strokes, centred on its anchor point */
export function PlusMark({ colour, className = '' }: { colour: string; className?: string }) {
  return (
    <svg
      aria-hidden
      width="9"
      height="9"
      viewBox="0 0 9 9"
      className={`absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 ${className}`}
      style={{ color: colour }}
    >
      <path d="M4.5 0v9M0 4.5h9" stroke="currentColor" strokeWidth="1" shapeRendering="crispEdges" />
    </svg>
  )
}
