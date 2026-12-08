/**
 * The ROI calculator's engine (founder, supplier round). Pure functions only:
 * no React and no `@/` imports, so `node --test` runs it directly
 * (lib/roi.test.ts). The agents, inputs, defaults and formulas it works on are
 * in content/roiConfig.ts.
 *
 * Units. Every input is stored and edited in its own display unit (₹ crore,
 * ₹ lakh, rupees, percent, a count...). `toBase` converts to rupees and
 * fractions before a formula runs, so formulas read like the founder wrote
 * them: `wonRevenue × leak × fixed` with wonRevenue in rupees and leak 0.03.
 */

export type UnitKey = 'crore' | 'lakh' | 'rupee' | 'percent' | 'points' | 'count' | 'hours' | 'minutes'

/** One display unit: how it converts to rupees or a fraction, and whether it is whole */
export type UnitDef = {
  /** display value × factor = base value (rupees, or a fraction for shares) */
  factor: number
  /** counts, hours and minutes: scaled defaults round to whole numbers, minimum 1 */
  whole: boolean
}

export const UNITS: Record<UnitKey, UnitDef> = {
  crore: { factor: 1e7, whole: false },
  lakh: { factor: 1e5, whole: false },
  rupee: { factor: 1, whole: false },
  percent: { factor: 0.01, whole: false },
  points: { factor: 0.01, whole: false },
  count: { factor: 1, whole: true },
  hours: { factor: 1, whole: true },
  minutes: { factor: 1, whole: true },
}

export type InputDef = {
  key: string
  /** The founder's wording */
  label: string
  /** A qualifier set under the label, smaller (the part after a colon in the founder's list) */
  hint?: string
  unit: UnitKey
  /** In the display unit, at the view's reference revenue */
  default: number
  /** Follows the revenue: displayed default = default × (revenue ÷ reference) */
  scalesWithRevenue?: boolean
  /** `key` inputs sit inline in the row; `assumption` inputs open behind the toggle */
  role: 'key' | 'assumption'
}

/** Input values by key: display units in the UI, base units (rupees, fractions) in formulas */
export type Values = Record<string, number>

export type AgentDef = {
  id: string
  group: 'ai' | 'edge'
  name: string
  /** One line: what the agent does */
  job: string
  inputs: readonly InputDef[]
  /**
   * The agent whose selection changes this one's value (the overlap rule). While
   * it is selected the row carries the `adjusted for overlap` note.
   */
  overlapWith?: string
  /**
   * Annual value in rupees. `v`: this agent's inputs in base units. `others`:
   * the base-unit inputs of every other agent that is selected (absent when
   * not selected), for the overlap rules.
   */
  value: (v: Values, others: Readonly<Partial<Record<string, Values>>>) => number
}

export type RevenueDef = {
  /** ₹ crore */
  min: number
  max: number
  default: number
  /** One-click values, ₹ crore */
  chips: readonly number[]
}

export type ViewConfig = {
  /** The revenue the input defaults are written at, ₹ crore */
  reference: number
  revenue: RevenueDef
  agents: readonly AgentDef[]
}

/** A visitor's hand-edited inputs: agent id, then input key, in display units */
export type Overrides = Readonly<Record<string, Readonly<Record<string, number>>>>

export type RoiState = {
  /** ₹ crore */
  revenue: number
  selected: Readonly<Record<string, boolean>>
  overrides: Overrides
}

/* ------------------------------------------------------------------------
   Revenue scaling and overrides
   ------------------------------------------------------------------------ */

/** Round to `digits` significant figures (0 stays 0) */
export function roundSig(n: number, digits: number): number {
  if (n === 0 || !Number.isFinite(n)) return n
  const p = Math.pow(10, digits - Math.ceil(Math.log10(Math.abs(n))))
  return Math.round(n * p) / p
}

/**
 * The default an input shows at this revenue. Inputs that scale follow
 * `default × revenue ÷ reference`; counts round to whole numbers with a minimum
 * of 1, money to three significant figures so the field shows what the formula
 * uses. Percentages, rates and shares never scale.
 */
export function scaledDefault(input: InputDef, revenue: number, reference: number): number {
  if (!input.scalesWithRevenue) return input.default
  const raw = input.default * (revenue / reference)
  return UNITS[input.unit].whole ? Math.max(1, Math.round(raw)) : roundSig(raw, 3)
}

/** An agent's inputs in display units: the visitor's edit where there is one, else the scaled default */
export function resolveInputs(
  agent: AgentDef,
  revenue: number,
  reference: number,
  overrides: Readonly<Record<string, number>> = {},
): Values {
  const out: Values = {}
  for (const input of agent.inputs) {
    const own = overrides[input.key]
    out[input.key] = own !== undefined && Number.isFinite(own) ? own : scaledDefault(input, revenue, reference)
  }
  return out
}

/** Display units to base units (rupees, fractions) */
export function toBase(agent: AgentDef, display: Values): Values {
  const out: Values = {}
  for (const input of agent.inputs) out[input.key] = display[input.key] * UNITS[input.unit].factor
  return out
}

/** Overrides with one input set (an edit). The input stops following revenue. */
export function setOverride(o: Overrides, agentId: string, key: string, value: number): Overrides {
  return { ...o, [agentId]: { ...(o[agentId] ?? {}), [key]: value } }
}

/** Overrides with one input cleared: it follows revenue again */
export function clearOverride(o: Overrides, agentId: string, key: string): Overrides {
  const own = o[agentId]
  if (!own || !(key in own)) return o
  const rest: Record<string, number> = { ...own }
  delete rest[key]
  const next: Record<string, Readonly<Record<string, number>>> = { ...o }
  if (Object.keys(rest).length) next[agentId] = rest
  else delete next[agentId]
  return next
}

export function isOverridden(o: Overrides, agentId: string, key: string): boolean {
  const own = o[agentId]
  return !!own && key in own
}

export function hasOverrides(o: Overrides): boolean {
  return Object.keys(o).length > 0
}

/* ------------------------------------------------------------------------
   Values and totals
   ------------------------------------------------------------------------ */

export type AgentResult = {
  id: string
  /** ₹ per year, computed whether or not the agent is selected (unselected rows show it greyed) */
  value: number
  selected: boolean
  /** The overlap rule applies (the agent it overlaps with is selected) */
  adjusted: boolean
  /** Inputs in display units, as shown in the fields */
  inputs: Values
}

export type ViewResult = {
  agents: AgentResult[]
  /** ₹ per year, selected agents only */
  total: number
  /** total ÷ revenue, as a fraction */
  share: number
  selectedCount: number
}

export function computeView(config: ViewConfig, state: RoiState): ViewResult {
  const { revenue, selected, overrides } = state
  const display = config.agents.map((a) => resolveInputs(a, revenue, config.reference, overrides[a.id]))
  const base = config.agents.map((a, i) => toBase(a, display[i]))

  const agents = config.agents.map((agent, i): AgentResult => {
    const others: Partial<Record<string, Values>> = {}
    config.agents.forEach((other, j) => {
      if (j !== i && selected[other.id]) others[other.id] = base[j]
    })
    return {
      id: agent.id,
      value: agent.value(base[i], others),
      selected: !!selected[agent.id],
      adjusted: !!agent.overlapWith && !!selected[agent.overlapWith],
      inputs: display[i],
    }
  })

  const chosen = agents.filter((a) => a.selected)
  const total = chosen.reduce((sum, a) => sum + a.value, 0)
  return {
    agents,
    total,
    share: revenue > 0 ? total / (revenue * UNITS.crore.factor) : 0,
    selectedCount: chosen.length,
  }
}

/** Every agent selected, no edits, at the view's default revenue */
export function initialState(config: ViewConfig, revenue = config.revenue.default): RoiState {
  return {
    revenue,
    selected: Object.fromEntries(config.agents.map((a) => [a.id, true])),
    overrides: {},
  }
}

/* ------------------------------------------------------------------------
   The revenue slider: logarithmic between the view's min and max
   ------------------------------------------------------------------------ */

export const SLIDER_STEPS = 1000

export function clampRevenue(r: RevenueDef, value: number): number {
  return Math.min(r.max, Math.max(r.min, value))
}

/** Slider position (0 to SLIDER_STEPS) for a revenue */
export function revenueToPosition(r: RevenueDef, value: number): number {
  const v = clampRevenue(r, value)
  return Math.round((SLIDER_STEPS * Math.log(v / r.min)) / Math.log(r.max / r.min))
}

/** Revenue for a slider position, to two significant figures so the readout stays round */
export function positionToRevenue(r: RevenueDef, position: number): number {
  const p = Math.min(SLIDER_STEPS, Math.max(0, position)) / SLIDER_STEPS
  return clampRevenue(r, roundSig(r.min * Math.pow(r.max / r.min, p), 2))
}

/**
 * The next round revenue along the slider, for the keyboard. One slider step
 * often rounds back to the same two-figure value, so an arrow key would never
 * move; this walks on until the value changes. `delta` in slider steps (±1 for
 * the arrows, ±100 for Page Up and Page Down).
 */
export function nudgeRevenue(r: RevenueDef, value: number, delta: number): number {
  const dir = Math.sign(delta)
  if (!dir) return clampRevenue(r, value)
  for (let p = revenueToPosition(r, value) + delta; p >= 0 && p <= SLIDER_STEPS; p += dir) {
    const v = positionToRevenue(r, p)
    if (dir > 0 ? v > value : v < value) return v
  }
  return dir > 0 ? r.max : r.min
}

/** Scale marks for the slider: 1, 2 and 5 of each decade inside the range, plus its ends */
export function scaleMarks(r: RevenueDef): number[] {
  const marks = new Set<number>([r.min, r.max])
  for (let d = Math.pow(10, Math.floor(Math.log10(r.min))); d <= r.max; d *= 10) {
    for (const m of [1, 2, 5]) {
      const v = m * d
      if (v >= r.min && v <= r.max) marks.add(v)
    }
  }
  return [...marks].sort((a, b) => a - b)
}

/* ------------------------------------------------------------------------
   Formatting: Indian notation, ₹ lakh below ₹1 crore, ₹ crore from ₹1 crore
   ------------------------------------------------------------------------ */

const ONE_DECIMAL = new Intl.NumberFormat('en-IN', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
const UP_TO_THREE = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 3 })
const TWO_DECIMALS = new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/** The words the formatter sets after the amount */
export const INR_WORDS = { lakh: 'lakh', crore: 'crore' } as const

export type InrParts = { sign: string; amount: string; unit: (typeof INR_WORDS)[keyof typeof INR_WORDS] }

/**
 * ₹ amount in parts, to one decimal place: below ₹1 crore (1,00,00,000) in
 * lakh, from ₹1 crore in crore. Rounded in tenths of the unit from whole
 * rupees, so 8,85,000 is 8.9 lakh, not 8.8 from the float 8.8499...
 */
export function inrParts(rupees: number): InrParts {
  const abs = Math.abs(rupees)
  const crore = abs >= UNITS.crore.factor
  // factor ÷ 10 is exact (1e6 or 1e4), so a whole number of rupees divides cleanly
  const tenths = Math.round(abs / ((crore ? UNITS.crore.factor : UNITS.lakh.factor) / 10))
  return {
    sign: rupees < 0 && tenths > 0 ? '−' : '',
    amount: ONE_DECIMAL.format(tenths / 10),
    unit: crore ? INR_WORDS.crore : INR_WORDS.lakh,
  }
}

/** e.g. `₹8.5 lakh`, `₹2.7 crore`, `₹1,240.0 crore` */
export function formatInr(rupees: number): string {
  const p = inrParts(rupees)
  return `${p.sign}₹${p.amount} ${p.unit}`
}

/** A field's value in Indian grouping, up to three decimals: 20,000 / 1.5 / 0.075 */
export function formatField(n: number): string {
  return UP_TO_THREE.format(n)
}

/** Revenue in ₹ crore for the field and the readouts: 2,000 / 7.5 */
export function formatCrore(n: number): string {
  return UP_TO_THREE.format(n)
}

/** A share as a percentage: one decimal, two below 0.1% so a small share does not read as 0.0 */
export function formatPct(share: number): string {
  const pct = share * 100
  return pct > 0 && pct < 0.1 ? TWO_DECIMALS.format(pct) : ONE_DECIMAL.format(pct)
}

/** Parse a typed number: Indian or Western grouping, spaces, a leading ₹ */
export function parseNumber(text: string): number | null {
  const clean = text.replace(/[₹,\s]/g, '')
  if (!/^\d*\.?\d+$|^\d+\.$/.test(clean)) return null
  const n = Number(clean)
  return Number.isFinite(n) ? n : null
}

/* ------------------------------------------------------------------------
   The booking link: what the visitor chose, so the call starts from it
   ------------------------------------------------------------------------ */

/**
 * The booking URL with the selection as query parameters, e.g.
 * `?agents=quotation,recovery&total=2.19&revenue=100&view=supplier`;
 * total and revenue in ₹ crore.
 */
export function bookingHref(
  base: string,
  p: { agents: readonly string[]; total: number; revenue: number; view: string },
): string {
  const q = new URLSearchParams({
    agents: p.agents.join(','),
    total: String(Math.round((p.total / UNITS.crore.factor) * 100) / 100),
    revenue: String(p.revenue),
    view: p.view,
  })
  return `${base}${base.includes('?') ? '&' : '?'}${q.toString()}`
}
