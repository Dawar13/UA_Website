'use client'

import { useMotionValueEvent, useScroll } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Chamfer } from '@/components/Chamfer'
import film from '@/content/film.generated.json'
import { site } from '@/content/site'
import { focusAt, nearest, shotAt, stopAt, stopFill } from '@/lib/film'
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
  { key: 'edge' as const, kind: P.edge.kind, title: P.edge.title, count: P.edge.items.length },
  { key: 'ai' as const, kind: P.ai.kind, title: P.ai.title, count: P.ai.items.length },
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
 * a hold the camera barely moves; between holds it moves, and the card's
 * point changes as it lands.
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
  const fills = useRef<(HTMLSpanElement | null)[]>([])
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
    fills.current.forEach((el, i) => {
      if (!el) return
      const k = L.reduced ? (i <= L.active ? 1 : 0) : stopFill(TIMELINE, i, L.t)
      el.style.transform = `scaleX(${k})`
    })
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

  const product = POINTS[active].product

  return (
    <div ref={track} className="relative" style={{ height: `calc(${TIMELINE.length}vh + 100svh - ${NAV_H}px)` }}>
      <div data-surface="dark" className="sticky top-(--nav-h) h-[calc(100svh-var(--nav-h))] overflow-hidden bg-blue-night">
        {/* The first frame, until the canvas has one (decorative: the card carries the content) */}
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

        {/* For screen readers: the two products in order, each heading over its points (the card below is visual) */}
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

        {/*
          The card: bottom-left on the content edge, 48px above the frame's bottom line, as the hero's nameplate.
          Every layer shares its cell, so the card keeps one size: the longest point sets it, and a shorter one
          leaves its space above the progress line at the foot.
        */}
        <div aria-hidden className="absolute bottom-(--content-x) left-(--margin) right-(--margin) md:bottom-[calc(var(--margin)+48px)] md:left-(--content-x) md:right-auto md:w-[28rem] xl:w-[30rem]">
          <Chamfer size="m" className="bg-blue-night px-(--gutter) pb-5 pt-5 text-on-dark md:pb-7 md:pl-8 md:pr-10 md:pt-7">
            {/* Which product, then its line */}
            <div className="grid">
              {PRODUCTS.map((p) => (
                <p key={p.key} className={`t-label text-on-dark-muted ${css.layer}`} data-state={p.key === product ? 'on' : p.key === 'edge' ? 'past' : 'before'}>
                  {p.kind}
                </p>
              ))}
            </div>
            <div className="mt-2 grid">
              {PRODUCTS.map((p) => (
                <p key={p.key} className={`t-title text-balance ${css.layer}`} data-state={p.key === product ? 'on' : p.key === 'edge' ? 'past' : 'before'}>
                  {p.title}
                </p>
              ))}
            </div>

            {/* The point: one paragraph, its name run in */}
            <div className="mt-4 grid border-t border-line-on-dark pt-4 md:mt-5 md:pt-5">
              {POINTS.map((pt, i) => (
                <p key={pt.name} className={`text-pretty ${css.layer} ${css.point}`} data-state={stateOf(i, active)}>
                  <span className="font-medium text-on-dark">{pt.name}.</span>{' '}
                  <span className="text-on-dark-muted">{pt.does}</span> <span className="text-on-dark">{pt.result}</span>
                </p>
              ))}
            </div>

            {/* Progress: one hairline per point, Edge's four and AI's five, each filling through its share of the
                scroll; the point's number at the end */}
            <div className="mt-5 flex items-center gap-3 md:mt-6">
              {PRODUCTS.map((p, g) => (
                <div key={p.key} className="flex gap-1" style={{ flex: p.count }}>
                  {Array.from({ length: p.count }, (_, k) => {
                    const i = g === 0 ? k : P.edge.items.length + k
                    return (
                      <span key={k} className="relative h-px flex-1 bg-line-on-dark">
                        <span
                          ref={(el) => {
                            fills.current[i] = el
                          }}
                          className="absolute inset-0 origin-left bg-on-dark"
                          style={{ transform: 'scaleX(0)' }}
                        />
                      </span>
                    )
                  })}
                </div>
              ))}
              <p className="t-numeral ml-2 grid shrink-0 text-on-dark-muted">
                {POINTS.map((pt, i) => (
                  <span key={pt.name} className={css.layer} data-state={stateOf(i, active)}>
                    <span className="text-on-dark">{String(pt.n).padStart(2, '0')}</span> / {TOTAL}
                  </span>
                ))}
              </p>
            </div>
          </Chamfer>
        </div>
      </div>
    </div>
  )
}
