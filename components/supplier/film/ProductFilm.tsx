'use client'

import { useMotionValueEvent, useScroll } from 'motion/react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import film from '@/content/film.generated.json'
import { site } from '@/content/site'
import { focusAt, nearest, shotAt, stopAt, type Hold, type Timeline } from '@/lib/film'
import { useReducedMotion } from '@/lib/useReducedMotion'
import css from './film.module.css'
import { PORTRAIT_QUERY, PORTRAIT_TIMELINE, TIMELINE } from './timeline'

const P = site.supplier.products
const F = P.film

const NAV_H = 72

/**
 * The two cuts of the film (scripts/build-film.mjs): landscape, and portrait wherever the
 * screen is in portrait, where the landscape frames would be cropped to a third of their
 * width and enlarged. Each has its own kept frames, holds and timeline; the timelines land
 * on every point at the same scroll.
 */
type Cut = {
  key: 'landscape' | 'portrait'
  /** public/media/products/<dir>/<width>/ */
  dir: string
  widths: readonly number[]
  /** Frame height over width */
  aspect: number
  /** The kept source frames, in order */
  kept: readonly number[]
  timeline: Timeline
  /** Each hold's horizontal focus, where the stage crops the sides */
  focus?: readonly number[]
  /** The still for each point with reduced motion: the middle of its hold */
  still: readonly number[]
}
const cut = (key: Cut['key'], holds: readonly Hold[], timeline: Timeline, focus?: readonly number[]): Cut => {
  const { dir, widths, aspect, frames } = film[key]
  return { key, dir, widths, aspect, kept: frames, timeline, focus, still: holds.map(([a, b]) => nearest(frames, (a + b) / 2)) }
}
const CUTS = {
  landscape: cut('landscape', F.holds, TIMELINE, F.focus),
  portrait: cut('portrait', F.portrait.holds, PORTRAIT_TIMELINE),
}
/** A frame size serves a stage that needs up to this much more than its width (as 960 served 1100 before) */
const STRETCH = 1.15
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

const src = (c: Cut, width: number, n: number) =>
  `${[F.path, c.dir, width].filter(Boolean).join('/')}/f${String(n).padStart(3, '0')}.webp`
const srcSet = (c: Cut) => c.widths.map((w) => `${src(c, w, c.kept[0])} ${w}w`).join(', ')

/**
 * The frame width to load for a stage of w by h device pixels: the smallest that covers
 * it (object-fit: cover) within STRETCH, else the largest.
 */
function widthFor(c: Cut, w: number, h: number): number {
  const need = Math.max(w, h / c.aspect)
  return c.widths.find((x) => x * STRETCH >= need) ?? c.widths[c.widths.length - 1]
}

/** Load order: each point's still first, then the rest coarse to fine, so a fast scroll always has a near frame */
function loadOrder(c: Cut, reduced: boolean): number[] {
  const out = new Set<number>(c.still)
  if (reduced) return [...out]
  for (const stride of [8, 4, 2, 1]) c.kept.forEach((n, i) => i % stride === 0 && out.add(n))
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
    /** The canvas, in device pixels */
    width: 0,
    height: 0,
    raf: 0,
    /** The cut drawn: portrait where the screen is in portrait */
    cut: CUTS.landscape,
    /** The film is near enough to fetch frames */
    near: false,
    /** The fetch under way, for one cut; replaced when the cut changes */
    run: undefined as { cut: Cut } | undefined,
    stopped: false,
    /** Fetched and decoded frames, per cut */
    images: { landscape: new Map<number, HTMLImageElement>(), portrait: new Map<number, HTMLImageElement>() },
  })

  const { scrollYProgress } = useScroll({ target: track, offset: [`start ${NAV_H}px`, 'end end'] })

  const draw = () => {
    const L = live.current
    L.raf = 0
    const c = canvas.current
    // opaque: the browser need not blend the canvas over what is beneath it
    const ctx = c?.getContext('2d', { alpha: false })
    if (!c || !ctx || !L.width) return
    const C = L.cut
    const { a, b, mix } = L.reduced ? { a: C.still[L.active], b: 0, mix: 0 } : shotAt(C.timeline, C.kept, L.t)
    const A = loadedNear(C, a)
    if (!A) return
    const B = mix > 0.01 ? L.images[C.key].get(b) : undefined
    const fx = !C.focus ? 0.5 : L.reduced ? C.focus[L.active] : focusAt(C.timeline, C.focus, L.t)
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

  /** The loaded frame of cut C nearest to its kept frame n, searching outward */
  const loadedNear = (C: Cut, n: number) => {
    const images = live.current.images[C.key]
    const at = images.get(n)
    if (at) return at
    const { kept } = C
    const i = kept.indexOf(n)
    for (let d = 1; d < kept.length; d++) {
      const lo = images.get(kept[i - d])
      if (lo) return lo
      const hi = images.get(kept[i + d])
      if (hi) return hi
    }
    return undefined
  }

  /**
   * Fetches the drawn cut's frames, each still first, then coarse to fine, a few at a time,
   * at the size the stage needs. Once per cut: turning the screen to the other cut leaves
   * the frames already fetched and goes on with the new cut's.
   */
  const load = () => {
    const L = live.current
    const C = L.cut
    if (!L.near || !L.width || L.run?.cut === C) return
    const run = { cut: C }
    L.run = run
    const width = widthFor(C, L.width, L.height)
    const images = L.images[C.key]
    const queue = loadOrder(C, L.reduced).filter((n) => !images.has(n))
    const worker = async () => {
      for (let n = queue.shift(); n !== undefined && L.run === run; n = queue.shift()) {
        const img = new Image()
        img.decoding = 'async'
        img.src = src(C, width, n)
        try {
          await img.decode()
        } catch {
          continue
        }
        if (L.stopped) return
        images.set(n, img)
        if (L.cut === C) schedule()
      }
    }
    for (let k = 0; k < PARALLEL; k++) void worker()
  }

  const schedule = () => {
    if (!live.current.raf) live.current.raf = requestAnimationFrame(draw)
  }

  const update = (p: number) => {
    const L = live.current
    L.t = p * L.cut.timeline.length
    const next = stopAt(L.cut.timeline, L.t, L.active)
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

  // The canvas matches the stage in device pixels (at most 2x); the cut follows the screen's orientation
  useEffect(() => {
    const c = canvas.current
    if (!c) return
    const portrait = window.matchMedia(PORTRAIT_QUERY)
    const ro = new ResizeObserver(() => {
      const L = live.current
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      c.width = Math.round(c.clientWidth * dpr)
      c.height = Math.round(c.clientHeight * dpr)
      L.width = c.width
      L.height = c.height
      L.cut = portrait.matches ? CUTS.portrait : CUTS.landscape
      load()
      schedule()
    })
    ro.observe(c)
    return () => {
      ro.disconnect()
      cancelAnimationFrame(live.current.raf)
      live.current.raf = 0
    }
  }, [])

  // Frames load once the film is near; with reduced motion only the stills. Unmounting stops the fetch.
  useEffect(() => {
    const el = track.current
    if (!el) return
    const L = live.current
    L.stopped = false
    L.run = undefined
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return
        io.disconnect()
        L.near = true
        load()
      },
      { rootMargin: LOAD_MARGIN },
    )
    io.observe(el)
    return () => {
      L.stopped = true
      L.run = undefined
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
        {/* The first frame of the cut the canvas will draw, until it has one (decorative: the copy carries the content) */}
        <picture>
          <source media={PORTRAIT_QUERY} srcSet={srcSet(CUTS.portrait)} sizes="100vw" />
          <img
            ref={poster}
            aria-hidden
            alt=""
            src={src(CUTS.landscape, CUTS.landscape.widths[CUTS.landscape.widths.length - 1], CUTS.landscape.kept[0])}
            srcSet={srcSet(CUTS.landscape)}
            sizes="100vw"
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover"
            style={{ objectPosition: `${F.focus[0] * 100}% 50%` }}
          />
        </picture>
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
          <div ref={points} className={`mt-3 grid md:mt-4 ${css.points}`}>
            {POINTS.map((pt, i) => (
              <div key={pt.name} className={css.layer} data-state={stateOf(i, active)}>
                <p className={`text-pretty ${css.point}`}>
                  <span className="font-bold">{pt.name}.</span> {pt.does} {pt.result}
                </p>
                <p className="t-numeral mt-3 font-semibold md:mt-4">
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
