'use client'

import { m } from 'motion/react'
import { EASE_OUT, T_BASE } from '@/components/Reveal'
import { site } from '@/content/site'

// Panel 05: a cost build-up strip beneath the drawing. Proportions only, no
// figures. Each segment carries its number; a legend below names them. The
// legend wraps like text, so labels can never collide at any width.

const num = (i: number) => String(i + 1).padStart(2, '0')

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
        {items.map((it, i) => (
          <m.div
            key={it.label}
            data-reveal
            className={`absolute inset-y-0 ${i % 2 === 0 ? 'bg-line-strong' : 'bg-line'}`}
            style={{
              left: `${starts[i] * 100}%`,
              width: `calc(${(it.share / total) * 100}% - 2px)`,
              transformOrigin: '0% 50%',
            }}
            initial={false}
            animate={{ scaleX: play ? 1 : 0 }}
            transition={show(0.25 + i * 0.07)}
          />
        ))}
        {/* numerals sit on their own layer so the segments' scale never distorts them */}
        {items.map((it, i) => (
          <m.span
            key={it.label}
            data-reveal
            aria-hidden
            className="t-micro absolute inset-y-0 flex items-center pl-[3px] text-ink"
            style={{ left: `${starts[i] * 100}%` }}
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
