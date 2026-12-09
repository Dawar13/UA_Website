import type { CSSProperties } from 'react'
import { HydrateWhen } from '@/components/HydrateWhen'
import { SectionLabel } from '@/components/SectionLabel'
import { SheetSection } from '@/components/SheetSection'
import { site } from '@/content/site'
import { FlowStage } from './FlowStage'
import { HatchedHeadline } from './HatchedHeadline'
import { LayersStage } from './LayersStage'
import css from './LayersSheet.module.css'
import { LayerText } from './LayerText'
import { StackedDrawing } from './StackedDrawing'
import { LAYERS_PINNED_QUERY, LAYERS_STACKED_QUERY, LAYERS_STAGE_VH } from './stage'

// Without JavaScript, lines that would draw in are simply shown.
const NO_JS = '#architecture [data-draw]{stroke-dasharray:none!important;stroke-dashoffset:0!important;opacity:1!important}'

/**
 * 02 / Architecture (CLAUDE.md 6.3): an exploded axonometric drawing of the
 * four layers of the system.
 *
 * One sheet carries the label, the headline (across the sheet, its last line
 * finished by a band of blue section hatching) and the intro. With
 * JavaScript, where it pins (LAYERS_PINNED_QUERY) the stage fills its other
 * areas (drawing, layer text, readout, rail) for the length of the track and
 * the intro joins the text column; see LayersSheet.module.css for the
 * arrangements. Elsewhere with JavaScript the sheet flows as a normal section
 * and the flow stage follows it (a sticky drawing pane over the layer texts).
 * Without JavaScript the static stacked layout follows it. The heading exists
 * once, in every layout.
 */
export function LayersSection() {
  const s = site.layers
  const track = { '--track-h': `${s.layers.length * LAYERS_STAGE_VH}vh` } as CSSProperties
  return (
    <SheetSection id={s.id} labelledBy="layers-heading" label={s.label} padded={false} ownLabel className={css.section}>
      <noscript>
        <style>{NO_JS}</style>
      </noscript>

      <div data-layers-track className={css.track} style={track}>
        <div className={css.sheet}>
          <div className={css.label}>
            <SectionLabel label={s.label} />
          </div>

          <div data-layers-grid className={css.grid}>
            <div data-layers-head className={css.head}>
              {/* white grounds stop the quarter construction lines at the text */}
              <div className={css.headline}>
                <HatchedHeadline id="layers-heading" text={s.heading} className="t-heading text-pretty" />
              </div>
              <p data-layers-intro className={`t-body text-pretty text-ink-muted ${css.intro}`}>
                {s.intro}
              </p>
            </div>

            {/* Both layouts are server-rendered; only the one shown here is hydrated */}
            <HydrateWhen query={LAYERS_PINNED_QUERY} className={css.pinned}>
              <LayersStage />
            </HydrateWhen>
          </div>
        </div>
      </div>

      {/* Flow stage, with JavaScript wherever the sheet does not pin: phones, landscape
          tablets under 1024px and screens under 35rem tall */}
      <HydrateWhen query={LAYERS_STACKED_QUERY} className={`${css.stacked} hidden js:block`}>
        <FlowStage />
      </HydrateWhen>

      {/* Without JavaScript, at every width: the static stacked layout. Never hydrated
          (the query never matches), so with JavaScript it costs nothing. White grounds
          stop the construction lines at the text. */}
      <HydrateWhen query="not all" className={`${css.stacked} js:hidden`}>
        <StackedDrawing />
        <ol className="mt-14 grid gap-x-6 md:grid-cols-2">
          {s.layers.map((l) => (
            <li key={l.key} className="border-t border-line bg-white pt-6 pb-12">
              <LayerText layer={l} titleClass="t-title mt-4" />
            </li>
          ))}
        </ol>
      </HydrateWhen>
    </SheetSection>
  )
}
