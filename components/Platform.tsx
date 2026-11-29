import { HydrateWhen } from '@/components/HydrateWhen'
import { PlatformDiagram, PlatformDiagramVertical, type PlatformDiagramProps } from '@/components/PlatformDiagram'
import { Reveal } from '@/components/Reveal'
import { SheetSection } from '@/components/SheetSection'
import { site } from '@/content/site'

/** Where the drawing turns from top to bottom to left to right: Tailwind's `lg`, in the same unit */
const WIDE_QUERY = '(min-width: 64rem)'
const NARROW_QUERY = 'not all and (min-width: 64rem)'

/**
 * 08 / The platform: inputs, engine, outcomes and the loop back, in one drawing.
 * Both orientations are rendered on the server and swapped by CSS at 1024px,
 * so the right one shows without JavaScript; only the visible one is hydrated.
 */
export function Platform() {
  const s = site.platform
  const diagram: PlatformDiagramProps = {
    bands: s.bands,
    inputs: s.inputs,
    engineTitle: s.engineTitle,
    engineVerbs: s.engineVerbs,
    outcomes: s.outcomes,
    returnLabel: s.returnLabel,
    delivered: s.delivered,
    title: s.diagramTitle,
  }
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
        <HydrateWhen query={WIDE_QUERY} className="hidden lg:block">
          <PlatformDiagram {...diagram} />
        </HydrateWhen>
        <HydrateWhen query={NARROW_QUERY} className="lg:hidden">
          <PlatformDiagramVertical {...diagram} />
        </HydrateWhen>
      </div>
    </SheetSection>
  )
}
