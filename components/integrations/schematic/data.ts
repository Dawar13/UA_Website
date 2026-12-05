import { fill, type site } from '@/content/site'
import { logoMark } from '@/lib/images'
import type { SchematicData } from './geometry'

type Integrations = (typeof site)['integrations']

/**
 * Everything the schematic shows, from site.integrations. The count defaults
 * to the systems in the groups given, which is what INTEGRATION_COUNT is.
 */
export function buildSchematicData(s: Integrations, count = s.groups.reduce((n, g) => n + g.systems.length, 0)): SchematicData {
  const sheet = s.label.index ?? ''
  return {
    groups: s.groups.map((g) => ({
      tag: g.tag,
      name: g.name,
      direction: g.direction,
      side: g.side,
      systems: g.systems.map((name) => {
        const key = s.logos[name]
        return key ? { name, logo: logoMark(key) } : { name }
      }),
      label: fill(s.schematic.groupLabel, { name: g.name, direction: s.directions[g.direction], count: g.systems.length }),
    })),
    engine: s.schematic.engine,
    dimension: s.schematic.dimension,
    titleBlock: s.schematic.titleBlock.map((row) => fill(row, { count, sheet })),
    label: fill(s.schematic.label, { count, groups: s.groups.length }),
    closing: s.closing,
  }
}
