import { IntegrationSchematic } from '@/components/integrations/IntegrationSchematic'
import { SectionLabel } from '@/components/SectionLabel'
import { site } from '@/content/site'
import { SheetLines } from './SheetLines'

const TITLE_ID = 'integrations-title'

/**
 * The detail page's first sheet. There is no hero, so it opens on the nav
 * line, which with the frame's top line serves as its rule: the label sits
 * on it like every section label, and the title starts --section-pad-top
 * below it, on the site's rhythm. Then the intro and the schematic at the
 * full content width.
 *
 * Shown at once, not revealed on scroll: it is the first screen, and the
 * title or the intro is the page's largest paint.
 *
 * The quarter construction lines run down the sheet; the title, the intro
 * and the schematic each sit on a white ground, so the lines stop at their
 * edges and resume between them.
 */
export function PageTop() {
  const p = site.integrationsPage
  return (
    <section aria-labelledby={TITLE_ID} className="relative bg-white text-ink">
      <SheetLines rule={false} />

      <div className="relative sheet-x section-y">
        <div className="absolute inset-x-0 top-0 sheet-x pt-6">
          <SectionLabel label={{ text: p.label }} />
        </div>

        <div className="sheet-grid">
          <h1
            id={TITLE_ID}
            className="t-statement col-span-full -mx-3 bg-white px-3 text-balance md:col-span-7 lg:col-span-8"
          >
            {p.title}
          </h1>
          <div className="col-span-full -mx-3 mt-8 bg-white px-3 md:col-span-6 md:mt-10 lg:col-span-6 lg:mt-12">
            <p className="t-body measure text-ink-muted">{p.intro}</p>
          </div>
        </div>

        {/* The schematic at the full content width, on a white ground */}
        <div className="mt-12 bg-white md:mt-16 lg:mt-20">
          <IntegrationSchematic />
        </div>
      </div>
    </section>
  )
}
