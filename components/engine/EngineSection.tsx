import { HydrateWhen, PINNED_QUERY, STACKED_QUERY } from '@/components/HydrateWhen'
import { Reveal } from '@/components/Reveal'
import { SheetSection } from '@/components/SheetSection'
import { site } from '@/content/site'
import { EngineStage } from './EngineStage'
import { PanelCopy } from './EngineText'
import { PanelVisual } from './EngineVisual'

/**
 * 04 / Drawing Intelligence Engine (CLAUDE.md 6.5). Deep blue. A short intro
 * that scrolls normally, then the pinned stage. Both layouts are rendered on
 * the server: the pinned stage (`hidden js:md:block`) when JavaScript runs at
 * 768px and up, the stacked list (`js:md:hidden`) on mobile and whenever
 * JavaScript is off, so nothing shifts when the page hydrates.
 */
export function EngineSection() {
  const s = site.engine
  return (
    <SheetSection id={s.id} labelledBy="engine-heading" label={s.label} tone="deep">
      {/* Heading and body share a top line, at the same distance from the label as every section's heading */}
      <div className="relative z-10 sheet-grid items-start gap-y-6">
        <Reveal className="col-span-4 md:col-span-6 lg:col-span-7">
          <h2 id="engine-heading" className="t-heading">
            {s.heading}
          </h2>
        </Reveal>
        <Reveal className="col-span-4 md:col-span-6 lg:col-span-4 lg:col-start-9" delay={0.06}>
          <p className="t-body measure text-on-dark-muted">{s.body}</p>
        </Reveal>
      </div>

      {/* Both layouts are server-rendered; only the one shown at this width is hydrated */}
      <HydrateWhen query={PINNED_QUERY} className="contents">
        <EngineStage />
      </HydrateWhen>

      <HydrateWhen as="ol" query={STACKED_QUERY} className="mt-10 js:md:hidden md:mt-16">
        {s.panels.map((p, i) => (
          <li key={p.number} className="border-t border-line-on-dark py-10 first:border-t-0 first:pt-0 md:py-16">
            <div className="sheet-grid gap-y-8">
              <div className="col-span-4 md:col-span-5 lg:col-span-7">
                <PanelVisual index={i} />
              </div>
              <div className="col-span-4 md:col-span-3 md:col-start-6 lg:col-span-4 lg:col-start-9">
                <PanelCopy panel={p} showNumber />
              </div>
            </div>
          </li>
        ))}
      </HydrateWhen>
    </SheetSection>
  )
}
