import { HydrateWhen, PINNED_QUERY, STACKED_QUERY } from '@/components/HydrateWhen'
import { Reveal } from '@/components/Reveal'
import { SheetSection } from '@/components/SheetSection'
import { site } from '@/content/site'
import { EngineStage } from './EngineStage'
import { PanelBody, PanelHead } from './EngineText'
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
      {/* Heading and body share a top line, at the same distance from the label as every section's heading;
          where they stack, the body follows at the heading-to-content gap (32 / 40px) */}
      <div className="relative z-10 sheet-grid items-start gap-y-8 md:gap-y-10">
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

      {/* Stacked list. On phones each panel is one unit opened by a hairline: number and tag,
          title, visual, body. The title stays in sight while the visual plays (the grid builds,
          the annotation runs), and the hairline always sits above a panel's number, never between
          a panel's text and its own visual. Without JavaScript from 768px the visual sits beside
          the text, as in the pinned stage. */}
      <HydrateWhen as="ol" query={STACKED_QUERY} className="mt-8 js:md:hidden md:mt-16">
        {s.panels.map((p, i) => (
          <li
            key={p.number}
            className="border-t border-line-on-dark pt-8 pb-12 last:pb-0 md:py-16 md:first:border-t-0 md:first:pt-0"
          >
            <article className="grid grid-cols-1 md:sheet-grid md:grid-rows-[auto_1fr] md:gap-y-5">
              <div className="md:col-span-3 md:col-start-6 md:row-start-1 lg:col-span-4 lg:col-start-9">
                <PanelHead panel={p} showNumber />
              </div>
              <div className="mt-6 md:col-span-5 md:col-start-1 md:row-span-2 md:row-start-1 md:mt-0 lg:col-span-7">
                <PanelVisual index={i} />
              </div>
              <PanelBody
                panel={p}
                className="mt-6 md:col-span-3 md:col-start-6 md:row-start-2 md:mt-0 lg:col-span-4 lg:col-start-9"
              />
            </article>
          </li>
        ))}
      </HydrateWhen>
    </SheetSection>
  )
}
