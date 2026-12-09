/**
 * The Supplier Products film's scroll timeline (CLAUDE.md 6.14). Pure, so it is
 * tested on its own (lib/film.test.ts).
 *
 * The film is a sequence of source frames with a hold for each point (the
 * camera at rest on one scene) and a camera move between holds. Scroll, in vh,
 * runs through them in order: each hold and each move gets a fixed share of
 * scroll, a hard cut (a move with no frames of its own) a shorter one, which
 * the page plays as a dissolve.
 */

/** A hold: the first and last source frame of one scene at rest */
export type Hold = readonly [number, number]

/** Scroll, in vh, for each kind of span */
export type Pace = {
  /** A hold */
  hold: number
  /** The first and last holds: the film is already on screen as it pins and as it leaves */
  end: number
  /** A camera move */
  move: number
  /** A hard cut, played as a dissolve */
  cut: number
}

/**
 * One span of scroll. `run` is the part of it that plays: all of it, except
 * for a cut in a span measured for a move, which dissolves over the cut's
 * share in the middle and rests on each scene either side.
 */
type Span = { hold: boolean; cut: boolean; index: number; from: number; to: number; at: number; len: number; run: number }

export type Timeline = {
  /** Total scroll, in vh */
  length: number
  /** Where each hold starts, in vh */
  starts: readonly number[]
  spans: readonly Span[]
}

/** A move between two holds is a hard cut when it has no frames of its own */
const isCut = (to: number, next: number) => next - to <= 1

/**
 * The timeline of a film's holds. Each span's length comes from `shape`, the
 * holds of the film whose pacing is shared (by default these holds): another
 * cut of the same scenes, with its own frames, then lands on every hold at
 * the same scroll, whatever its own moves and cuts. A move in a span measured
 * for a cut runs faster; a cut in a span measured for a move still dissolves
 * over the cut's share.
 */
export function makeTimeline(holds: readonly Hold[], pace: Pace, shape: readonly Hold[] = holds): Timeline {
  if (shape.length !== holds.length) throw new Error(`${holds.length} holds, shaped by ${shape.length}`)
  const spans: Span[] = []
  const starts: number[] = []
  let at = 0
  holds.forEach(([from, to], i) => {
    const len = i === 0 || i === holds.length - 1 ? pace.end : pace.hold
    starts.push(at)
    spans.push({ hold: true, cut: false, index: i, from, to, at, len, run: len })
    at += len
    const next = holds[i + 1]
    if (!next) return
    const cut = isCut(to, next[0])
    const move = isCut(shape[i][1], shape[i + 1][0]) ? pace.cut : pace.move
    spans.push({ hold: false, cut, index: i, from: to, to: next[0], at, len: move, run: cut ? Math.min(move, pace.cut) : move })
    at += move
  })
  return { length: at, starts, spans }
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x))

function spanAt(tl: Timeline, t: number): { span: Span; k: number } {
  const { spans } = tl
  let i = spans.length - 1
  while (i > 0 && t < spans[i].at) i--
  const span = spans[i]
  return { span, k: clamp01((t - span.at - (span.len - span.run) / 2) / span.run) }
}

/** The source frame at scroll t (vh), fractional between frames */
export function frameAt(tl: Timeline, t: number): number {
  const { span, k } = spanAt(tl, t)
  return span.from + (span.to - span.from) * k
}

/**
 * The point shown at scroll t. In a hold, that hold's point; in a move, the
 * point already shown stays until the camera lands, in either direction, so
 * the text changes as each scene settles. Arriving mid-move from elsewhere
 * (a jump or a reload), the nearer end.
 */
export function stopAt(tl: Timeline, t: number, current: number): number {
  const { span, k } = spanAt(tl, t)
  if (span.hold) return span.index
  if (current === span.index || current === span.index + 1) return current
  return k < 0.5 ? span.index : span.index + 1
}

/** The horizontal focal point at t: each hold's own, eased across the move between them */
export function focusAt(tl: Timeline, focus: readonly number[], t: number): number {
  const { span, k } = spanAt(tl, t)
  const a = focus[span.index] ?? 0.5
  if (span.hold) return a
  const b = focus[span.index + 1] ?? a
  return a + (b - a) * k
}

/**
 * The two kept frames either side of source frame f, and how far to blend
 * into the second. `kept` is sorted, as the film build writes it.
 */
export function between(kept: readonly number[], f: number): { a: number; b: number; mix: number } {
  if (f <= kept[0]) return { a: kept[0], b: kept[0], mix: 0 }
  const last = kept[kept.length - 1]
  if (f >= last) return { a: last, b: last, mix: 0 }
  let lo = 0
  let hi = kept.length - 1
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    if (kept[mid] <= f) lo = mid
    else hi = mid
  }
  const a = kept[lo]
  const b = kept[hi]
  return { a, b, mix: (f - a) / (b - a) }
}

/** The kept frame nearest source frame f (the earlier one on a tie) */
export function nearest(kept: readonly number[], f: number): number {
  const { a, b, mix } = between(kept, f)
  return mix > 0.5 ? b : a
}

/**
 * What to draw at scroll t: across a hard cut the two scenes dissolve (`a`
 * under `b` at `mix`); everywhere else the nearest kept frame alone, since
 * blending frames in which people move would ghost them.
 */
export function shotAt(tl: Timeline, kept: readonly number[], t: number): { a: number; b: number; mix: number } {
  const f = frameAt(tl, t)
  if (spanAt(tl, t).span.cut) return between(kept, f)
  const n = nearest(kept, f)
  return { a: n, b: n, mix: 0 }
}
