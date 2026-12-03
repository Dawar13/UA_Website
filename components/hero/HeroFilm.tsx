'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { useReducedMotion } from '@/lib/useReducedMotion'

/**
 * Length of the cross-dissolve from one clip into the next, ms. The next clip starts
 * this long before the current one ends, so the two overlap and the frame never holds.
 */
export const HERO_FADE_MS = 1500
/** The incoming clip settles from this scale to 1 while it dissolves in */
const SCALE_IN = 1.03
/** Incoming opacity: symmetric and soft */
const EASE_APPEAR = 'cubic-bezier(0.45, 0, 0.55, 1)'
/** Incoming scale: settles slightly behind the opacity, starts and ends at rest */
const EASE_SETTLE = 'cubic-bezier(0.3, 0, 0.3, 1)'
/** HTMLMediaElement.HAVE_FUTURE_DATA: enough is buffered to start without stalling */
const CAN_PLAY = 3

export type Clip = { src: string; objectPosition: string }

/**
 * The hero films (CLAUDE.md 6.1), played in order and looped, each dissolving into
 * the next. Underneath sits the first clip's first frame as a server-rendered
 * picture: it is the LCP element, it shows until the first clip is actually
 * playing (then the video covers it exactly), and it is all that is shown with
 * reduced motion, with the browser's data saver on, or without JavaScript.
 *
 * Bandwidth: every video is `preload="none"`. The first starts loading on
 * hydration; each following clip only once the one before it is playing, so
 * nothing competes with the first. The films pause while the hero is off screen
 * or the tab is hidden. Muted and inline, so autoplay is allowed everywhere; if a
 * browser still refuses, the poster simply stays.
 *
 * Only transform and opacity animate (Web Animations API), on at most two clips.
 */
export function HeroFilm({ clips, poster }: { clips: Clip[]; poster: ReactNode }) {
  const reduced = useReducedMotion()
  const root = useRef<HTMLDivElement>(null)
  const videos = useRef<(HTMLVideoElement | null)[]>([])

  useEffect(() => {
    const host = root.current
    // Read the preference directly too: on the hydration pass the hook still reports the server value.
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true
    const vids = videos.current.filter((v): v is HTMLVideoElement => v !== null)
    if (reduced || prefersReduced || saveData || !host || !vids.length) return

    const n = vids.length
    let current = 0
    let started = false
    let fading = false
    let showing = true
    let raf = 0
    const anims = new Set<Animation>()

    vids.forEach((v) => {
      v.muted = true
      v.defaultMuted = true
      v.playsInline = true
    })

    const play = (v: HTMLVideoElement) => {
      v.play().catch(() => {
        // Autoplay refused: the poster or the last frame simply stays
      })
    }
    /** Start buffering clip i (once) */
    const warm = (i: number) => {
      const v = vids[i % n]
      if (v.preload !== 'auto') {
        v.preload = 'auto'
        v.load()
      }
    }
    const whenPlaying = (v: HTMLVideoElement, then: () => void) => {
      if (!v.paused && v.readyState >= CAN_PLAY) then()
      else v.addEventListener('playing', then, { once: true })
    }

    // The first clip: reveal it the moment it is actually playing (the poster beneath is
    // its own first frame, so the hand-over is invisible), then let the next one buffer.
    const first = vids[0]
    first.style.opacity = '0'
    first.style.zIndex = '1'
    warm(0)
    whenPlaying(first, () => {
      first.style.opacity = '1'
      started = true
      if (n > 1) warm(1)
    })
    if (showing && document.visibilityState === 'visible') play(first)

    const dissolve = (next: number) => {
      fading = true
      const out = vids[current]
      const inc = vids[next]
      inc.currentTime = 0
      play(inc)
      whenPlaying(inc, () => {
        inc.style.zIndex = '2'
        out.style.zIndex = '1'
        inc.style.opacity = '1'
        inc.style.transform = 'scale(1)'
        // The outgoing clip keeps running (or holds its last frame) beneath, fully opaque,
        // so the dissolve never dips toward the background colour halfway through.
        const fade = inc.animate([{ opacity: 0 }, { opacity: 1 }], { duration: HERO_FADE_MS, easing: EASE_APPEAR })
        const settle = inc.animate([{ transform: `scale(${SCALE_IN})` }, { transform: 'scale(1)' }], {
          duration: HERO_FADE_MS,
          easing: EASE_SETTLE,
        })
        anims.add(fade)
        anims.add(settle)
        fade.finished
          .then(() => {
            anims.delete(fade)
            anims.delete(settle)
            out.pause()
            out.style.opacity = '0'
            out.style.zIndex = '0'
            out.currentTime = 0
            inc.style.zIndex = '1'
            current = next
            fading = false
            if (n > 2) warm(next + 1)
          })
          .catch(() => {
            // cancelled on unmount
          })
      })
    }

    // Watch the playhead once a frame: start the next clip a dissolve's length before
    // this one ends. It is started with play(), not left to `preload`: phone browsers
    // cap preload at metadata (always on cellular and on low-end devices), so a clip
    // that is only preloaded never buffers and the first film would stop for good.
    // dissolve() fades the next clip in once it is actually playing; on a slow network
    // the current clip holds its last frame until then.
    const tick = () => {
      raf = requestAnimationFrame(tick)
      if (!started || fading || !showing || n < 2) return
      const v = vids[current]
      const lead = HERO_FADE_MS / 1000
      const nearEnd = v.ended || (v.duration > 0 && v.currentTime >= v.duration - lead)
      if (nearEnd) dissolve((current + 1) % n)
    }
    raf = requestAnimationFrame(tick)

    // Pause while the hero is off screen or the tab is hidden; carry on where it left off.
    const sync = () => {
      const now = onScreen && document.visibilityState === 'visible'
      if (now === showing) return
      showing = now
      const live = fading ? [vids[current], vids[(current + 1) % n]] : [vids[current]]
      live.forEach((v) => (showing ? !v.ended && play(v) : v.pause()))
      anims.forEach((a) => (showing ? a.play() : a.pause()))
    }
    let onScreen = true
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting
      sync()
    })
    io.observe(host)
    document.addEventListener('visibilitychange', sync)

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      document.removeEventListener('visibilitychange', sync)
      anims.forEach((a) => a.cancel())
      anims.clear()
      // Back to the server-rendered state: the poster, every clip hidden and stopped.
      vids.forEach((v) => {
        v.pause()
        v.style.opacity = '0'
        v.style.zIndex = '0'
        v.style.transform = ''
      })
    }
  }, [reduced])

  return (
    // Phones (founder: the films needed adjusting there): a 16:9 film filling a portrait
    // screen keeps only about 29% of its width, magnified. Below 768px the films run from
    // the nav line to the middle of the nameplate instead (whose solid plate covers the
    // rest), which shows about 37% of each scene and enlarges it a quarter less. From
    // 768px they fill the hero.
    <div
      ref={root}
      className="absolute inset-x-0 top-[var(--nav-h)] bottom-24 isolate overflow-hidden md:inset-0"
    >
      {poster}
      {clips.map((c, i) => (
        <video
          key={c.src}
          ref={(el) => {
            videos.current[i] = el
          }}
          src={c.src}
          muted
          playsInline
          preload="none"
          disablePictureInPicture
          disableRemotePlayback
          aria-hidden
          tabIndex={-1}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover select-none"
          style={{ objectPosition: c.objectPosition, transformOrigin: c.objectPosition, opacity: 0, zIndex: 0 }}
        />
      ))}
    </div>
  )
}
