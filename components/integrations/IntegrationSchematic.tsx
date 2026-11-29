import { HydrateWhen } from '@/components/HydrateWhen'
import { INTEGRATION_COUNT, site } from '@/content/site'
import { buildSchematicData } from './schematic/data'
import { SchematicStacked } from './schematic/SchematicStacked'
import { SchematicWide } from './schematic/SchematicWide'

/** Tailwind's `md` and `lg`, in the same unit */
const WIDE_QUERY = '(min-width: 64rem)'
const TABLET_QUERY = '(min-width: 48rem) and (max-width: 63.99rem)'
const PHONE_QUERY = 'not all and (min-width: 48rem)'

/**
 * The integration schematic (INTEGRATIONS_SECTION.md 3.3): the six groups of
 * systems wired to the Drawing Intelligence Engine, generated from
 * site.integrations. It fills the width of its container and sets the closing
 * line under the drawing.
 *
 * Three arrangements, all rendered on the server and swapped by CSS, so the
 * right one shows without JavaScript and only the visible one is hydrated:
 * wide from 1024px, two stacked columns on tablets, one on phones. Each one's
 * height depends only on the data, so nothing shifts when it is laid out for
 * the measured width.
 */
export function IntegrationSchematic({ className = '' }: { className?: string }) {
  const data = buildSchematicData(site.integrations, INTEGRATION_COUNT)
  return (
    <div className={className}>
      <HydrateWhen query={WIDE_QUERY} className="hidden lg:block">
        <SchematicWide data={data} />
      </HydrateWhen>
      <HydrateWhen query={TABLET_QUERY} className="hidden md:block lg:hidden">
        <SchematicStacked data={data} cols={2} />
      </HydrateWhen>
      <HydrateWhen query={PHONE_QUERY} className="md:hidden">
        <SchematicStacked data={data} cols={1} />
      </HydrateWhen>
    </div>
  )
}
