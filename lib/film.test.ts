/**
 * The Products film's scroll timeline (lib/film.ts). Run with `npm test`.
 */
import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { between, focusAt, frameAt, makeTimeline, nearest, shotAt, stopAt, stopFill, type Hold } from './film.ts'

// three holds: a camera move (frames 11 to 19) then a hard cut (30 to 31)
const HOLDS: Hold[] = [
  [1, 10],
  [20, 30],
  [31, 40],
]
const PACE = { hold: 40, end: 20, move: 30, cut: 10 }
const tl = makeTimeline(HOLDS, PACE)

describe('makeTimeline', () => {
  test('the first and last holds take the end share, a cut the cut share', () => {
    // 20 (hold) + 30 (move) + 40 (hold) + 10 (cut) + 20 (hold)
    assert.equal(tl.length, 120)
    assert.deepEqual(tl.starts, [0, 50, 100])
  })
})

describe('frameAt', () => {
  test('runs through each hold and move in order', () => {
    assert.equal(frameAt(tl, 0), 1)
    assert.equal(frameAt(tl, 10), 5.5)
    assert.equal(frameAt(tl, 20), 10)
    assert.equal(frameAt(tl, 35), 15)
    assert.equal(frameAt(tl, 50), 20)
    assert.equal(frameAt(tl, 90), 30)
    assert.equal(frameAt(tl, 95), 30.5)
    assert.equal(frameAt(tl, 120), 40)
  })
  test('holds at the ends beyond the scroll', () => {
    assert.equal(frameAt(tl, -5), 1)
    assert.equal(frameAt(tl, 500), 40)
  })
})

describe('stopAt', () => {
  test('in a hold, that hold', () => {
    assert.equal(stopAt(tl, 5, 2), 0)
    assert.equal(stopAt(tl, 60, 0), 1)
    assert.equal(stopAt(tl, 110, 0), 2)
  })
  test('in a move, the point already shown stays until the camera lands', () => {
    assert.equal(stopAt(tl, 48, 0), 0)
    assert.equal(stopAt(tl, 22, 1), 1)
  })
  test('arriving mid-move from elsewhere, the nearer end', () => {
    assert.equal(stopAt(tl, 25, 2), 0)
    assert.equal(stopAt(tl, 45, 2), 1)
  })
})

describe('stopFill', () => {
  test("runs through each point's hold and the move after it", () => {
    assert.equal(stopFill(tl, 0, 0), 0)
    assert.equal(stopFill(tl, 0, 25), 0.5)
    assert.equal(stopFill(tl, 0, 60), 1)
    assert.equal(stopFill(tl, 1, 25), 0)
    assert.equal(stopFill(tl, 2, 120), 1)
  })
})

describe('focusAt', () => {
  test("each hold's own, eased across the move", () => {
    const focus = [0.2, 0.6, 0.5]
    assert.equal(focusAt(tl, focus, 10), 0.2)
    assert.ok(Math.abs(focusAt(tl, focus, 35) - 0.4) < 1e-9)
    assert.equal(focusAt(tl, focus, 70), 0.6)
  })
})

describe('between and nearest', () => {
  const kept = [1, 4, 5, 10]
  test('blends the kept frames either side', () => {
    assert.deepEqual(between(kept, 4), { a: 4, b: 5, mix: 0 })
    assert.deepEqual(between(kept, 7.5), { a: 5, b: 10, mix: 0.5 })
    assert.deepEqual(between(kept, 0), { a: 1, b: 1, mix: 0 })
    assert.deepEqual(between(kept, 12), { a: 10, b: 10, mix: 0 })
  })
  test('nearest takes the earlier frame on a tie', () => {
    assert.equal(nearest(kept, 7.5), 5)
    assert.equal(nearest(kept, 8), 10)
  })
})

describe('shotAt', () => {
  const kept = [1, 10, 15, 20, 30, 31, 40]
  test('dissolves across a hard cut', () => {
    assert.deepEqual(shotAt(tl, kept, 95), { a: 30, b: 31, mix: 0.5 })
  })
  test('elsewhere, the nearest kept frame alone', () => {
    assert.deepEqual(shotAt(tl, kept, 35), { a: 15, b: 15, mix: 0 })
    assert.deepEqual(shotAt(tl, kept, 10), { a: 1, b: 1, mix: 0 })
  })
})
