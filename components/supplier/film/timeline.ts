import { site } from '@/content/site'
import { makeTimeline } from '@/lib/film'

const P = site.supplier.products

/**
 * Scroll, in vh, for each span of the Products film (CLAUDE.md 6.14): a hold
 * (one point, the camera at rest), the first and last holds (the film is
 * already on screen as the stage pins and as it leaves), a camera move, and a
 * hard cut, which plays as a dissolve.
 */
export const FILM_PACE = { hold: 40, end: 24, move: 40, cut: 16 }

export const TIMELINE = makeTimeline(P.film.holds, FILM_PACE)

/** The portrait cut's timeline, paced by the landscape cut's, so both land on every point at the same scroll */
export const PORTRAIT_TIMELINE = makeTimeline(P.film.portrait.holds, FILM_PACE, P.film.holds)

/** Where the portrait cut is drawn (the stage is then taller than it is wide, or nearly) */
export const PORTRAIT_QUERY = '(orientation: portrait)'

/** Where Utopian AI's first point starts, in vh of scroll: the nav's Products menu jumps there */
export const AI_AT = TIMELINE.starts[P.edge.items.length]

/** Where the film runs (film.module.css .film): with JavaScript, at least 30rem tall */
export const FILM_QUERY = '(min-height: 30rem)'
export const LIST_QUERY = 'not all and (min-height: 30rem)'
