'use client'

import { useInView } from 'motion/react'
import { useRef } from 'react'
import { MQ, useMediaQuery } from '@/lib/useMediaQuery'
import { useReducedMotion } from '@/lib/useReducedMotion'
import { LayersDrawing, type LayerState } from './LayersDrawing'
import { Readout } from './Readout'

const HIDDEN: LayerState[] = ['hidden', 'hidden', 'hidden', 'hidden']
const SHOWN: LayerState[] = ['shown', 'shown', 'shown', 'shown']

/**
 * Stacked layout (mobile, and every width without JavaScript): the drawing
 * fully exploded, drawn in plane by plane once it enters the viewport, then
 * the readout.
 */
export function StackedDrawing() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.3 })
  const reduced = useReducedMotion()
  // Full labels from tablet up; on phones the label column keeps only numbers.
  const wide = useMediaQuery(MQ.tablet, true)

  return (
    <div ref={ref}>
      <div className="mx-auto max-w-[760px]">
        <LayersDrawing states={inView ? SHOWN : HIDDEN} compact={!wide} reduced={reduced} cascade={0.45} />
      </div>
      <Readout shown={inView} reduced={reduced} className="-mx-3 mt-10 bg-white px-3" />
    </div>
  )
}
