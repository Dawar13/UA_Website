import { RevealGroup, RevealItem } from '@/components/Reveal'
import { SheetSection } from '@/components/SheetSection'
import { site } from '@/content/site'
import { Capabilities } from './Capabilities'
import { InspectionView } from './InspectionView'

// Without JavaScript, lines that would draw in are simply shown.
const NO_JS = '#vision [data-draw]{stroke-dasharray:none!important;stroke-dashoffset:0!important;opacity:1!important}'

/**
 * 05 / Machine vision: quality assurance, the second wedge. A line camera's
 * inspection view beside the text, split on the 50% construction line, and the
 * four capabilities beneath on the quarter lines.
 *
 * From 1280px the tag, heading, body and specs share the left half. From 1024
 * to 1279px the half column is too narrow for all of them beside a 456px
 * frame, so the tag and heading run across the top and the body sits beside
 * the frame. Below 1024px everything stacks.
 */
export function VisionSection() {
  const s = site.vision
  return (
    <SheetSection id={s.id} labelledBy="vision-heading" label={s.label}>
      <noscript>
        <style>{NO_JS}</style>
      </noscript>

      <div className="grid grid-cols-1 lg:grid-cols-2 lg:items-start xl:grid-rows-[auto_1fr]">
        {/* white grounds stop the quarter construction lines at the text */}
        <RevealGroup className="-mx-3 bg-white px-3 lg:col-span-2 lg:w-fit xl:col-span-1 xl:mr-12 xl:w-auto">
          <RevealItem as="p" className="t-label text-ink-muted">
            {s.tag}
          </RevealItem>
          <RevealItem className="mt-5">
            <h2 id="vision-heading" className="t-heading text-balance">
              {s.heading}
            </h2>
          </RevealItem>
        </RevealGroup>

        {/* the space above the body is padding, so the ground runs on from the heading's where they stack */}
        <RevealGroup className="-mx-3 bg-white px-3 pt-8 md:pt-10 lg:col-start-1 lg:row-start-2 lg:mr-12 lg:mt-12 lg:pt-0 xl:mt-0 xl:pt-12">
          <RevealItem as="p" className="t-body measure text-ink-muted">
            {s.body}
          </RevealItem>
          <RevealItem className="measure mt-8">
            <dl className="border-t border-line">
              {s.specs.map((spec) => (
                <div key={spec.k} className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-x-4 border-b border-line py-2.5 md:grid-cols-[6.25rem_minmax(0,1fr)]">
                  <dt className="t-micro pt-[0.36em] text-ink-muted">{spec.k}</dt>
                  <dd className="t-small text-ink">{spec.v}</dd>
                </div>
              ))}
            </dl>
          </RevealItem>
        </RevealGroup>

        <InspectionView className="mt-12 md:mt-14 lg:col-start-2 lg:row-start-2 lg:mt-12 xl:row-span-2 xl:row-start-1 xl:mt-0" />
      </div>

      <div className="mt-16 md:mt-20">
        <Capabilities items={s.capabilities} />
      </div>
    </SheetSection>
  )
}
