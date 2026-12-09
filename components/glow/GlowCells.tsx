'use client'

import { memo, useEffect, useId, useRef } from 'react'
import { usePointerFine } from '@/lib/usePointerFine'
import { useReducedMotion } from '@/lib/useReducedMotion'
import { attachGlow, clipFor, onSurface, type GlowBox } from './glowCore'

/** The effect runs only with a fine pointer and without reduced motion; never on the server */
function useGlowEnabled() {
  const fine = usePointerFine()
  const reduced = useReducedMotion()
  return fine && !reduced
}

/**
 * Glowing cells inside an SVG drawing: mount it right after the blue fill and
 * before the text above it, so the cells sit between them. Props are the
 * fill's pixel box in the SVG's own coordinates (columns [x, x + w), rows
 * [y, y + h)) and its top-right chamfer. The pointer is read on the owning
 * <svg>, since the text above the cells would otherwise take it. Wrap it in
 * the fill's own entrance (a motion group) so nothing lights over a fill that
 * has not landed yet.
 */
export const SvgGlowCells = memo(function SvgGlowCells({ x, y, w, h, chamfer = 0 }: GlowBox) {
  const enabled = useGlowEnabled()
  const layer = useRef<SVGGElement>(null)
  const clipId = `glow-${useId().replace(/[^\w-]/g, '')}`

  useEffect(() => {
    const g = layer.current
    const svg = g?.ownerSVGElement
    if (!enabled || !g || !svg) return
    return attachGlow({
      host: svg,
      layer: g,
      box: () => ({ x, y, w, h, chamfer }),
      toLocal: () => {
        // Both ends of a segment are mapped with this frame's matrix, so a scroll between frames never draws a streak
        const ctm = svg.getScreenCTM()
        if (!ctm) return null
        const k = ctm.inverse()
        return (cx, cy) => [k.a * cx + k.c * cy + k.e, k.b * cx + k.d * cy + k.f]
      },
    })
  }, [enabled, x, y, w, h, chamfer])

  if (!enabled) return null
  return (
    <g aria-hidden pointerEvents="none">
      <clipPath id={clipId}>
        <path d={clipFor({ x, y, w, h, chamfer })} />
      </clipPath>
      <g ref={layer} clipPath={`url(#${clipId})`} className="fill-blue-signal" />
    </g>
  )
})

/**
 * Glowing cells over an HTML surface: an absolutely positioned layer filling
 * its parent, which must be positioned, clip its own corners (the chamfer's
 * clip-path or overflow) and carry `data-surface="dark"` or `data-tone="dark"`.
 * Place it in the parent where the cells belong in the stack: before the
 * content to sit beneath it (a section's background), or after an image to sit
 * over it. It lights only while the pointer is over the parent itself as a
 * surface, so a white sheet inside a blue section, or a blue surface inside
 * it, takes no cells from the parent.
 *
 * `fill` is the cells' fill utility: --blue-signal everywhere, except the
 * Supplier view's plant diagram sky and timeline card, and the OEM Engine
 * stage's halftone sky, whose cells are --hover-orange (founder).
 */
export function GlowLayer({ className = '', fill = 'fill-blue-signal' }: { className?: string; fill?: 'fill-blue-signal' | 'fill-hover-orange' }) {
  const enabled = useGlowEnabled()
  const svgRef = useRef<SVGSVGElement>(null)
  const layer = useRef<SVGGElement>(null)

  useEffect(() => {
    const svg = svgRef.current
    const g = layer.current
    const host = svg?.parentElement
    if (!enabled || !svg || !g || !host) return
    let w = svg.clientWidth
    let h = svg.clientHeight
    const ro = new ResizeObserver(([entry]) => {
      w = entry.contentRect.width
      h = entry.contentRect.height
    })
    ro.observe(svg)
    const detach = attachGlow({
      host,
      layer: g,
      box: () => ({ x: 0, y: 0, w, h }),
      toLocal: () => {
        const r = svg.getBoundingClientRect()
        return (cx, cy) => [cx - r.left, cy - r.top]
      },
      accept: (e) => onSurface(e.target, host),
    })
    return () => {
      ro.disconnect()
      detach()
    }
  }, [enabled])

  if (!enabled) return null
  return (
    <svg ref={svgRef} aria-hidden className={`pointer-events-none absolute inset-0 block h-full w-full ${className}`}>
      <g ref={layer} className={fill} />
    </svg>
  )
}
