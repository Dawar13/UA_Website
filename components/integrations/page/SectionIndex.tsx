'use client'

import { useEffect, useRef, useState } from 'react'
import { Arrow } from '@/components/Button'

type Item = { id: string; number: string; title: string }

/**
 * The reading line, 40% down the viewport: a section is current once its
 * opening hairline has risen past it. The observer's root runs from far above
 * the page down to that line, so a section intersects the root exactly while
 * its top is above the line. Each section's state flips the moment its top
 * crosses the line, in either direction and however fast the scroll, and the
 * observer fires only then: the index renders again only when the current
 * section changes.
 */
const READING_LINE = '1000000px 0px -60% 0px'

/**
 * The page's index of sections. From 1024px it sticks under the nav in
 * columns 1 to 3, one gutter below the nav line, like a label on its rule; a
 * short tick on the sheet border slides to the current section. Below 1024px
 * it is a short list at the top of the body, one hairline row per section,
 * not sticky.
 *
 * Without JavaScript it is a plain list of links, with no current section.
 */
export function SectionIndex({ items, label }: { items: readonly Item[]; label: string }) {
  const [active, setActive] = useState(-1)
  const [tickY, setTickY] = useState<number | null>(null)
  const list = useRef<HTMLDivElement>(null)
  const numerals = useRef<(HTMLSpanElement | null)[]>([])

  // Scroll-spy: the last section whose top has passed the reading line
  useEffect(() => {
    const sections = items.map((it) => document.getElementById(it.id)).filter((el): el is HTMLElement => Boolean(el))
    const passed = new Set<Element>()
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) passed.add(e.target)
          else passed.delete(e.target)
        }
        setActive(sections.findLastIndex((el) => passed.has(el)))
      },
      { rootMargin: READING_LINE },
    )
    sections.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [items])

  // The tick's height: the middle of the current row's numeral. Measured only
  // when the current section changes or the list reflows (fonts, resizing).
  useEffect(() => {
    const box = list.current
    if (!box) return
    const measure = () => {
      const n = numerals.current[active]
      setTickY(n ? n.offsetTop + n.offsetHeight / 2 : null)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(box)
    return () => ro.disconnect()
  }, [active])

  return (
    <nav aria-labelledby="page-index-label" className="lg:sticky lg:top-[calc(var(--nav-h)+1.5rem)]">
      <p id="page-index-label" className="t-label text-ink-muted lg:sr-only">
        {label}
      </p>
      {/* Positioned, so the numerals' offsets and the tick share one origin. From 1024px the
          rows' own padding is taken back, so the first numeral sits level with section 01's. */}
      <div ref={list} className="relative mt-4 lg:-my-1.5">
        <ol
          role="list"
          className="border-t border-line md:grid md:grid-flow-col md:grid-rows-3 md:gap-x-[var(--gutter)] lg:block lg:border-t-0"
        >
          {items.map((it, i) => (
            <li key={it.id} className="border-b border-line lg:border-b-0">
              <a
                href={`#${it.id}`}
                aria-current={i === active ? 'location' : undefined}
                className="group grid min-h-11 grid-cols-[2.25rem_minmax(0,1fr)_auto] items-baseline gap-x-2 py-3.5 text-ink-muted transition-colors duration-[var(--t-fast)] hover:text-ink lg:min-h-0 lg:aria-[current=location]:text-ink lg:grid-cols-[2.25rem_minmax(0,1fr)] lg:py-1.5"
              >
                <span
                  ref={(el) => {
                    numerals.current[i] = el
                  }}
                  className="t-numeral"
                >
                  {it.number}
                </span>
                <span className="t-label leading-[1.4]">{it.title}</span>
                {/* Phones and tablets: the row jumps down the page */}
                <Arrow className="rotate-90 self-center transition-transform duration-[var(--t-fast)] ease-out group-hover:translate-y-0.5 lg:hidden" />
              </a>
            </li>
          ))}
        </ol>

        {/* The tick: on the sheet border, pointing in at the current section (from 1024px) */}
        <span
          aria-hidden
          className="pointer-events-none absolute left-[calc(-1*var(--gutter))] top-0 hidden h-px w-3 bg-ink transition-[transform,opacity] duration-[var(--t-base)] ease-in-out lg:block"
          style={{ transform: `translateY(${tickY ?? 0}px)`, opacity: tickY === null ? 0 : 1 }}
        />
      </div>
    </nav>
  )
}
