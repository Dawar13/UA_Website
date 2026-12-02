'use client'

import { useAnimationControls } from 'motion/react'
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { failsafeFired } from '@/components/JsPending'

/**
 * The play state of a drawing that is rendered on the server and draws itself
 * in once (the Integrations schematic and the Platform diagram).
 *
 * pending: the browser's first render; the server's drawing is kept as it is,
 *          hidden by JS_PENDING, and replaced as soon as hydration settles
 * static:  everything in its final state: on the server, with reduced motion,
 *          after the CSS safety net fired, or already on screen at hydration
 * armed:   rendered hidden (`initial="hidden"`, `animate={controls}`); the
 *          entrance is started by `controls`, below, with no React render
 * shown:   after the entrance started, the drawing was laid out again (a
 *          resize): `animate="show"` again, so anything mounted by the new
 *          layout lands too instead of keeping `hidden`. Set in the render the
 *          new layout causes anyway (`relayout`), so it costs no render of its own.
 */
export type EntranceMode = 'pending' | 'static' | 'armed' | 'shown'

/** What the drawing's motion elements take as `key`, `initial` and `animate` in each mode */
export function entranceProps(mode: EntranceMode, controls: ReturnType<typeof useAnimationControls>) {
  const live = mode === 'armed' || mode === 'shown'
  return {
    key: live ? 'live' : 'static',
    initial: live ? ('hidden' as const) : false,
    animate: mode === 'armed' ? controls : ('show' as const),
  }
}

/**
 * The entrance starts as soon as the drawing begins to enter the viewport:
 * any part of it, counted from 24px below the viewport's bottom edge, so a
 * fast scroll never arrives at an empty or half-drawn drawing.
 */
const ROOT_MARGIN = '0px 0px 24px 0px'

// Whether the visitor has scrolled, pressed or typed since the page started.
// Until then any scroll is the browser's own (a reload restoring its position,
// a link to #section, which the browser may follow before or after hydration),
// and a drawing it brings on screen is shown complete rather than drawn in.
const INPUT = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const
let visitorMoved = false
let listening = false

function listenForVisitor() {
  if (listening) return
  listening = true
  const mark = () => {
    visitorMoved = true
    for (const type of INPUT) window.removeEventListener(type, mark, true)
  }
  for (const type of INPUT) window.addEventListener(type, mark, { capture: true, passive: true })
}

export function useEntrance(outer: RefObject<Element | null>, box: RefObject<HTMLElement | null>) {
  const [mode, setMode] = useState<EntranceMode>(() => (typeof window === 'undefined' ? 'static' : 'pending'))
  // False on the server too, so the server's drawing carries JS_PENDING
  const [ready, setReady] = useState(false)
  const [reduced, setReduced] = useState(false)
  const controls = useAnimationControls()
  const started = useRef(false)
  /** Call when the drawing is laid out again for a new width */
  const relayout = useCallback(() => {
    if (started.current) setMode((m) => (m === 'armed' ? 'shown' : m))
  }, [])

  // Before the first paint after hydration, so the hand-over from the server's
  // drawing never shows an extra frame
  useLayoutEffect(() => {
    listenForVisitor()
    const el = box.current
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setReduced(rm)
    setReady(true)
    if (!el || rm || failsafeFired(el)) {
      setMode('static')
      return
    }
    // Already on screen at hydration (a reload part-way down, a link to the
    // section): appear at once instead of drawing in from blank
    const r = el.getBoundingClientRect()
    setMode(r.top < window.innerHeight && r.bottom > 0 ? 'static' : 'armed')
  }, [box])

  // Started straight from the observer: re-rendering several hundred animated
  // elements first would hold the entrance back by a render or two
  useEffect(() => {
    const el = outer.current
    if (mode !== 'armed' || !el) return
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return
        io.disconnect()
        started.current = true
        // The browser's own scroll: the final state at once (a zero-length
        // transition replaces every element's own, delays included)
        void controls.start('show', visitorMoved ? undefined : { duration: 0 })
      },
      { rootMargin: ROOT_MARGIN },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [mode, outer, controls])

  return { mode, ready, reduced, controls, relayout }
}
