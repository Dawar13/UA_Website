import { StepIcon } from '@/components/icons/StepIcons'
import { Reveal } from '@/components/Reveal'
import { SheetSection } from '@/components/SheetSection'
import { StepsFlow } from '@/components/StepsFlow'
import { site } from '@/content/site'

/** 03 / How it works: five steps along one flow line. */
export function HowItWorks() {
  const s = site.howItWorks
  return (
    <SheetSection id={s.id} labelledBy="how-it-works-heading" label={s.label}>
      <div className="sheet-grid">
        <Reveal className="col-span-full lg:col-span-8">
          <h2 id="how-it-works-heading" className="t-heading text-balance">
            {s.heading}
          </h2>
        </Reveal>
      </div>
      <div className="mt-8 md:mt-10 lg:mt-12">
        <StepsFlow
          steps={s.steps.map((step) => ({
            number: step.number,
            title: step.title,
            body: step.body,
            icon: <StepIcon name={step.icon} />,
          }))}
        />
      </div>
    </SheetSection>
  )
}
