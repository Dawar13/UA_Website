import { DeploymentOptions } from '@/components/DeploymentOptions'
import { Reveal } from '@/components/Reveal'
import { SheetSection } from '@/components/SheetSection'
import { site } from '@/content/site'

/**
 * Distance from the top of a t-heading line box to its cap line: half the
 * leading at line-height 1.2 plus Archivo's ascent less its cap height, which
 * is 0.2375 of the font size. The size is t-heading's in app/globals.css;
 * keep the two in step.
 */
const HEADING_CAP_LINE = 'lg:mt-[calc(var(--t-heading-size)*0.2375)]'

/**
 * 05 / Deployment. On desktop the sheet's quarter lines divide it like a
 * schedule: the heading in the first quarter, one option in each of the others.
 */
export function Deployment() {
  const s = site.deployment
  return (
    <SheetSection id={s.id} labelledBy="deployment-heading" label={s.label}>
      <div className="grid grid-cols-1 lg:grid-cols-4">
        <Reveal className="mb-14 md:mb-16 lg:mb-0 lg:pr-6">
          <h2 id="deployment-heading" className="t-heading text-balance">
            {s.heading}
          </h2>
        </Reveal>
        {/* The heading keeps the same distance from the label as every other
            section; the squares beside it drop to its cap line instead. */}
        <DeploymentOptions options={s.options} className={HEADING_CAP_LINE} />
      </div>
    </SheetSection>
  )
}
