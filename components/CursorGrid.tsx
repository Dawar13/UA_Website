'use client'

import { useEffect, useRef, type CSSProperties } from 'react'
import { site } from '@/content/site'
import { usePointerFine } from '@/lib/usePointerFine'
import { useReducedMotion } from '@/lib/useReducedMotion'

/** Grid pitch of the local grid, px */
const GRID = 64
/** Radius of the visible patch of grid around the pointer, px */
const RADIUS = 240
/** Fade in on pointer enter and out on pointer leave, ms */
const APPEAR_MS = 120
const DISAPPEAR_MS = 300
/** Offset of the optional coordinate readout from the pointer, px */
const READOUT_OFFSET = 14
/**
 * Each crosshair axis is a pair of fine parallel lines, this far either side of
 * the pointer. The pairs cross in a 7px square (pixels -3..+3), which is exactly
 * where the hollow marker square sits.
 */
const PAIR_OFFSET = 3

const LINE = 'rgb(255 255 255 / 0.3)'
const GRID_LINE = 'rgb(255 255 255 / 0.14)'

type Props = {
  /** Show a mono readout such as "X 0412  Y 0288" beside the pointer */
  showCoordinates?: boolean
  className?: string
}

/**
 * Pointer grid effect (CLAUDE.md section 7), mounted in the hero and the footer.
 * Fills its parent section, which it listens on (the overlay itself ignores the
 * pointer). Two pairs of fine 1px lines, one vertical and one horizontal, 6px
 * apart, cross at the pointer (founder's choice over single lines); a 7px
 * hollow square marks the crossing, and a 64px grid aligned to the section's
 * top-left corner shows through a 240px radial mask around it.
 *
 * Every move is a transform: the pointer position is written to --mx / --my in
 * requestAnimationFrame, the lines translate along one axis each, and the grid
 * patch is a masked window that translates with the pointer while the grid
 * inside it translates back, so the mask never repaints and the grid never
 * leaves the section's own coordinates. No React state changes per move.
 *
 * Off for coarse pointers (touch) and for reduced motion: renders nothing.
 */
export function CursorGrid({ showCoordinates = false, className = '' }: Props) {
  const fine = usePointerFine()
  const reduced = useReducedMotion()
  const enabled = fine && !reduced

  const root = useRef<HTMLDivElement>(null)
  const readout = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = root.current
    const host = el?.parentElement
    if (!enabled || !el || !host) return

    const { x: xLabel, y: yLabel } = site.hero.cursorGrid
    const pad = (n: number) => String(Math.max(0, n)).padStart(4, '0')

    let clientX = 0
    let clientY = 0
    let inside = false
    let frame = 0

    const write = () => {
      frame = 0
      const r = host.getBoundingClientRect()
      const x = Math.round(clientX - r.left)
      const y = Math.round(clientY - r.top)
      el.style.setProperty('--mx', `${x}px`)
      el.style.setProperty('--my', `${y}px`)
      if (readout.current) readout.current.textContent = `${xLabel} ${pad(x)}  ${yLabel} ${pad(y)}`
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(write)
    }
    const show = (visible: boolean) => {
      inside = visible
      el.style.transitionDuration = `${visible ? APPEAR_MS : DISAPPEAR_MS}ms`
      el.style.opacity = visible ? '1' : '0'
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      clientX = e.clientX
      clientY = e.clientY
      schedule()
      // The page can load with the pointer already over the section: show on the first move.
      if (!inside) show(true)
    }
    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      clientX = e.clientX
      clientY = e.clientY
      write()
      show(true)
    }
    const onLeave = () => show(false)
    // The section moves under a still pointer while the page scrolls.
    const onScroll = () => {
      if (inside) schedule()
    }

    // The grid inside the masked window must cover the whole section. The observer
    // reports once on observe, after the browser's own layout, so reading the size
    // there is free; reading it here would force a layout in the middle of hydration.
    const size = () => {
      // Both reads before either write, so the second read never forces a fresh layout
      const w = host.clientWidth
      const h = host.clientHeight
      el.style.setProperty('--sw', `${w}px`)
      el.style.setProperty('--sh', `${h}px`)
    }
    const ro = new ResizeObserver(size)
    ro.observe(host)

    host.addEventListener('pointerenter', onEnter)
    host.addEventListener('pointermove', onMove)
    host.addEventListener('pointerleave', onLeave)
    window.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      cancelAnimationFrame(frame)
      ro.disconnect()
      host.removeEventListener('pointerenter', onEnter)
      host.removeEventListener('pointermove', onMove)
      host.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('scroll', onScroll)
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <div
      ref={root}
      aria-hidden
      className={`pointer-events-none absolute inset-0 overflow-hidden opacity-0 transition-opacity ease-out ${className}`}
      style={{ '--mx': '-999px', '--my': '-999px' } as CSSProperties}
    >
      {/* Local grid: a masked window centred on the pointer; the grid inside is pinned to the section's top-left */}
      <div
        className="absolute left-0 top-0 overflow-hidden"
        style={{
          width: RADIUS * 2,
          height: RADIUS * 2,
          transform: `translate3d(calc(var(--mx) - ${RADIUS}px), calc(var(--my) - ${RADIUS}px), 0)`,
          maskImage: `radial-gradient(circle ${RADIUS}px at ${RADIUS}px ${RADIUS}px, #000 0%, transparent 100%)`,
          WebkitMaskImage: `radial-gradient(circle ${RADIUS}px at ${RADIUS}px ${RADIUS}px, #000 0%, transparent 100%)`,
          willChange: 'transform',
        }}
      >
        <div
          className="absolute left-0 top-0"
          style={{
            width: 'var(--sw)',
            height: 'var(--sh)',
            transform: `translate3d(calc(${RADIUS}px - var(--mx)), calc(${RADIUS}px - var(--my)), 0)`,
            backgroundImage: [
              `repeating-linear-gradient(to right, ${GRID_LINE} 0 1px, transparent 1px ${GRID}px)`,
              `repeating-linear-gradient(to bottom, ${GRID_LINE} 0 1px, transparent 1px ${GRID}px)`,
            ].join(', '),
            willChange: 'transform',
          }}
        />
      </div>

      {/* Crosshair: a vertical and a horizontal pair of 1px lines spanning the section,
          drawn as the two borders of one 7px-wide strip per axis */}
      <div
        className="absolute left-0 top-0 h-full"
        style={{
          width: PAIR_OFFSET * 2 + 1,
          borderLeft: `1px solid ${LINE}`,
          borderRight: `1px solid ${LINE}`,
          transform: `translate3d(calc(var(--mx) - ${PAIR_OFFSET}px), 0, 0)`,
          willChange: 'transform',
        }}
      />
      <div
        className="absolute left-0 top-0 w-full"
        style={{
          height: PAIR_OFFSET * 2 + 1,
          borderTop: `1px solid ${LINE}`,
          borderBottom: `1px solid ${LINE}`,
          transform: `translate3d(0, calc(var(--my) - ${PAIR_OFFSET}px), 0)`,
          willChange: 'transform',
        }}
      />

      {/* 7px hollow square on the crossing: its edges sit exactly on the two pairs (pixels x-3..x+3) */}
      <div
        className="absolute left-0 top-0 size-[7px] border border-white"
        style={{ transform: 'translate3d(calc(var(--mx) - 3px), calc(var(--my) - 3px), 0)', willChange: 'transform' }}
      />

      {showCoordinates ? (
        <span
          ref={readout}
          className="t-micro absolute left-0 top-0 whitespace-pre text-white/70"
          style={{
            transform: `translate3d(calc(var(--mx) + ${READOUT_OFFSET}px), calc(var(--my) + ${READOUT_OFFSET}px), 0)`,
            willChange: 'transform',
          }}
        />
      ) : null}
    </div>
  )
}
