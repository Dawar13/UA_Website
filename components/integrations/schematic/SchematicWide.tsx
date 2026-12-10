'use client'

import { m } from 'motion/react'
import { EngineCells } from './EngineCells'
import { S, T, TRACK, WIDE, capBase, labelW, layoutWide, type SchematicData } from './geometry'
import {
  EngineTitle,
  GroupView,
  PortSquare,
  Shell,
  TL,
  TitleBlockView,
  arrowLeft,
  arrowRight,
  chamferPath,
  draw,
  drawEased,
  fade,
  letterStyle,
  noteStyle,
  svgPropsFor,
  useActiveGroup,
  useSchematic,
  type Link,
} from './parts'

/**
 * The schematic from 1024px: A, B and C on the left, D, E and F on the right,
 * each trunk one straight line into a port on the engine. Under the drawing, a
 * full-width dimension line; under that, the title block at the right with the
 * closing line beside it.
 */
export function SchematicWide({ data }: { data: SchematicData }) {
  const s = useSchematic(WIDE.defaultW)
  const L = layoutWide(data, s.W)
  const { W, H, eL, eR, eT, eB, groupsBottom, dimY, tb } = L
  const { active, handlers } = useActiveGroup()

  const links: Link[] = L.blocks.map((b) => {
    const onLeft = b.facing === 'end'
    // a: the port's outer edge; b: the rail
    const a = onLeft ? eL - 3 : eR + 3
    const r = onLeft ? b.rail + 1 : b.rail
    return { y: b.mid, a, b: r, dashPath: `M${r} ${b.mid + 0.5}H${a}`, dashLen: Math.abs(a - r) }
  })

  // Dimension line: two halves drawn from the label outward, arrowheads on the extension lines
  const dim = data.dimension.toUpperCase()
  const cx = W / 2
  const gapL = Math.round(cx - labelW(dim, T.note) / 2 - WIDE.labelGap)
  const gapR = Math.round(cx + labelW(dim, T.note) / 2 + WIDE.labelGap)
  const extTop = groupsBottom + WIDE.extGap
  const extBottom = dimY + WIDE.extOver + 1

  // Beside the title block, on the baseline of its last row
  const closing = {
    text: data.closing,
    className: 't-small absolute left-0 text-ink-muted',
    style: { bottom: -2, maxWidth: `calc(100% - ${tb.w + 24}px)` },
  }

  return (
    <Shell s={s} svgProps={svgPropsFor(W, H, data.label)} closing={closing}>
      {/* Engine: fills, then its title and ports. A dark surface, for the cursor. */}
      <g data-surface="dark">
      <m.path d={chamferPath(eL, eT, eR, eB, 20)} className="fill-blue-deep stroke-blue-deep" variants={fade} custom={{ d: TL.engine, t: TL.engineT }} />
      <EngineCells x={eL} y={eT} w={eR - eL} h={eB - eT} chamfer={20} fill={data.glow} />
      <EngineTitle lines={L.title} x={eL + S.inset} y={eT + S.inset} />
      <m.g variants={fade} custom={{ d: TL.ports, t: 0.1 }}>
        {L.ports.map((p) => (
          <g key={p.tag}>
            <PortSquare cx={p.x} cy={p.y} active={active === p.tag} />
            <text
              x={p.side === 'left' ? eL + 12 : eR - 12}
              y={capBase(p.y + 0.5, T.title)}
              textAnchor={p.side === 'left' ? 'start' : 'end'}
              className="fill-white font-mono"
              style={letterStyle(T.title)}
              aria-hidden
            >
              {p.tag}
            </text>
          </g>
        ))}
      </m.g>
      </g>

      {/* Groups */}
      {L.blocks.map((b, i) => (
        <GroupView
          key={b.group.tag}
          b={b}
          link={links[i]}
          active={active === b.group.tag}
          dim={active !== null && active !== b.group.tag}
          reduced={s.reduced}
          handlers={handlers(b.group.tag)}
        />
      ))}

      {/* Dimension line, full width, from the outer edges of the two columns */}
      <g className="stroke-ink-muted">
        <m.path d={`M0.5 ${extTop}V${extBottom}`} variants={draw} custom={{ d: TL.ext, t: 0.06 }} />
        <m.path d={`M${W - 0.5} ${extTop}V${extBottom}`} variants={draw} custom={{ d: TL.ext, t: 0.06 }} />
        <m.path d={`M${gapL} ${dimY + 0.5}H1`} variants={drawEased} custom={{ d: TL.dim, t: TL.dimT }} />
        <m.path d={`M${gapR} ${dimY + 0.5}H${W - 1}`} variants={drawEased} custom={{ d: TL.dim, t: TL.dimT }} />
      </g>
      <m.g variants={fade} custom={{ d: TL.dim + TL.dimT - 0.04, t: 0.08 }} className="fill-ink-muted">
        <path d={arrowLeft(1, dimY)} />
        <path d={arrowRight(W - 1, dimY)} />
      </m.g>
      {/* Centred on its capitals: SVG adds the tracking after the last letter too */}
      <m.text
        x={cx + (T.note * TRACK) / 2}
        y={capBase(dimY + 0.5, T.note)}
        textAnchor="middle"
        className="fill-ink-muted font-mono"
        style={noteStyle}
        variants={fade}
        custom={{ d: TL.label }}
      >
        {dim}
      </m.text>

      <TitleBlockView tb={tb} />
    </Shell>
  )
}
