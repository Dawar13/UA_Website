'use client'

import { m } from 'motion/react'
import { EASE_OUT, T_BASE } from '@/components/Reveal'
import { site, type EnginePanel } from '@/content/site'

// Right pane of the engine. Every panel's text is rendered, stacked in one
// grid cell, so the column never changes height and assistive technology can
// read all eight in order. Only the active one is visible: the outgoing text
// fades and moves 12px away, the incoming one fades and rises 12px into place.
// Direction follows the scroll, so scrolling back reverses the motion.

const panels = site.engine.panels
const TRAVEL = 12
/** The incoming text waits a beat so two texts are never legible at once */
const ENTER_DELAY = 0.12

/** Tag (with the panel number in the stacked list) and title */
export function PanelHead({ panel, showNumber = false }: { panel: EnginePanel; showNumber?: boolean }) {
  return (
    <>
      {/* Who the panel speaks to, when it is not the page's usual reader, follows the tag as a small
          outlined label; it wraps as one piece, onto the content edge, where the line is too short */}
      <p className="t-label flex flex-wrap items-baseline gap-x-3 gap-y-2 text-on-dark-muted">
        <span>
          {showNumber ? (
            <>
              <span className="t-numeral text-on-dark">{panel.number}</span>
              <span className="mx-2">/</span>
            </>
          ) : null}
          {panel.tag}
        </span>
        {panel.audience ? <span className="whitespace-nowrap border border-white/40 px-1.5 py-px text-on-dark">{panel.audience}</span> : null}
      </p>
      <h3 className="t-heading mt-5 text-on-dark">{panel.title}</h3>
    </>
  )
}

export function PanelBody({ panel, className = '' }: { panel: EnginePanel; className?: string }) {
  return <p className={`t-body measure text-on-dark-muted ${className}`}>{panel.body}</p>
}

/** Tag, title and body for one panel */
export function PanelCopy({ panel, showNumber = false }: { panel: EnginePanel; showNumber?: boolean }) {
  return (
    <>
      <PanelHead panel={panel} showNumber={showNumber} />
      <PanelBody panel={panel} className="mt-5" />
    </>
  )
}

export function StageText({ active }: { active: number }) {
  return (
    <div className="grid">
      {panels.map((p, i) => {
        const on = i === active
        return (
          <m.div
            key={p.number}
            className="[grid-area:1/1]"
            style={{ pointerEvents: on ? 'auto' : 'none' }}
            initial={false}
            animate={on ? { opacity: 1, y: 0 } : { opacity: 0, y: i < active ? -TRAVEL : TRAVEL }}
            transition={{ duration: T_BASE, ease: EASE_OUT, delay: on ? ENTER_DELAY : 0 }}
          >
            <PanelCopy panel={p} />
          </m.div>
        )
      })}
    </div>
  )
}
