'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useReducedMotion } from '@/lib/useReducedMotion'

/** How long each photograph holds fully visible before the next one dissolves in, ms
    (founder: slowed from 2000 so each photograph can be taken in) */
export const HERO_HOLD_MS = 3000
/** Length of the cross-dissolve between two photographs, ms (slowed from 1200 with the hold) */
export const HERO_FADE_MS = 1500

/** Incoming photograph starts this much larger and this blurred, and settles to 1.0 and sharp */
const SCALE_IN = 1.04
const BLUR_IN_PX = 10
/** While holding, the visible photograph drifts from 1.0 to 1.02. The drift carries on at the
    same rate through its fade-out, so it never stops or changes speed while it can be seen. */
const DRIFT_PER_MS = 0.02 / HERO_HOLD_MS
const DRIFT_END = 1 + DRIFT_PER_MS * (HERO_HOLD_MS + HERO_FADE_MS)

/** Scale and blur settle together and slightly behind the opacity, so the new photograph is
    first seen soft and resolves into focus as it becomes opaque. Starts and ends at rest. */
const EASE_SETTLE = 'cubic-bezier(0.3, 0, 0.3, 1)'
/** Incoming opacity: symmetric and soft */
const EASE_APPEAR = 'cubic-bezier(0.45, 0, 0.55, 1)'
/** Outgoing opacity: stays nearly opaque until the incoming one covers it, so the
    dissolve never dips toward the background colour halfway through */
const EASE_VANISH = 'cubic-bezier(0.5, 0, 0.75, 0)'

export type Slide = {
  /** Server-rendered <Picture>. Slide 0 is the LCP element and is in the initial HTML. */
  node: ReactNode
  /** Focal point, used as the transform origin so drift and settle centre on it */
  origin: string
}

/**
 * Hero photographs, stacked. Slide 0 is rendered on the server and shown with no
 * fade-in. Each following slide is mounted (and so fetched and decoded) during
 * the previous one's hold, never before, so nothing competes with the first image.
 *
 * Driven by the Web Animations API on transform, opacity and (for the dissolve
 * only) filter, all compositor properties. At most two slides animate at once:
 * the one holding or leaving, and the one arriving.
 *
 * Reduced motion: the first photograph only, still.
 */
export function HeroSlideshow({ slides }: { slides: Slide[] }) {
  const reduced = useReducedMotion()
  const [mounted, setMounted] = useState(1)
  const layers = useRef<(HTMLDivElement | null)[]>([])
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = root.current
    // Read the preference directly too: on the hydration pass the hook still reports the server value.
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced || prefersReduced || slides.length < 2 || !host) return

    const ac = new AbortController()
    const { signal } = ac
    const running = new Set<Animation>()

    const track = (a: Animation) => {
      running.add(a)
      a.finished.then(
        () => running.delete(a),
        () => running.delete(a),
      )
      return a
    }

    const sleep = (ms: number) =>
      new Promise<void>((resolve, reject) => {
        const t = window.setTimeout(resolve, ms)
        signal.addEventListener('abort', () => (window.clearTimeout(t), reject(signal.reason)), { once: true })
      })

    // Pause between photographs while the hero is off screen or the tab is hidden.
    let onScreen = true
    let waiter: (() => void) | null = null
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting
      ready()
    })
    io.observe(host)
    const ready = () => {
      if (waiter && onScreen && document.visibilityState === 'visible') {
        waiter()
        waiter = null
      }
    }
    document.addEventListener('visibilitychange', ready)
    const whenShowing = () =>
      new Promise<void>((resolve, reject) => {
        if (onScreen && document.visibilityState === 'visible') return resolve()
        waiter = resolve
        signal.addEventListener('abort', () => reject(signal.reason), { once: true })
      })

    // Mount slide i if needed, then wait until its image is fetched and decoded.
    const prepare = async (i: number) => {
      setMounted((m) => Math.max(m, i + 1))
      let img: HTMLImageElement | null = null
      while (!(img = layers.current[i]?.querySelector('img') ?? null)) {
        await new Promise((r) => requestAnimationFrame(r))
        if (signal.aborted) throw signal.reason
      }
      try {
        await img.decode()
      } catch {
        // decode() can reject for images that are still loading in some browsers; fall back to load
        if (!img.complete) await new Promise((r) => img!.addEventListener('load', r, { once: true }))
      }
    }

    // The visible photograph keeps drifting from 1.0 through its hold and fade-out.
    const drift = (el: HTMLElement) => {
      el.style.transform = `scale(${DRIFT_END})`
      track(
        el.animate([{ transform: 'scale(1)' }, { transform: `scale(${DRIFT_END})` }], {
          duration: HERO_HOLD_MS + HERO_FADE_MS,
          easing: 'linear',
        }),
      )
    }

    // Arriving: opacity 0 to 1, scale 1.04 to 1.0, blur 10px to 0, then straight into the drift.
    // One transform animation covers its whole life, so settle and drift hand over without a seam.
    const arrive = (el: HTMLElement) => {
      const life = HERO_FADE_MS + HERO_HOLD_MS + HERO_FADE_MS
      el.style.zIndex = '2'
      el.style.opacity = '1'
      el.style.transform = `scale(${DRIFT_END})`
      track(el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: HERO_FADE_MS, easing: EASE_APPEAR }))
      track(
        el.animate([{ filter: `blur(${BLUR_IN_PX}px)` }, { filter: 'blur(0px)' }], {
          duration: HERO_FADE_MS,
          easing: EASE_SETTLE,
        }),
      )
      track(
        el.animate(
          [
            { transform: `scale(${SCALE_IN})`, easing: EASE_SETTLE },
            { transform: 'scale(1)', offset: HERO_FADE_MS / life, easing: 'linear' },
            { transform: `scale(${DRIFT_END})` },
          ],
          { duration: life },
        ),
      )
    }

    // Leaving: opacity 1 to 0 beneath the arriving photograph; its drift carries on.
    const leave = (el: HTMLElement) => {
      el.style.zIndex = '1'
      el.style.opacity = '0'
      track(el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: HERO_FADE_MS, easing: EASE_VANISH }))
    }

    const rest = (el: HTMLElement) => {
      el.style.zIndex = '0'
    }

    const run = async () => {
      const n = slides.length
      let current = 0
      const first = layers.current[0]
      if (!first) return

      // Slide 0 is already on screen from the server HTML: start its drift at once,
      // but fetch nothing else until it has loaded.
      let holdStart = performance.now()
      drift(first)
      await prepare(0)

      for (;;) {
        const next = (current + 1) % n
        await prepare(next)
        await sleep(Math.max(0, HERO_HOLD_MS - (performance.now() - holdStart)))
        await whenShowing()

        const out = layers.current[current]
        const inc = layers.current[next]
        if (!out || !inc) return
        layers.current.forEach((el, i) => el && i !== current && i !== next && rest(el))
        leave(out)
        arrive(inc)
        await sleep(HERO_FADE_MS)
        current = next
        holdStart = performance.now()
      }
    }

    run().catch(() => {
      // aborted on unmount or when reduced motion is switched on
    })

    return () => {
      ac.abort()
      io.disconnect()
      document.removeEventListener('visibilitychange', ready)
      running.forEach((a) => a.cancel())
      running.clear()
      // Back to the server-rendered state: first photograph, still.
      layers.current.forEach((el, i) => {
        if (!el) return
        el.style.opacity = i === 0 ? '1' : '0'
        el.style.transform = ''
        el.style.zIndex = i === 0 ? '1' : '0'
      })
    }
  }, [reduced, slides.length])

  return (
    <div ref={root} className="absolute inset-0 isolate overflow-hidden">
      {slides.map((slide, i) => (
        <div
          key={i}
          ref={(el) => {
            layers.current[i] = el
          }}
          className="absolute inset-0"
          style={{ opacity: i === 0 ? 1 : 0, zIndex: i === 0 ? 1 : 0, transformOrigin: slide.origin }}
        >
          {i < mounted ? slide.node : null}
        </div>
      ))}
    </div>
  )
}
