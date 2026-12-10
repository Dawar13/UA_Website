// The pinned stages' scroll timeline, shared by the desktop stage (FlowStage)
// and the phone stage (FlowPhone): which step is active at a scroll progress,
// where the line's tip is, and where a tap on a step lands.

import { STEP_COUNT } from './parts'

/** A short hold at each end, so the first and last steps are not left at a touch */
export const DWELL = 0.03
/** The card's text travel, out up and in rising, in px */
export const TRAVEL = 12
/** The incoming card waits a beat so two cards are never legible at once */
export const ENTER_DELAY = 0.12

const LAST = STEP_COUNT - 1

const timeOf = (p: number) => Math.min(1, Math.max(0, (p - DWELL) / (1 - 2 * DWELL)))
/** Step i is active over the i-th equal share of the run */
export const indexFor = (p: number) => Math.min(LAST, Math.floor(timeOf(p) * STEP_COUNT))
/** The line's tip, in node pitches: it reaches node i as step i becomes active, and rests on the last */
export const fillFor = (p: number) => Math.min(LAST, timeOf(p) * STEP_COUNT) / LAST

/** Scrolls the page so the track's progress lands in the middle of step i's share */
export function scrollToStep(track: HTMLElement | null, i: number) {
  if (!track) return
  const top = track.getBoundingClientRect().top + window.scrollY
  const run = track.offsetHeight - window.innerHeight
  const p = i === 0 ? 0 : DWELL + ((i + 0.5) / STEP_COUNT) * (1 - 2 * DWELL)
  window.scrollTo({ top: top + run * p, behavior: 'smooth' })
}
