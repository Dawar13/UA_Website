import { Reveal } from '@/components/Reveal'
import { SheetSection } from '@/components/SheetSection'
import { site } from '@/content/site'
import { PlantDiagram } from './plant/PlantDiagram'

/**
 * Supplier 02 / The plant we help you build: the system in four layers, from
 * the machines on the shop floor to the business systems, drawn in HTML on
 * the quarter lines (components/supplier/plant/).
 */
export function PlantArchitecture() {
  const s = site.supplier.architecture
  const headingId = `${s.id}-heading`
  return (
    <SheetSection id={s.id} labelledBy={headingId} label={s.label}>
      {/* white ground: the construction lines stop at the heading */}
      <Reveal className="-mx-3 w-fit bg-white px-3">
        <h2 id={headingId} className="t-heading text-balance">
          {s.heading}
        </h2>
      </Reveal>
      <PlantDiagram className="mt-8 md:mt-10 lg:mt-12" />
    </SheetSection>
  )
}
