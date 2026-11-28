import { PlatformDiagram } from '@/components/PlatformDiagram'
import { Reveal } from '@/components/Reveal'
import { SheetSection } from '@/components/SheetSection'
import { site } from '@/content/site'

/** 07 / The platform: inputs, engine, outcomes and the loop back, in one drawing. */
export function Platform() {
  const s = site.platform
  return (
    <SheetSection id={s.id} labelledBy="platform-heading" label={s.label}>
      <div className="sheet-grid">
        <Reveal className="col-span-full lg:col-span-6">
          <h2 id="platform-heading" className="t-heading text-balance">
            {s.heading}
          </h2>
        </Reveal>
      </div>
      <div className="mt-8 md:mt-10 lg:mt-12">
        <PlatformDiagram
          bands={s.bands}
          inputs={s.inputs}
          engineTitle={s.engineTitle}
          engineVerbs={s.engineVerbs}
          outcomes={s.outcomes}
          returnLabel={s.returnLabel}
          delivered={s.delivered}
          scrollHint={s.scrollHint}
          title={s.diagramTitle}
        />
      </div>
    </SheetSection>
  )
}
