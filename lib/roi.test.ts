/**
 * The ROI calculator's engine and formulas. Run with `npm test` (Node's own
 * test runner; Node strips the types). The last test prints each view's
 * values at its three quick-pick revenues and checks the totals against CLAUDE.md 6.15.
 */
import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { ROI_CONFIG } from '../content/roiConfig.ts'
import {
  bookingHref,
  clearOverride,
  computeView,
  formatInr,
  formatPct,
  initialState,
  inrParts,
  isOverridden,
  nudgeRevenue,
  parseNumber,
  positionToRevenue,
  resolveInputs,
  revenueToPosition,
  roundSig,
  scaledDefault,
  setOverride,
  SLIDER_STEPS,
  type RoiState,
  type ViewConfig,
} from './roi.ts'

const SUPPLIER: ViewConfig = ROI_CONFIG.supplier
const OEM: ViewConfig = ROI_CONFIG.oem

/** Rupees, to the paisa */
function near(actual: number, expected: number, label = '') {
  assert.ok(Math.abs(actual - expected) < 0.01, `${label} expected ${expected}, got ${actual}`)
}

function agent(config: ViewConfig, id: string) {
  const a = config.agents.find((x) => x.id === id)
  assert.ok(a, `no agent ${id}`)
  return a
}

function valueOf(config: ViewConfig, state: RoiState, id: string): number {
  const row = computeView(config, state).agents.find((a) => a.id === id)
  assert.ok(row)
  return row.value
}

/** Every agent selected except the ones given */
function without(config: ViewConfig, ...ids: string[]): RoiState {
  const s = initialState(config)
  return { ...s, selected: { ...s.selected, ...Object.fromEntries(ids.map((id) => [id, false])) } }
}

describe('supplier formulas at their defaults (₹100 crore)', () => {
  const s = initialState(SUPPLIER)
  // Each expected value worked by hand from the founder's table
  const expected: Record<string, number> = {
    quotation: 30e7 * 0.03 * 0.5 + 1.5e7 * 0.15, // 45 L + 22.5 L
    documents: 40 * 12 * 4 * 500 * 0.7 + 3e5 * 0.6, // 6.72 L + 1.8 L
    purchase: 25e7 * 0.003 * 0.7 + 3e7 * 0.01 * 1.2, // 5.25 L + 3.6 L
    recovery: 20e7 * 0.06 * 0.5 * 0.8 + 100e7 * 0.005 * 0.5, // 48 L + 25 L
    complaint: 24 * 0.3 * 40000 * 0.2 + 24 * 16 * 600 * 0.7, // overlap on: 57,600 + 1,61,280
    inspect: 100e7 * 0.006 * 0.7 + 3 * 3.6e5 * 0.5, // 42 L + 5.4 L
    protect: 10 * 6 * 15000 * 0.6, // 5.4 L
    predict: 10 * 100 * 1500 * 0.25 + 4e5 * 0.5, // 3.75 L + 2 L
  }
  const rupees: Record<string, number> = {
    quotation: 67_50_000,
    documents: 8_52_000,
    purchase: 8_85_000,
    recovery: 73_00_000,
    complaint: 2_18_880,
    inspect: 47_40_000,
    protect: 5_40_000,
    predict: 5_75_000,
  }
  for (const a of SUPPLIER.agents) {
    test(a.name, () => {
      near(valueOf(SUPPLIER, s, a.id), expected[a.id], a.id)
      near(valueOf(SUPPLIER, s, a.id), rupees[a.id], a.id)
    })
  }
  test('every agent is covered', () => assert.deepEqual(Object.keys(rupees).sort(), SUPPLIER.agents.map((a) => a.id).sort()))
})

describe('OEM formulas at their defaults (₹2,000 crore)', () => {
  const s = initialState(OEM)
  const rupees: Record<string, number> = {
    reuse: 2000 * 0.15 * 1.5e5 * 0.6, // ₹2.7 crore
    benchmark: 600e7 * 0.3 * 0.03, // ₹5.4 crore
    engdata: ((20000 * 10) / 60) * 700 * 0.7 + 20e5 * 0.5, // 16,33,333 + 10 L
    change: 300 * 50000 * 0.4, // ₹60 lakh
    supplierquality: 4e7 * 0.2 * (1 - 0.3), // overlap on: ₹56 lakh
    inspect: 8e7 * 0.3, // ₹2.4 crore
    predict: 300 * 2e5 * 0.2, // ₹1.2 crore
  }
  for (const a of OEM.agents) {
    test(a.name, () => near(valueOf(OEM, s, a.id), rupees[a.id], a.id))
  }
  test('spot values', () => {
    assert.equal(formatInr(valueOf(OEM, s, 'reuse')), '₹2.7 crore')
    assert.equal(formatInr(valueOf(OEM, s, 'engdata')), '₹26.3 lakh')
  })
  test('every agent is covered', () => assert.deepEqual(Object.keys(rupees).sort(), OEM.agents.map((a) => a.id).sort()))
})

describe('revenue scaling', () => {
  test('supplier at ₹500 crore: won revenue scales to ₹150 crore', () => {
    const inputs = resolveInputs(agent(SUPPLIER, 'quotation'), 500, SUPPLIER.reference)
    assert.equal(inputs.wonRevenue, 150)
    assert.equal(inputs.newRevenue, 7.5)
  })

  test('percentages, rates and shares do not scale', () => {
    const q = resolveInputs(agent(SUPPLIER, 'quotation'), 500, SUPPLIER.reference)
    assert.equal(q.leak, 3)
    assert.equal(q.fixed, 50)
    const c = resolveInputs(agent(SUPPLIER, 'complaint'), 2000, SUPPLIER.reference)
    assert.equal(c.debit, 40000) // cost per complaint
    assert.equal(c.rate, 600) // ₹ per hour
    assert.equal(c.hours, 16) // hours per 8D
    const p = resolveInputs(agent(SUPPLIER, 'protect'), 5, SUPPLIER.reference)
    assert.equal(p.cost, 15000) // cost per incident
    const r = resolveInputs(agent(OEM, 'reuse'), 100, OEM.reference)
    assert.equal(r.costPerPart, 1.5) // cost per part
  })

  test('counts round to whole numbers, minimum 1, at ₹5 crore', () => {
    const at5 = (id: string) => resolveInputs(agent(SUPPLIER, id), 5, SUPPLIER.reference)
    assert.equal(at5('documents').docs, 2) // 40 × 0.05
    assert.equal(at5('complaint').complaints, 1) // 24 × 0.05 = 1.2
    assert.equal(at5('inspect').inspectors, 1) // 3 × 0.05 = 0.15, minimum 1
    assert.equal(at5('protect').machines, 1) // 10 × 0.05 = 0.5
    assert.equal(at5('predict').machines, 1)
    for (const a of SUPPLIER.agents) {
      const v = resolveInputs(a, 5, SUPPLIER.reference)
      for (const input of a.inputs) {
        if (input.unit === 'count' || input.unit === 'hours' || input.unit === 'minutes') {
          assert.ok(Number.isInteger(v[input.key]) && v[input.key] >= 1, `${a.id}.${input.key} = ${v[input.key]}`)
        }
      }
    }
  })

  test('OEM counts and hours scale and round', () => {
    const at = (id: string, r: number) => resolveInputs(agent(OEM, id), r, OEM.reference)
    assert.equal(at('reuse', 500).newParts, 500)
    assert.equal(at('engdata', 10000).lines, 100000)
    assert.equal(at('predict', 333).stopHours, 50) // 300 × 0.1665 = 49.95
    assert.equal(at('change', 100).changes, 15)
  })

  test('money keeps three significant figures', () => {
    assert.equal(scaledDefault({ key: 'x', label: '', unit: 'crore', default: 1.5, scalesWithRevenue: true }, 123, 100), 1.85)
    assert.equal(roundSig(0.075, 3), 0.075)
    assert.equal(roundSig(15000, 3), 15000)
  })

  test('values follow revenue: supplier quotation at ₹500 crore is five times the default', () => {
    const s = { ...initialState(SUPPLIER), revenue: 500 }
    near(valueOf(SUPPLIER, s, 'quotation'), 5 * 67_50_000)
  })
})

describe('manual override', () => {
  const q = agent(SUPPLIER, 'quotation')

  test('an edited input stops following revenue', () => {
    const o = setOverride({}, 'quotation', 'wonRevenue', 42)
    assert.ok(isOverridden(o, 'quotation', 'wonRevenue'))
    assert.equal(resolveInputs(q, 100, SUPPLIER.reference, o.quotation).wonRevenue, 42)
    assert.equal(resolveInputs(q, 500, SUPPLIER.reference, o.quotation).wonRevenue, 42)
    // the other inputs still follow revenue
    assert.equal(resolveInputs(q, 500, SUPPLIER.reference, o.quotation).newRevenue, 7.5)
  })

  test('reset restores the scaled default at the current revenue', () => {
    const o = clearOverride(setOverride({}, 'quotation', 'wonRevenue', 42), 'quotation', 'wonRevenue')
    assert.equal(isOverridden(o, 'quotation', 'wonRevenue'), false)
    assert.deepEqual(o, {})
    assert.equal(resolveInputs(q, 500, SUPPLIER.reference, o.quotation).wonRevenue, 150)
  })

  test('an edited value reaches the formula', () => {
    const s = { ...initialState(SUPPLIER), overrides: setOverride({}, 'protect', 'machines', 20) }
    near(valueOf(SUPPLIER, s, 'protect'), 2 * 5_40_000)
  })

  test('clearing one input keeps the agent’s other edits', () => {
    const o = setOverride(setOverride({}, 'quotation', 'leak', 4), 'quotation', 'fixed', 60)
    assert.deepEqual(clearOverride(o, 'quotation', 'leak'), { quotation: { fixed: 60 } })
  })
})

describe('overlap rules', () => {
  test('supplier: Inspect selected cuts the complaint debit-note saving, 8D hours unchanged', () => {
    const on = valueOf(SUPPLIER, initialState(SUPPLIER), 'complaint')
    const off = valueOf(SUPPLIER, without(SUPPLIER, 'inspect'), 'complaint')
    near(off, 24 * 40000 * 0.2 + 24 * 16 * 600 * 0.7) // 1,92,000 + 1,61,280
    near(on, 24 * (1 - 0.7) * 40000 * 0.2 + 24 * 16 * 600 * 0.7)
    near(off - on, 24 * 0.7 * 40000 * 0.2)
  })

  test('supplier: the overlap reads Inspect’s own catch rate', () => {
    const s = { ...initialState(SUPPLIER), overrides: setOverride({}, 'inspect', 'caught', 50) }
    near(valueOf(SUPPLIER, s, 'complaint'), 24 * 0.5 * 40000 * 0.2 + 24 * 16 * 600 * 0.7)
  })

  test('supplier: the note shows only while Inspect is selected', () => {
    const row = (s: RoiState) => computeView(SUPPLIER, s).agents.find((a) => a.id === 'complaint')
    assert.equal(row(initialState(SUPPLIER))?.adjusted, true)
    assert.equal(row(without(SUPPLIER, 'inspect'))?.adjusted, false)
  })

  test('OEM: Inspect selected cuts the supplier quality recovery', () => {
    near(valueOf(OEM, initialState(OEM), 'supplierquality'), 4e7 * 0.2 * 0.7)
    near(valueOf(OEM, without(OEM, 'inspect'), 'supplierquality'), 4e7 * 0.2)
    const row = computeView(OEM, initialState(OEM)).agents.find((a) => a.id === 'supplierquality')
    assert.equal(row?.adjusted, true)
  })

  test('agents without an overlap rule are never adjusted', () => {
    for (const r of computeView(SUPPLIER, initialState(SUPPLIER)).agents) {
      if (r.id !== 'complaint') assert.equal(r.adjusted, false, r.id)
    }
  })
})

describe('total and share of revenue', () => {
  test('supplier: the sum of the selected agents', () => {
    const r = computeView(SUPPLIER, initialState(SUPPLIER))
    near(r.total, 67_50_000 + 8_52_000 + 8_85_000 + 73_00_000 + 2_18_880 + 47_40_000 + 5_40_000 + 5_75_000)
    assert.equal(r.selectedCount, 8)
    near(r.share * 100, (r.total / 100e7) * 100)
    assert.equal(formatInr(r.total), '₹2.2 crore')
    assert.equal(formatPct(r.share), '2.2')
  })

  test('unselected agents keep their value but leave the total', () => {
    const r = computeView(SUPPLIER, without(SUPPLIER, 'recovery', 'quotation'))
    assert.equal(r.selectedCount, 6)
    near(r.agents.find((a) => a.id === 'recovery')?.value ?? 0, 73_00_000)
    near(r.total, 8_52_000 + 8_85_000 + 2_18_880 + 47_40_000 + 5_40_000 + 5_75_000)
  })

  test('OEM: total and share', () => {
    const r = computeView(OEM, initialState(OEM))
    const sum = 2.7e7 + 5.4e7 + (((20000 * 10) / 60) * 700 * 0.7 + 10e5) + 60e5 + 56e5 + 2.4e7 + 1.2e7
    near(r.total, sum)
    assert.equal(formatInr(r.total), '₹13.1 crore')
    near(r.share, sum / 2000e7)
    assert.equal(formatPct(r.share), '0.7')
  })

  test('nothing selected', () => {
    const s = initialState(OEM)
    const r = computeView(OEM, { ...s, selected: {} })
    assert.equal(r.total, 0)
    assert.equal(r.selectedCount, 0)
    assert.equal(formatInr(r.total), '₹0.0 lakh')
  })
})

describe('formatting', () => {
  test('lakh below ₹1 crore, crore from ₹1 crore', () => {
    assert.equal(formatInr(99_99_999), '₹100.0 lakh') // still below 1,00,00,000, so lakh
    assert.equal(inrParts(99_99_999).unit, 'lakh')
    assert.equal(formatInr(1_00_00_000), '₹1.0 crore')
    assert.equal(inrParts(1_00_00_000).unit, 'crore')
  })

  test('one decimal place, Indian grouping', () => {
    assert.equal(formatInr(8_52_000), '₹8.5 lakh')
    assert.equal(formatInr(8_85_000), '₹8.9 lakh') // half up, not the float 8.8499…
    assert.equal(formatInr(2_70_00_000), '₹2.7 crore')
    assert.equal(formatInr(12_40_00_00_000), '₹1,240.0 crore')
    assert.equal(formatInr(12_40_000_00_00_000), '₹12,40,000.0 crore')
    assert.equal(formatInr(40_000), '₹0.4 lakh')
    assert.equal(formatInr(0), '₹0.0 lakh')
  })

  test('share of revenue', () => {
    assert.equal(formatPct(0.0219), '2.2')
    assert.equal(formatPct(0.000656), '0.07')
    assert.equal(formatPct(0), '0.0')
  })

  test('typed numbers', () => {
    assert.equal(parseNumber('1,24,000'), 124000)
    assert.equal(parseNumber('₹ 2,000'), 2000)
    assert.equal(parseNumber('0.5'), 0.5)
    assert.equal(parseNumber('.5'), 0.5)
    assert.equal(parseNumber('12.'), 12)
    assert.equal(parseNumber(''), null)
    assert.equal(parseNumber('abc'), null)
    assert.equal(parseNumber('-3'), null)
  })
})

describe('revenue slider', () => {
  test('log scale ends and chips land exactly', () => {
    for (const config of [SUPPLIER, OEM]) {
      const r = config.revenue
      assert.equal(revenueToPosition(r, r.min), 0)
      assert.equal(revenueToPosition(r, r.max), SLIDER_STEPS)
      assert.equal(positionToRevenue(r, 0), r.min)
      assert.equal(positionToRevenue(r, SLIDER_STEPS), r.max)
      for (const chip of r.chips) assert.equal(positionToRevenue(r, revenueToPosition(r, chip)), chip)
    }
  })

  test("arrow keys always move to the next round value, and stop at the ends", () => {
    const r = SUPPLIER.revenue
    assert.equal(nudgeRevenue(r, 100, 1), 110)
    assert.equal(nudgeRevenue(r, 100, -1), 99)
    assert.equal(nudgeRevenue(r, r.max, 1), r.max)
    assert.equal(nudgeRevenue(r, 5, -1), 5)
    assert.ok(nudgeRevenue(r, 100, 100) > 150)
  })
})

test('booking link carries the selection', () => {
  const href = bookingHref('https://calendly.com/dawar1/30min', {
    agents: ['quotation', 'recovery'],
    total: 2_18_60_880,
    revenue: 100,
    view: 'supplier',
  })
  assert.equal(href, 'https://calendly.com/dawar1/30min?agents=quotation%2Crecovery&total=2.19&revenue=100&view=supplier')
})

test('value table at the quick-pick revenues (every agent selected)', () => {
  const lines: string[] = []
  for (const [name, config] of [['Supplier', SUPPLIER], ['OEM', OEM]] as const) {
    const chips = config.revenue.chips
    const results = chips.map((r) => computeView(config, { ...initialState(config), revenue: r }))
    const head = ['Agent', ...chips.map((c) => `₹${c.toLocaleString('en-IN')} cr`)]
    const rows = config.agents.map((a, i) => [a.name, ...results.map((r) => formatInr(r.agents[i].value))])
    rows.push(['Total', ...results.map((r) => formatInr(r.total))])
    rows.push(['Share of revenue', ...results.map((r) => `${formatPct(r.share)}%`)])
    lines.push('', `${name} view`, `| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`)
    for (const row of rows) lines.push(`| ${row.join(' | ')} |`)
    for (const r of results) assert.ok(Number.isFinite(r.total) && r.total > 0)
  }
  console.log(lines.join('\n'))

  // The founder's quick-pick totals (CLAUDE.md 6.15): these must not move
  const totals = (config: ViewConfig) =>
    config.revenue.chips.map((r) => formatInr(computeView(config, { ...initialState(config), revenue: r }).total))
  assert.deepEqual(totals(SUPPLIER), ['₹55.6 lakh', '₹2.2 crore', '₹10.9 crore'])
  assert.deepEqual(totals(OEM), ['₹3.3 crore', '₹13.1 crore', '₹65.6 crore'])
})
