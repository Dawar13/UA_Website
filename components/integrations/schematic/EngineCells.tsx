'use client'

import { m } from 'motion/react'
import { SvgGlowCells } from '@/components/glow/GlowCells'
import type { GlowFill } from '@/components/glow/glowCore'
import { TL, fade } from './parts'

/**
 * Glowing cells on the integration engine block (founder: "the glowing boxes
 * effect when the cursor hovers above it"; since then on every blue surface,
 * see components/glow). Mounted inside the engine's group, after its fill and
 * before its title and ports, so the cells sit between them.
 *
 * Props are the engine block's pixel box in the SVG's own coordinates:
 * columns [x, x + w), rows [y, y + h), with a `chamfer` (px) cut at the top right;
 * `fill` is the view's cell colour (orange in the Supplier view, founder).
 */
export type EngineCellsProps = { x: number; y: number; w: number; h: number; chamfer: number; fill: GlowFill }

export function EngineCells(props: EngineCellsProps) {
  return (
    // Lands with the engine's fill, so nothing lights over a block that is not there yet
    <m.g variants={fade} custom={{ d: TL.engine, t: TL.engineT }}>
      <SvgGlowCells {...props} />
    </m.g>
  )
}
