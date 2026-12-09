'use client'

import { useEffect, useLayoutEffect, useRef } from 'react'
import css from './LayersSheet.module.css'

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

/** Archivo's metrics, in em: the descent below the baseline, and the cap height */
const DESC = 0.21
const CAP = 0.69
/** A band shorter than this (in em) is not worth drawing */
const MIN_BAND = 1.25
/** Phones: the band is a strip under the headline (LayersSheet.module.css), whatever the line breaks */
const STRIP_QUERY = '(max-width: 47.99rem)'

/**
 * 02 / Architecture's headline (founder, Architecture round): the heading,
 * then a band of blue section hatching that fills the rest of its last line,
 * from one gutter after the text to the content edge, between the cap line
 * and the baseline: the sheet's title strip, hatched like the cut faces of
 * the planes below. The band is placed from the text's own line boxes, so it
 * follows the line breaks at every width; it draws in from the left once the
 * headline is in view. On phones, where the last line leaves no room, it is a
 * strip of the same hatching under the headline, its space kept by CSS so
 * nothing shifts. Decorative (aria-hidden). Without JavaScript the strip
 * still shows on phones; wider screens show the heading alone.
 */
export function HatchedHeadline({ id, text, className = '' }: { id: string; text: string; className?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const headRef = useRef<HTMLHeadingElement>(null)
  const bandRef = useRef<HTMLSpanElement>(null)

  useIsoLayoutEffect(() => {
    const wrap = wrapRef.current
    const head = headRef.current
    const band = bandRef.current
    if (!wrap || !head || !band) return

    const strip = window.matchMedia(STRIP_QUERY)
    const place = () => {
      // Phones: the band is a strip under the headline, set by CSS alone
      if (strip.matches) {
        band.removeAttribute('style')
        band.setAttribute('data-placed', '')
        return
      }
      const range = document.createRange()
      range.selectNodeContents(head)
      const rects = [...range.getClientRects()].filter((r) => r.width > 0)
      const last = rects[rects.length - 1]
      if (!last) return
      const box = wrap.getBoundingClientRect()
      const cs = getComputedStyle(head)
      const fs = parseFloat(cs.fontSize)
      const gap = parseFloat(getComputedStyle(wrap).getPropertyValue('--gutter')) || 24
      const left = Math.round(last.right - box.left + gap)
      const width = Math.round(box.width) - left
      const base = last.bottom - box.top - DESC * fs
      const top = Math.round(base - CAP * fs)
      band.style.left = `${left}px`
      band.style.top = `${top}px`
      band.style.width = `${width}px`
      band.style.height = `${Math.round(base) - top}px`
      if (width >= MIN_BAND * fs) band.setAttribute('data-placed', '')
      else band.removeAttribute('data-placed')
    }

    place()
    const ro = new ResizeObserver(place)
    ro.observe(wrap)
    strip.addEventListener('change', place)
    // A web font that arrives late moves the last line's end without resizing the box
    document.fonts?.ready.then(place).catch(() => {})
    document.fonts?.addEventListener('loadingdone', place)

    // Draw the band in once, when the headline comes into view
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        band.setAttribute('data-in', '')
        io.disconnect()
      },
      { threshold: 0.6 },
    )
    io.observe(head)
    return () => {
      ro.disconnect()
      io.disconnect()
      strip.removeEventListener('change', place)
      document.fonts?.removeEventListener('loadingdone', place)
    }
  }, [])

  return (
    <div ref={wrapRef} className={css.headlineBox}>
      <h2 ref={headRef} id={id} className={className}>
        {text}
      </h2>
      <span ref={bandRef} aria-hidden className={css.band}>
        <span className={`hatch ${css.bandHatch}`} />
        <span className={css.bandCover} />
      </span>
    </div>
  )
}
