'use client'

import { m } from 'motion/react'
import type { CSSProperties } from 'react'
import { EASE_OUT, T_BASE } from '@/components/Reveal'
import { site } from '@/content/site'

// Panel 05: a cost build-up strip beneath the drawing. Proportions only, no
// figures. Each segment carries its number; a legend below names them. The
// legend wraps like text, so labels can never collide at any width.
//
// Founder, Engine round: the segments are section hatching in blue, as five
// parts cut on one section: neighbours run in opposite directions, and the
// hatch opens up from part to part, so no two read as the same part. Each
// numeral sits on a white plate so the lines never run through it.

const num = (i: number) => String(i + 1).padStart(2, '0')

/** Hatch spacing by part, in px: dense for the first (the largest share), opening up after it */
const GAPS = [4, 5, 6, 5, 7] as const

const hatchOf = (i: number) =>
  ({
    '--hatch-ink': 'var(--blue-signal)',
    '--hatch-gap': `${GAPS[i % GAPS.length]}px`,
  }) as CSSProperties

export function CostStrip({ play }: { play: boolean }) {
  const { label, items } = site.engine.costStrip
  const total = items.reduce((s, it) => s + it.share, 0)
  const starts: number[] = []
  items.reduce((acc, it) => {
    starts.push(acc / total)
    return acc + it.share
  }, 0)

  const show = (delay: number) =>
    play ? { duration: T_BASE, ease: EASE_OUT, delay } : { duration: 0, delay: T_BASE }

  return (
    <div className="@container relative border-t border-line pt-2 @min-[300px]:pt-3">
      {/* The caption only shows where it fits on one line; the legend carries the meaning */}
      <p className="t-micro mb-2 hidden whitespace-nowrap text-ink-muted @min-[300px]:block">{label}</p>

      <div className="relative h-4">
        {/* Each part wipes in from the left: the clipping window slides in while the hatch slides
            the other way by as much, so the lines stand still (a scale would shear them). With
            transforms cleared (no JavaScript, the reveal failsafe) both rest in place, shown. */}
        {items.map((it, i) => (
          <m.div
            key={it.label}
            data-reveal
            className="absolute inset-y-0 overflow-hidden"
            style={{ left: `${starts[i] * 100}%`, width: `calc(${(it.share / total) * 100}% - 2px)` }}
            initial={false}
            animate={{ x: play ? '0%' : '-100%' }}
            transition={show(0.25 + i * 0.07)}
          >
            <m.div
              data-reveal
              className={`hatch absolute inset-0 border border-blue-signal ${i % 2 ? 'hatch-reverse' : ''}`}
              style={hatchOf(i)}
              initial={false}
              animate={{ x: play ? '0%' : '100%' }}
              transition={show(0.25 + i * 0.07)}
            />
          </m.div>
        ))}
        {/* numerals sit on their own layer, each on a white plate inside its part */}
        {items.map((it, i) => (
          <m.span
            key={it.label}
            data-reveal
            aria-hidden
            className="t-micro absolute inset-y-px flex items-center bg-white px-[3px] text-ink"
            style={{ left: `calc(${starts[i] * 100}% + 1px)` }}
            initial={false}
            animate={{ opacity: play ? 1 : 0 }}
            transition={show(0.55 + i * 0.07)}
          >
            {num(i)}
          </m.span>
        ))}
      </div>

      <m.ul
        data-reveal
        className="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5 @min-[300px]:mt-2 @min-[300px]:gap-x-4"
        initial={false}
        animate={{ opacity: play ? 1 : 0 }}
        transition={show(0.8)}
      >
        {items.map((it, i) => (
          <li key={it.label} className="t-micro whitespace-nowrap text-ink-muted">
            <span className="text-ink">{num(i)}</span> {it.label}
          </li>
        ))}
      </m.ul>
    </div>
  )
}
