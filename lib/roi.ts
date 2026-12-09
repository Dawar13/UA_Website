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
  /** A qualifier set after the label, muted (the part after a colon in the founder's list) */
  hint?: string
  unit: UnitKey
  /** In the display unit, at the view's reference revenue */
  default: number
  /** Follows the revenue: displayed default = default × (revenue ÷ reference) */
  scalesWithRevenue?: boolean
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
  /** In the revenue field's unit: ₹ crore (or, per currency, that currency's revenue unit) */
  min: number
  max: number
  default: number
  /** One-click values, in the same unit */
  chips: readonly number[]
}

export type ViewConfig = {
  /** The revenue the input defaults are written at, ₹ crore */
  reference: number
  /** In ₹ crore */
  revenue: RevenueDef
  /** The same, in each other currency's revenue unit ($ million, ¥ billion), round in that currency */
  revenueIn?: Readonly<Partial<Record<CurrencyKey, RevenueDef>>>
  agents: readonly AgentDef[]
}

/* ------------------------------------------------------------------------
   Currencies (founder: "a currency toggle ... INR, USD, JPY"). The engine
   works in rupees throughout; a currency only changes how money is shown and
   read back. Inputs and overrides stay in their ₹ unit (crore, lakh, rupees).
   ------------------------------------------------------------------------ */

export type CurrencyKey = 'INR' | 'USD' | 'JPY'
export const CURRENCY_KEYS: readonly CurrencyKey[] = ['INR', 'USD', 'JPY']

/** The units a money input is written in */
export type MoneyUnit = 'crore' | 'lakh' | 'rupee'

export function isMoneyUnit(unit: UnitKey): unit is MoneyUnit {
  return unit === 'crore' || unit === 'lakh' || unit === 'rupee'
}

/** How a ₹ money input shows in another currency */
export type FieldUnitDef = {
  /** Currency units in one shown unit: 1e6 for $ million, 1e3 for ¥ thousand, 1 for whole dollars */
  per: number
  /** After the number: `M`, `K` (none for whole units) */
  suffix?: string
  /** Read after the field's label: `million dollars` */
  spoken: string
  /** At most this many decimals in the field (whole yen: 0); otherwise three significant figures below 100, whole numbers from 100 */
  decimals?: number
}

/** One step of the international notation: amounts from `from` are shown in `div`s */
export type ScaleStep = { from: number; div: number; unit: string; spoken: string; decimals: number }

export type CurrencyDef = {
  code: CurrencyKey
  symbol: string
  /** Rupees for one unit of the currency (INR: 1) */
  rupees: number
  /** The rate note quotes this many units (¥100 = ₹58 reads better than ¥1 = ₹0.58) */
  quote?: number
  /** Values and totals: Indian (lakh, crore) or international (K, M, B, by `scale`) */
  notation: 'indian' | 'international'
  /** International notation, largest step first */
  scale?: readonly ScaleStep[]
  /** Grouping for fields and revenue */
  locale: 'en-IN' | 'en-US'
  /** The revenue field's unit, in currency units (₹ crore 1e7, $ million 1e6, ¥ billion 1e9) */
  revenueUnit: number
  /** Money inputs in this currency; absent for INR, whose inputs show in their own ₹ unit */
  fields?: Readonly<Record<MoneyUnit, FieldUnitDef>>
}

/** Strip float noise from a conversion (27.599999999999998 to 27.6) */
function tidy(n: number): number {
  return Number.isFinite(n) && n !== 0 ? Number(n.toPrecision(12)) : n
}

/** Shown revenue units per ₹ crore (exactly 1 for INR) */
function revenueRatio(c: CurrencyDef): number {
  return UNITS.crore.factor / (c.rupees * c.revenueUnit)
}

/** ₹ crore to the currency's revenue unit */
export function revenueToShown(crore: number, c: CurrencyDef): number {
  const k = revenueRatio(c)
  return k === 1 ? crore : crore * k
}

/** The currency's revenue unit back to ₹ crore, the state's unit */
export function revenueFromShown(shown: number, c: CurrencyDef): number {
  const k = revenueRatio(c)
  return k === 1 ? shown : tidy(shown / k)
}

/**
 * The revenue range and chips in the currency's unit: the view's own
 * (`revenueIn`), else the ₹ range converted to two significant figures.
 */
export function revenueDefIn(config: ViewConfig, c: CurrencyDef): RevenueDef {
  if (revenueRatio(c) === 1) return config.revenue
  const own = config.revenueIn?.[c.code]
  if (own) return own
  const to = (v: number) => roundSig(revenueToShown(v, c), 2)
  const r = config.revenue
  return { min: to(r.min), max: to(r.max), default: to(r.default), chips: r.chips.map(to) }
}

/** An input's value (in its ₹ unit) as the field shows it in this currency */
export function fieldToShown(value: number, unit: UnitKey, c: CurrencyDef): number {
  if (!c.fields || !isMoneyUnit(unit)) return value
  return (value * UNITS[unit].factor) / (c.rupees * c.fields[unit].per)
}

/** A number typed in the field, back to the input's ₹ unit (what the state keeps) */
export function fieldFromShown(shown: number, unit: UnitKey, c: CurrencyDef): number {
  if (!c.fields || !isMoneyUnit(unit)) return shown
  return tidy((shown * c.rupees * c.fields[unit].per) / UNITS[unit].factor)
}

/**
 * A converted number rounded for display: whole numbers from 100; below that
 * at most `decimals` places if given, else three significant figures.
 */
export function roundShown(n: number, decimals?: number): number {
  if (Math.abs(n) >= 100) return Math.round(n)
  if (decimals !== undefined) {
    const p = Math.pow(10, decimals)
    return Math.round(tidy(n * p)) / p
  }
  return roundSig(tidy(n), 3)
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

/* ------------------------------------------------------------------------
   Formatting in a currency: INR exactly as above; USD and JPY in K, M and B
   ------------------------------------------------------------------------ */

const NUMBER_FORMATS = new Map<string, Intl.NumberFormat>()
function numberFormat(locale: string, min: number, max: number): Intl.NumberFormat {
  const key = `${locale}|${min}|${max}`
  let f = NUMBER_FORMATS.get(key)
  if (!f) NUMBER_FORMATS.set(key, (f = new Intl.NumberFormat(locale, { minimumFractionDigits: min, maximumFractionDigits: max })))
  return f
}

/** A money amount in parts: `${sign}${symbol}${amount}${gap}${unit}`, as `₹2.7 crore` or `$1.4M` */
export type MoneyParts = { sign: string; symbol: string; amount: string; gap: string; unit: string; spoken: string }

/**
 * Rupees as the currency shows them. INR: lakh below ₹1 crore, crore from it
 * (inrParts). International: the largest `scale` step the amount reaches (K,
 * M, B; whole units below 1,000), to that step's decimals below 100 of it and
 * whole from 100, so about three figures show: $54.0K, $270K, $1.3M. An amount
 * that rounds up to 1,000 of a step moves to the next: $999,990 reads $1.0M.
 */
export function moneyParts(rupees: number, c: CurrencyDef): MoneyParts {
  if (c.notation === 'indian' || !c.scale?.length) {
    const p = inrParts(rupees)
    return { sign: p.sign, symbol: c.symbol, amount: p.amount, gap: ' ', unit: p.unit, spoken: p.unit }
  }
  const value = rupees / c.rupees
  const abs = Math.abs(value)
  const scale = c.scale
  let at = scale.findIndex((s) => abs >= s.from)
  if (at < 0) at = scale.length - 1
  const fit = (i: number) => {
    const step = scale[i]
    const round = (d: number) => Math.round(tidy((abs / step.div) * Math.pow(10, d))) / Math.pow(10, d)
    let decimals = step.decimals
    let rounded = round(decimals)
    if (rounded >= 100 && decimals > 0) rounded = round((decimals = 0))
    return { step, decimals, rounded }
  }
  let f = fit(at)
  // Rounded up to 1,000 of this step: the next step up (scale is largest first)
  if (f.rounded >= 1000 && at > 0) f = fit(at - 1)
  return {
    sign: value < 0 && f.rounded > 0 ? '−' : '',
    symbol: c.symbol,
    amount: numberFormat('en-US', f.decimals, f.decimals).format(f.rounded),
    gap: '',
    unit: f.step.unit,
    spoken: f.step.spoken,
  }
}

/** e.g. `₹2.7 crore`, `$1.4M`, `¥690K` */
export function formatMoney(rupees: number, c: CurrencyDef): string {
  const p = moneyParts(rupees, c)
  return `${p.sign}${p.symbol}${p.amount}${p.gap}${p.unit}`
}

/** For screen readers: `₹2.7 crore`, `$1.4 million`, `¥690 thousand` */
export function spokenMoney(rupees: number, c: CurrencyDef): string {
  const p = moneyParts(rupees, c)
  return `${p.sign}${p.symbol}${p.amount}${p.spoken ? ` ${p.spoken}` : ''}`
}

/** A field's shown value: INR as formatField; other currencies rounded (roundShown) in Western grouping */
export function formatFieldIn(shown: number, unit: UnitKey, c: CurrencyDef): string {
  if (!c.fields || !isMoneyUnit(unit)) return formatField(shown)
  return numberFormat('en-US', 0, 3).format(roundShown(shown, c.fields[unit].decimals))
}

/**
 * A revenue in the currency's unit, for the field, the chips and the scale: INR
 * as formatCrore; other currencies rounded (roundShown) in Western grouping.
 */
export function formatRevenue(shown: number, c: CurrencyDef): string {
  if (revenueRatio(c) === 1) return formatCrore(shown)
  return numberFormat(c.locale, 0, 3).format(roundShown(shown))
}

/**
 * A quick-pick chip's number: INR in crore as formatRevenue (`2,000`, set as
 * `₹2,000 cr`); other currencies compact by the scale steps, so $1,000 million
 * is `1B` and ¥0.5 billion `500M` (set as `$1B`, `¥500M`).
 */
export function formatChip(shown: number, c: CurrencyDef): string {
  if (revenueRatio(c) === 1 || !c.scale?.length) return formatRevenue(shown, c)
  const units = shown * c.revenueUnit
  const step = c.scale.find((s) => units >= s.from) ?? c.scale[c.scale.length - 1]
  return `${numberFormat('en-US', 0, 2).format(roundSig(tidy(units / step.div), 3))}${step.unit}`
}

/** The rate note's two sides: `₹92` and `$1`, or `₹58` and `¥100` */
export function rateParts(c: CurrencyDef): { inr: string; cur: string } {
  const quote = c.quote ?? 1
  return {
    inr: `₹${numberFormat('en-IN', 0, 2).format(roundSig(c.rupees * quote, 6))}`,
    cur: `${c.symbol}${numberFormat('en-US', 0, 2).format(quote)}`,
  }
}

/** Parse a typed number: Indian or Western grouping, spaces, a leading ₹, $ or ¥ */
export function parseNumber(text: string): number | null {
  const clean = text.replace(/[₹$¥,\s]/g, '')
  if (!/^\d*\.?\d+$|^\d+\.$/.test(clean)) return null
  const n = Number(clean)
  return Number.isFinite(n) ? n : null
}

/* ------------------------------------------------------------------------
   The booking link: what the visitor chose, so the call starts from it
   ------------------------------------------------------------------------ */

/**
 * The booking URL with the selection as query parameters, e.g.
 * `?agents=quotation,recovery&total=2.19&revenue=100&view=supplier&currency=USD`;
 * total and revenue always in ₹ crore, whatever the visitor was shown, so every
 * link reads the same; `currency` says which currency they had chosen.
 */
export function bookingHref(
  base: string,
  p: { agents: readonly string[]; total: number; revenue: number; view: string; currency?: CurrencyKey },
): string {
  const q = new URLSearchParams({
    agents: p.agents.join(','),
    total: String(Math.round((p.total / UNITS.crore.factor) * 100) / 100),
    revenue: String(Math.round(p.revenue * 100) / 100),
    view: p.view,
  })
  if (p.currency) q.set('currency', p.currency)
  return `${base}${base.includes('?') ? '&' : '?'}${q.toString()}`
}
