import { fill, site, type IntegrationGroup } from '@/content/site'
import { logoMark, type LogoKey } from '@/lib/images'
import type { GlowFill } from '@/components/glow/glowCore'
import type { SchematicData } from './geometry'

/**
 * What one drawing shows, by view (founder, supplier round): the groups, their
 * logos by system name, and the sheet number of the section it sits in. The
 * OEM view's (site.integrations) is the default, which is also what the
 * /integrations page draws.
 */
export type SchematicSource = {
  groups: readonly IntegrationGroup[]
  logos: Readonly<Record<string, LogoKey>>
  /** The section's sheet number, for the title block */
  sheet: string
  /** The engine block's glowing cells (founder: orange in the Supplier view) */
  glow?: GlowFill
}

export const OEM_SCHEMATIC: SchematicSource = {
  groups: site.integrations.groups,
  logos: site.integrations.logos,
  sheet: site.integrations.label.index ?? '',
}

/**
 * Everything the schematic shows. The groups, logos and sheet come from the
 * source; the rest of the copy (engine title, dimension, title block, names
 * for assistive technology, closing line) is shared, from site.integrations.
 * The count is always the systems in the groups given.
 */
export function buildSchematicData({ groups, logos, sheet, glow = 'fill-blue-signal' }: SchematicSource = OEM_SCHEMATIC): SchematicData {
  const s = site.integrations
  const count = groups.reduce((n, g) => n + g.systems.length, 0)
  return {
    groups: groups.map((g) => ({
      tag: g.tag,
      name: g.name,
      direction: g.direction,
      side: g.side,
      systems: g.systems.map((name) => {
        const key = logos[name]
        return key ? { name, logo: logoMark(key) } : { name }
      }),
      label: fill(s.schematic.groupLabel, { name: g.name, direction: s.directions[g.direction], count: g.systems.length }),
    })),
    engine: s.schematic.engine,
    dimension: s.schematic.dimension,
    titleBlock: s.schematic.titleBlock.map((row) => fill(row, { count, sheet })),
    label: fill(s.schematic.label, { count, groups: groups.length }),
    closing: s.closing,
    glow,
  }
}
