/**
 * The ROI calculator's agents, inputs, defaults and formulas (founder, supplier
 * round). This file holds all of the calculator's agent text and numbers, an
 * exception to the rule that copy lives in content/site.ts; the section's own
 * strings (labels, buttons, notes) are in `site.roi`.
 *
 * How to edit
 * - Inputs are written in their display unit (see UNIT_TEXT), at the view's
 *   reference revenue (`reference`, ₹ crore). An input with
 *   `scalesWithRevenue: true` shows `default × (revenue ÷ reference)`; counts
 *   round to whole numbers, minimum 1. Percentages, rates and shares never scale.
 * - `role: 'key'` inputs sit inline in the row (two or three); `assumption`
 *   inputs open behind the Assumptions toggle.
 * - Formulas get every input in base units: rupees for money (₹30 cr is
 *   300000000) and fractions for shares (3% is 0.03). They return ₹ per year.
 *   `others.<agent id>` is that agent's inputs while it is selected, else
 *   undefined: that is how the overlap rules read Inspect's catch rate.
 * - lib/roi.test.ts checks every formula at its defaults; update the expected
 *   values there when a default changes (`npm test`).
 *
 * The engine (scaling, overrides, totals, formatting) is lib/roi.ts. Only type
 * imports here, so `node --test` can load this file as it is.
 */
import type { AgentDef, UnitKey, ViewConfig } from '../lib/roi'

/** How each unit is shown in a field: before and after the number, and read aloud */
export const UNIT_TEXT: Record<UnitKey, { prefix?: string; suffix?: string; spoken: string }> = {
  crore: { prefix: '₹', suffix: 'cr', spoken: 'rupees crore' },
  lakh: { prefix: '₹', suffix: 'lakh', spoken: 'rupees lakh' },
  rupee: { prefix: '₹', spoken: 'rupees' },
  percent: { suffix: '%', spoken: 'percent' },
  points: { suffix: 'pts', spoken: 'percentage points' },
  count: { spoken: '' },
  hours: { suffix: 'h', spoken: 'hours' },
  minutes: { suffix: 'min', spoken: 'minutes' },
}

/* ------------------------------------------------------------------------
   Supplier view: defaults at ₹100 crore revenue
   ------------------------------------------------------------------------ */

const SUPPLIER_AGENTS: readonly AgentDef[] = [
  {
    id: 'quotation',
    group: 'ai',
    name: 'Quotation agent',
    job: 'Reads the enquiry drawing, matches it to your past jobs and builds the cost breakup.',
    inputs: [
      { key: 'wonRevenue', label: 'Revenue from parts won each year', unit: 'crore', default: 30, scalesWithRevenue: true, role: 'key' },
      { key: 'leak', label: 'Margin lost to mispriced quotes', unit: 'percent', default: 3, role: 'key' },
      { key: 'fixed', label: 'Share of that fixed', unit: 'percent', default: 50, role: 'assumption' },
      { key: 'newRevenue', label: 'Extra orders won from faster quotes', hint: 'new revenue', unit: 'crore', default: 1.5, scalesWithRevenue: true, role: 'key' },
      { key: 'margin', label: 'Margin on new revenue', unit: 'percent', default: 15, role: 'assumption' },
    ],
    value: (v) => v.wonRevenue * v.leak * v.fixed + v.newRevenue * v.margin,
  },
  {
    id: 'documents',
    group: 'ai',
    name: 'Quality documents agent',
    job: 'Balloons drawings, builds control plans and PPAP files, and flags every change.',
    inputs: [
      { key: 'docs', label: 'Drawings / PPAP / document sets per month', unit: 'count', default: 40, scalesWithRevenue: true, role: 'key' },
      { key: 'hours', label: 'Hours each', unit: 'hours', default: 4, role: 'key' },
      { key: 'rate', label: 'Engineer cost per hour', unit: 'rupee', default: 500, role: 'assumption' },
      { key: 'auto', label: 'Share automated', unit: 'percent', default: 70, role: 'assumption' },
      { key: 'revRejects', label: 'Wrong-revision rejections today', hint: 'per year', unit: 'lakh', default: 3, scalesWithRevenue: true, role: 'key' },
      { key: 'avoided', label: 'Share avoided', unit: 'percent', default: 60, role: 'assumption' },
    ],
    value: (v) => v.docs * 12 * v.hours * v.rate * v.auto + v.revRejects * v.avoided,
  },
  {
    id: 'purchase',
    group: 'ai',
    name: 'Purchase & material agent',
    job: 'Checks test certificates against the ordered grade and matches order, receipt and invoice.',
    inputs: [
      { key: 'rmSpend', label: 'Raw-material purchases', unit: 'crore', default: 25, scalesWithRevenue: true, role: 'key' },
      { key: 'mismatch', label: 'Short-supply / price mismatches not recovered', unit: 'percent', default: 0.3, role: 'key' },
      { key: 'recovered', label: 'Share recovered', unit: 'percent', default: 70, role: 'assumption' },
      { key: 'jobWork', label: 'Job-work value sent out', unit: 'crore', default: 3, scalesWithRevenue: true, role: 'key' },
      { key: 'unaccounted', label: 'Unaccounted share', unit: 'percent', default: 1, role: 'assumption' },
      { key: 'gstRate', label: 'GST + interest on unaccounted', unit: 'percent', default: 20, role: 'assumption' },
    ],
    value: (v) => v.rmSpend * v.mismatch * v.recovered + v.jobWork * v.unaccounted * (1 + v.gstRate),
  },
  {
    id: 'recovery',
    group: 'ai',
    name: 'Recovery agent',
    job: 'Prepares raw-material price revision claims and reconciles payments against invoices and debit notes.',
    inputs: [
      { key: 'rmIndexed', label: 'Spend on raw material in index-linked parts', unit: 'crore', default: 20, scalesWithRevenue: true, role: 'key' },
      { key: 'rise', label: 'Average yearly raw-material price rise', unit: 'percent', default: 6, role: 'key' },
      { key: 'claimed', label: 'Share currently claimed', unit: 'percent', default: 50, role: 'assumption' },
      { key: 'gapRecovered', label: 'Share of the gap recovered', unit: 'percent', default: 80, role: 'assumption' },
      { key: 'sales', label: 'Annual sales', unit: 'crore', default: 100, scalesWithRevenue: true, role: 'key' },
      { key: 'writeOff', label: 'Customer deductions written off', unit: 'percent', default: 0.5, role: 'assumption' },
      { key: 'deductionsRecovered', label: 'Share recovered', unit: 'percent', default: 50, role: 'assumption' },
    ],
    value: (v) =>
      v.rmIndexed * v.rise * (1 - v.claimed) * v.gapRecovered + v.sales * v.writeOff * v.deductionsRecovered,
  },
  {
    id: 'complaint',
    group: 'ai',
    name: 'Complaint (8D) agent',
    job: 'Pulls the job cards, inspection records and machine data for the lot and drafts the 8D report.',
    inputs: [
      { key: 'complaints', label: 'Customer complaints per year', unit: 'count', default: 24, scalesWithRevenue: true, role: 'key' },
      { key: 'debit', label: 'Average debit note per complaint', unit: 'rupee', default: 40000, role: 'key' },
      { key: 'reduction', label: 'Reduction from faster containment', unit: 'percent', default: 20, role: 'assumption' },
      { key: 'hours', label: 'Hours per 8D', unit: 'hours', default: 16, role: 'key' },
      { key: 'rate', label: 'Cost per hour', unit: 'rupee', default: 600, role: 'assumption' },
      { key: 'saved', label: 'Hours saved', unit: 'percent', default: 70, role: 'assumption' },
    ],
    // Overlap: with Edge · Inspect selected, the debit-note saving counts only the
    // complaints that remain after Inspect has caught its share on the line.
    overlapWith: 'inspect',
    value: (v, others) => {
      const caught = others.inspect?.caught ?? 0
      return v.complaints * (1 - caught) * v.debit * v.reduction + v.complaints * v.hours * v.rate * v.saved
    },
  },
  {
    id: 'inspect',
    group: 'edge',
    name: 'Edge · Inspect (vision)',
    job: 'Checks every part on the line against its own drawing.',
    inputs: [
      { key: 'sales', label: 'Annual sales to customers', unit: 'crore', default: 100, scalesWithRevenue: true, role: 'key' },
      { key: 'escape', label: 'Cost of rejections and debit notes from escapes', hint: 'share of sales', unit: 'percent', default: 0.6, role: 'key' },
      { key: 'caught', label: 'Share caught on the line', unit: 'percent', default: 70, role: 'assumption' },
      { key: 'inspectors', label: 'PDI inspectors', unit: 'count', default: 3, scalesWithRevenue: true, role: 'key' },
      { key: 'inspectorCost', label: 'Annual cost per inspector', unit: 'lakh', default: 3.6, role: 'assumption' },
      { key: 'freed', label: 'Share of inspector time freed', unit: 'percent', default: 50, role: 'assumption' },
    ],
    value: (v) => v.sales * v.escape * v.caught + v.inspectors * v.inspectorCost * v.freed,
  },
  {
    id: 'protect',
    group: 'edge',
    name: 'Edge · Protect (tool breakage)',
    job: 'Detects tool breakage in milliseconds and holds the machine.',
    inputs: [
      { key: 'machines', label: 'Machines connected', unit: 'count', default: 10, scalesWithRevenue: true, role: 'key' },
      { key: 'incidents', label: 'Tool-breakage / crash incidents per machine per year', unit: 'count', default: 6, role: 'key' },
      { key: 'cost', label: 'Cost per incident', hint: 'scrap + tool + downtime', unit: 'rupee', default: 15000, role: 'key' },
      { key: 'prevented', label: 'Share prevented', unit: 'percent', default: 60, role: 'assumption' },
    ],
    value: (v) => v.machines * v.incidents * v.cost * v.prevented,
  },
  {
    id: 'predict',
    group: 'edge',
    name: 'Edge · Predict (drift and stoppages)',
    job: 'Spots dimensions drifting and machines heading for a stop before it happens.',
    inputs: [
      { key: 'machines', label: 'Machines connected', unit: 'count', default: 10, scalesWithRevenue: true, role: 'key' },
      { key: 'stopHours', label: 'Unplanned stop hours per machine per year', unit: 'hours', default: 100, role: 'key' },
      { key: 'hourValue', label: 'Value of one machine hour', unit: 'rupee', default: 1500, role: 'key' },
      { key: 'stopsAvoided', label: 'Share avoided', unit: 'percent', default: 25, role: 'assumption' },
      { key: 'ncr', label: 'NCR scrap/rework from drift', hint: 'per year', unit: 'lakh', default: 4, scalesWithRevenue: true, role: 'assumption' },
      { key: 'ncrAvoided', label: 'Share avoided', unit: 'percent', default: 50, role: 'assumption' },
    ],
    value: (v) => v.machines * v.stopHours * v.hourValue * v.stopsAvoided + v.ncr * v.ncrAvoided,
  },
]

/* ------------------------------------------------------------------------
   OEM view: defaults at ₹2,000 crore revenue
   ------------------------------------------------------------------------ */

const OEM_AGENTS: readonly AgentDef[] = [
  {
    id: 'reuse',
    group: 'ai',
    name: 'Part reuse agent',
    job: 'Finds an existing part before a new part number is created.',
    inputs: [
      { key: 'newParts', label: 'New part numbers created per year', unit: 'count', default: 2000, scalesWithRevenue: true, role: 'key' },
      { key: 'duplicate', label: 'Share that duplicate an existing part', unit: 'percent', default: 15, role: 'key' },
      { key: 'costPerPart', label: 'Cost of one new part number', hint: 'design, tooling, approval, inventory, admin', unit: 'lakh', default: 1.5, role: 'key' },
      { key: 'caught', label: 'Share caught before release', unit: 'percent', default: 60, role: 'assumption' },
    ],
    value: (v) => v.newParts * v.duplicate * v.costPerPart * v.caught,
  },
  {
    id: 'benchmark',
    group: 'ai',
    name: 'Procurement benchmark agent',
    job: 'Sets a price benchmark for drawing-based bought parts from what you have paid before.',
    inputs: [
      { key: 'spend', label: 'Spend on drawing-based bought parts', unit: 'crore', default: 600, scalesWithRevenue: true, role: 'key' },
      { key: 'covered', label: 'Share of spend benchmarked each year', unit: 'percent', default: 30, role: 'key' },
      { key: 'saving', label: 'Average price reduction from benchmark evidence', unit: 'percent', default: 3, role: 'key' },
    ],
    value: (v) => v.spend * v.covered * v.saving,
  },
  {
    id: 'engdata',
    group: 'ai',
    name: 'Engineering data agent',
    job: 'Fills in part masters and BOM lines from the drawing and checks them for errors.',
    inputs: [
      { key: 'lines', label: 'Part masters / BOM lines created per year', unit: 'count', default: 20000, scalesWithRevenue: true, role: 'key' },
      { key: 'minutes', label: 'Minutes each', unit: 'minutes', default: 10, role: 'key' },
      { key: 'rate', label: 'Cost per hour', unit: 'rupee', default: 700, role: 'assumption' },
      { key: 'auto', label: 'Share automated', unit: 'percent', default: 70, role: 'assumption' },
      { key: 'rework', label: 'Data-error rework today', hint: 'per year', unit: 'lakh', default: 20, scalesWithRevenue: true, role: 'key' },
      { key: 'avoided', label: 'Share avoided', unit: 'percent', default: 50, role: 'assumption' },
    ],
    value: (v) => (v.lines * v.minutes / 60) * v.rate * v.auto + v.rework * v.avoided,
  },
  {
    id: 'change',
    group: 'ai',
    name: 'Change agent',
    job: 'Lists every part, drawing and stock item an engineering change affects.',
    inputs: [
      { key: 'changes', label: 'Engineering changes per year', unit: 'count', default: 300, scalesWithRevenue: true, role: 'key' },
      { key: 'cost', label: 'Average obsolete stock + rework per change', unit: 'rupee', default: 50000, role: 'key' },
      { key: 'avoided', label: 'Share avoided through complete impact lists', unit: 'percent', default: 40, role: 'key' },
    ],
    value: (v) => v.changes * v.cost * v.avoided,
  },
  {
    id: 'supplierquality',
    group: 'ai',
    name: 'Supplier quality agent',
    job: 'Puts together the evidence to recover supplier-caused quality costs from suppliers.',
    inputs: [
      { key: 'supplierCost', label: 'Supplier-caused quality cost per year', unit: 'crore', default: 4, scalesWithRevenue: true, role: 'key' },
      { key: 'recoveredToday', label: 'Share recovered from suppliers today', unit: 'percent', default: 40, role: 'assumption' },
      { key: 'extraRecovery', label: 'Extra share recovered with evidence', unit: 'points', default: 20, role: 'key' },
    ],
    // Overlap: with Edge · Inspect selected, only the cost Inspect does not catch is left to recover.
    // The founder's formula does not use `recoveredToday`; it is shown for context.
    overlapWith: 'inspect',
    value: (v, others) => v.supplierCost * v.extraRecovery * (1 - (others.inspect?.caught ?? 0)),
  },
  {
    id: 'inspect',
    group: 'edge',
    name: 'Edge · Inspect (assembly / incoming vision)',
    job: 'Checks parts at incoming inspection and on the assembly line.',
    inputs: [
      { key: 'escapeCost', label: 'Cost of escapes', hint: 'warranty + field + rework', unit: 'crore', default: 8, scalesWithRevenue: true, role: 'key' },
      { key: 'caught', label: 'Share caught on the line', unit: 'percent', default: 30, role: 'key' },
    ],
    value: (v) => v.escapeCost * v.caught,
  },
  {
    id: 'predict',
    group: 'edge',
    name: 'Edge · Predict (line stoppages)',
    job: 'Spots machines heading for a line stop before it happens.',
    inputs: [
      { key: 'stopHours', label: 'Unplanned line-stop hours per year', unit: 'hours', default: 300, scalesWithRevenue: true, role: 'key' },
      { key: 'hourValue', label: 'Value of one line hour', unit: 'lakh', default: 2, role: 'key' },
      { key: 'avoided', label: 'Share avoided', unit: 'percent', default: 20, role: 'key' },
    ],
    value: (v) => v.stopHours * v.hourValue * v.avoided,
  },
]

/* ------------------------------------------------------------------------
   The two views
   ------------------------------------------------------------------------ */

export const ROI_CONFIG = {
  supplier: {
    reference: 100,
    revenue: { min: 5, max: 2000, default: 100, chips: [25, 100, 500] },
    agents: SUPPLIER_AGENTS,
  },
  oem: {
    reference: 2000,
    revenue: { min: 100, max: 50000, default: 2000, chips: [500, 2000, 10000] },
    agents: OEM_AGENTS,
  },
} as const satisfies Record<'supplier' | 'oem', ViewConfig>

export type RoiView = keyof typeof ROI_CONFIG
