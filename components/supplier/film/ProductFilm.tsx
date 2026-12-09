'use client'

import { useMotionValueEvent, useScroll } from 'motion/react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import film from '@/content/film.generated.json'
import { site } from '@/content/site'
import { focusAt, nearest, shotAt, stopAt } from '@/lib/film'
import { useReducedMotion } from '@/lib/useReducedMotion'
import css from './film.module.css'
import { TIMELINE } from './timeline'

const P = site.supplier.products
const F = P.film

const NAV_H = 72
/** The kept source frames, in order (scripts/build-film.mjs) */
const KEPT: readonly number[] = film.frames
/** The frame width to load: 960 where the stage is at most this many device pixels wide, else 1600 */
const SMALL_UP_TO = 1100
/** Frames fetched at once */
const PARALLEL = 6
/** Frames start loading when the film is within this distance of the viewport */
const LOAD_MARGIN = '120% 0px'

type Point = { product: 'edge' | 'ai'; n: number; name: string; does: string; result: string }
const POINTS: Point[] = [
  ...P.edge.items.map((it, i) => ({ product: 'edge' as const, n: i + 1, ...it })),
  ...P.ai.items.map((it, i) => ({ product: 'ai' as const, n: P.edge.items.length + i + 1, ...it })),
]
const TOTAL = String(POINTS.length).padStart(2, '0')
const PRODUCTS = [
  { key: 'edge' as const, kind: P.edge.kind, title: P.edge.title },
  { key: 'ai' as const, kind: P.ai.kind, title: P.ai.title },
]

const src = (width: number, n: number) => `${F.path}/${width}/f${String(n).padStart(3, '0')}.webp`
/** The still for each point with reduced motion: the middle of its hold */
const STILL = F.holds.map(([a, b]) => nearest(KEPT, (a + b) / 2))

/** Load order: each point's still first, then the rest coarse to fine, so a fast scroll always has a near frame */
function loadOrder(reduced: boolean): number[] {
  const out = new Set<number>(STILL)
  if (reduced) return [...out]
  for (const stride of [8, 4, 2, 1]) KEPT.forEach((n, i) => i % stride === 0 && out.add(n))
  return [...out]
}

type State = 'before' | 'on' | 'past'
const stateOf = (i: number, active: number): State => (i === active ? 'on' : i < active ? 'past' : 'before')

/**
 * Supplier 03 / Products as a scroll film (founder: "this video scroll part
 * will replace" the two columns). The founder's frames play as the page
 * scrolls, drawn on a canvas under a sticky stage from the nav line to the
 * foot of the screen: four holds on the factory floor for Utopian Edge's four
 * points, a cut, then five in the office for Utopian AI's five agents. During
 * a hold the camera barely moves; between holds it moves, and the point set
 * on the film changes as it lands.
 *
 * The two hard cuts (factory to office, desk to team) dissolve; everywhere
 * else the nearest frame is drawn alone. With reduced motion the stage shows each point's still, switched
 * without the camera moves. Without JavaScript, and on screens under 30rem
 * tall, the two columns stand instead (Products.tsx).
 */
export function ProductFilm() {
  const track = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const poster = useRef<HTMLImageElement>(null)
  const head = useRef<HTMLDivElement>(null)
  const points = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const [active, setActive] = useState(0)

  // Everything the scroll handler and the loader share, outside React state
  const live = useRef({
    t: 0,
    active: 0,
    reduced: false,
    width: 0,
    raf: 0,
    /** Fetched and decoded frames */
    images: new Map<number, HTMLImageElement>(),
  })

  const { scrollYProgress } = useScroll({ target: track, offset: [`start ${NAV_H}px`, 'end end'] })

  const draw = () => {
    const L = live.current
    L.raf = 0
    const c = canvas.current
    // opaque: the browser need not blend the canvas over what is beneath it
    const ctx = c?.getContext('2d', { alpha: false })
    if (!c || !ctx || !L.width) return
    const { a, b, mix } = L.reduced ? { a: STILL[L.active], b: 0, mix: 0 } : shotAt(TIMELINE, KEPT, L.t)
    const A = loadedNear(a)
    if (!A) return
    const B = mix > 0.01 ? L.images.get(b) : undefined
    const fx = L.reduced ? F.focus[L.active] : focusAt(TIMELINE, F.focus, L.t)
    // object-fit: cover, with the scene's focus across and centred down
    const s = Math.max(c.width / A.width, c.height / A.height)
    const w = A.width * s
    const h = A.height * s
    const x = (c.width - w) * fx
    const y = (c.height - h) / 2
    ctx.globalAlpha = 1
    ctx.drawImage(A, x, y, w, h)
    if (B && B !== A) {
      ctx.globalAlpha = mix
      ctx.drawImage(B, x, y, w, h)
    }
    // the canvas now covers the first frame's image, which need not be composited any more
    if (poster.current) poster.current.style.visibility = 'hidden'
  }

  /** The loaded frame nearest to kept frame n, searching outward */
  const loadedNear = (n: number) => {
    const { images } = live.current
    const at = images.get(n)
    if (at) return at
    const i = KEPT.indexOf(n)
    for (let d = 1; d < KEPT.length; d++) {
      const lo = images.get(KEPT[i - d])
      if (lo) return lo
      const hi = images.get(KEPT[i + d])
      if (hi) return hi
    }
    return undefined
  }

  const schedule = () => {
    if (!live.current.raf) live.current.raf = requestAnimationFrame(draw)
  }

  const update = (p: number) => {
    const L = live.current
    L.t = p * TIMELINE.length
    const next = stopAt(TIMELINE, L.t, L.active)
    if (next !== L.active) {
      L.active = next
      setActive(next)
    }
    schedule()
  }

  useMotionValueEvent(scrollYProgress, 'change', update)

  useEffect(() => {
    live.current.reduced = reduced
    update(scrollYProgress.get())
  }, [reduced])

  // The canvas matches the stage in device pixels (at most 2x)
  useEffect(() => {
    const c = canvas.current
    if (!c) return
    const ro = new ResizeObserver(() => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      c.width = Math.round(c.clientWidth * dpr)
      c.height = Math.round(c.clientHeight * dpr)
      live.current.width = c.width
      schedule()
    })
    ro.observe(c)
    return () => {
      ro.disconnect()
      cancelAnimationFrame(live.current.raf)
      live.current.raf = 0
    }
  }, [])

  // Frames load once the film is near, each still first, a few at a time
  useEffect(() => {
    const el = track.current
    if (!el) return
    let stopped = false
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return
        io.disconnect()
        const L = live.current
        const width = L.width > SMALL_UP_TO ? film.widths[film.widths.length - 1] : film.widths[0]
        const queue = loadOrder(reduced).filter((n) => !L.images.has(n))
        const worker = async () => {
          for (let n = queue.shift(); n !== undefined && !stopped; n = queue.shift()) {
            const img = new Image()
            img.decoding = 'async'
            img.src = src(width, n)
            try {
              await img.decode()
            } catch {
              continue
            }
            if (stopped) return
            L.images.set(n, img)
            schedule()
          }
        }
        for (let k = 0; k < PARALLEL; k++) void worker()
      },
      { rootMargin: LOAD_MARGIN },
    )
    io.observe(el)
    return () => {
      stopped = true
      io.disconnect()
    }
  }, [reduced])

  // Each point is set on the foot of the shared cell, so every one ends in the corner. The heading rides on
  // the active point's top (a transform, measured), so it stays just above it as the points change length.
  useLayoutEffect(() => {
    const box = points.current
    const h = head.current
    if (!box || !h) return
    const place = () => {
      const layer = box.children[active] as HTMLElement | undefined
      if (layer) h.style.transform = `translateY(${box.clientHeight - layer.offsetHeight}px)`
    }
    place()
    const ro = new ResizeObserver(place)
    ro.observe(box)
    return () => ro.disconnect()
  }, [active])

  const product = POINTS[active].product

  return (
    <div ref={track} className="relative" style={{ height: `calc(${TIMELINE.length}vh + 100svh - ${NAV_H}px)` }}>
      <div data-surface="dark" className="sticky top-(--nav-h) h-[calc(100svh-var(--nav-h))] overflow-hidden bg-blue-night">
        {/* The first frame, until the canvas has one (decorative: the copy carries the content) */}
        <img
          ref={poster}
          aria-hidden
          alt=""
          src={src(film.widths[film.widths.length - 1], KEPT[0])}
          srcSet={film.widths.map((w) => `${src(w, KEPT[0])} ${w}w`).join(', ')}
          sizes="100vw"
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: `${F.focus[0] * 100}% 50%` }}
        />
        <canvas ref={canvas} aria-hidden className="absolute inset-0 h-full w-full" />

        {/* For screen readers: the two products in order, each heading over its points (the copy below is visual) */}
        <div className="sr-only">
          {PRODUCTS.map((p) => (
            <div key={p.key}>
              <p>{p.kind}</p>
              <h2>{p.title}</h2>
              <ol>
                {POINTS.filter((pt) => pt.product === p.key).map((pt) => (
                  <li key={pt.name}>
                    {pt.name}. {pt.does} {pt.result}
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>

        {/* A faint night blue along the foot, under the copy (founder: 80% lighter, only above the lower margin) */}
        <div aria-hidden className={css.shade} />

        {/*
          The copy, set straight on the film in the bottom-right corner (founder: like the reference, no card; a
          narrow column): the product's line as the heading, then the point as one paragraph with its name run
          in, and its number at the end. The headings share one cell and the points another, each layer on the
          cell's foot.
        */}
        <div aria-hidden className={css.copy}>
          <div ref={head} className={`grid ${css.head}`}>
            {PRODUCTS.map((p) => (
              <p key={p.key} className={`text-balance ${css.layer} ${css.heading}`} data-state={p.key === product ? 'on' : p.key === 'edge' ? 'past' : 'before'}>
                {p.title}
              </p>
            ))}
          </div>
          <div ref={points} className={`mt-4 grid md:mt-5 ${css.points}`}>
            {POINTS.map((pt, i) => (
              <div key={pt.name} className={css.layer} data-state={stateOf(i, active)}>
                <p className={`text-pretty ${css.point}`}>
                  <span className="font-medium">{pt.name}.</span> {pt.does} {pt.result}
                </p>
                <p className="t-numeral mt-4 md:mt-5">
                  {String(pt.n).padStart(2, '0')} / {TOTAL}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
