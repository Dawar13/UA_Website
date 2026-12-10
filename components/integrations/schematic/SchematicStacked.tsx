'use client'

import { m } from 'motion/react'
import { EngineCells } from './EngineCells'
import { S, STACK, layoutStacked, type SchematicData } from './geometry'
import {
  EngineTitle,
  GroupView,
  PortSquare,
  Shell,
  TL,
  TitleBlockView,
  chamferPath,
  draw,
  fade,
  svgPropsFor,
  useActiveGroup,
  useSchematic,
  type Link,
} from './parts'

/** The buses draw down from the ports, at an even pace; each group's trunk starts as the bus reaches it */
const BUS_D = TL.ports + 0.04
const BUS_T = 0.2

/**
 * The schematic below 1024px: the engine across the top and a bus down the
 * left of each column from a port on its foot. Phones have one column, A to F;
 * tablets two, A to C and D to F. Each group joins its bus with a short trunk
 * carrying its direction mark; terminals face the bus.
 */
export function SchematicStacked({ data, cols }: { data: SchematicData; cols: 1 | 2 }) {
  const s = useSchematic(STACK.defaultW[cols])
  const L = layoutStacked(data, s.W, cols)
  const { W, H, engineH, tb } = L
  const { active, handlers } = useActiveGroup()
  const portRow = engineH - 1

  const links: Link[] = L.blocks.map((b) => {
    const bus = b.rail - 1 - STACK.trunk
    return {
      y: b.mid,
      a: bus + 1,
      b: b.rail,
      busX: bus,
      // from the group's rail, along the trunk, up the bus to the port
      dashPath: `M${b.rail} ${b.mid + 0.5}H${bus + 0.5}V${engineH + 3}`,
      dashLen: b.rail - bus + (b.mid - engineH),
    }
  })

  // Each group starts drawing as its bus reaches it
  const offsets = L.blocks.map((b, i) => {
    const bus = L.buses.find((u) => u.x === links[i].busX)
    const run = bus ? Math.max(1, bus.bottom - engineH) : 1
    return BUS_T * Math.min(1, Math.max(0, (b.mid - engineH) / run))
  })

  return (
    <Shell s={s} svgProps={svgPropsFor(W, H, data.label)} closing={{ text: data.closing, className: 't-small mt-5 text-ink-muted' }}>
      {/* Engine across the top, a port on its foot for each bus. A dark surface, for the cursor. */}
      <g data-surface="dark">
        <m.path d={chamferPath(0, 0, W, engineH, 20)} className="fill-blue-deep stroke-blue-deep" variants={fade} custom={{ d: TL.engine, t: TL.engineT }} />
        <EngineCells x={0} y={0} w={W} h={engineH} chamfer={20} fill={data.glow} />
        <EngineTitle lines={L.title} x={S.inset} y={S.inset} />
        <m.g variants={fade} custom={{ d: TL.ports, t: 0.1 }}>
          {L.buses.map((bus) => (
            <PortSquare key={bus.x} cx={bus.x} cy={portRow} />
          ))}
        </m.g>
      </g>

      {/* Buses, drawn down from the ports */}
      <g className="stroke-ink">
        {L.buses.map((bus, i) => (
          <m.path key={i} d={`M${bus.x + 0.5} ${engineH + 3}V${bus.bottom + 1}`} variants={draw} custom={{ d: BUS_D, t: BUS_T }} />
        ))}
      </g>

      {L.blocks.map((b, i) => (
        <GroupView
          key={b.group.tag}
          b={b}
          link={links[i]}
          active={active === b.group.tag}
          dim={active !== null && active !== b.group.tag}
          reduced={s.reduced}
          handlers={handlers(b.group.tag)}
          offset={offsets[i]}
        />
      ))}

      <TitleBlockView tb={tb} />
    </Shell>
  )
}
