'use client'

import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { Button } from '@/components/Button'
import { CURRENCIES, ROI_CONFIG, type RoiView } from '@/content/roiConfig'
import { site } from '@/content/site'
import {
  bookingHref,
  clampRevenue,
  clearOverride,
  computeView,
  formatChip,
  formatPct,
  formatRevenue,
  hasOverrides,
  initialState,
  isOverridden,
  nudgeRevenue,
  parseNumber,
  positionToRevenue,
  revenueDefIn,
  revenueFromShown,
  revenueToPosition,
  revenueToShown,
  scaleMarks,
  setOverride,
  SLIDER_STEPS,
  spokenMoney,
  type AgentDef,
  type AgentResult,
  type CurrencyDef,
  type InputDef,
  type RevenueDef,
  type RoiState,
} from '@/lib/roi'
import { readCurrency, useCurrency } from './currency'
import { CountMoney, CountText, InputField, ResetIcon } from './parts'
import styles from './roi.module.css'

const ui = site.roi.ui
const GROUPS = ['ai', 'edge'] as const

/** `{n}`-style placeholders in the copy */
function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''))
}

/**
 * Each agent's tint in the stacked bar and its row swatch: signal blue mixed
 * with white, strongest first. Data marks, one per agent, not decoration.
 */
function tint(i: number, n: number): string {
  const strength = Math.round(100 - (70 * i) / Math.max(1, n - 1))
  return `color-mix(in srgb, var(--blue-signal) ${strength}%, var(--white))`
}

/**
 * A row's inputs sit on a grid of at least MIN_TRACKS equal tracks from 1024px,
 * so fields line up from agent to agent. An agent with fewer inputs gives its
 * spare tracks to its longest labels, one at a time and at most MAX_SPAN each,
 * so no field grows wider than two tracks.
 */
const MIN_TRACKS = 6
const MAX_SPAN = 2

function fieldSpans(inputs: readonly InputDef[], tracks: number): number[] {
  const spans = inputs.map(() => 1)
  const size = (d: InputDef) => d.label.length + (d.hint ? d.hint.length + 1 : 0)
  const longest = inputs.map((_, i) => i).sort((x, y) => size(inputs[y]) - size(inputs[x]))
  let spare = Math.min(tracks - inputs.length, inputs.length * (MAX_SPAN - 1))
  for (let k = 0; spare > 0; k++, spare--) spans[longest[k % longest.length]]++
  return spans
}

/**
 * The ROI calculator (founder, supplier round; dense after review): revenue on
 * one line, then a matrix with one row per agent under Utopian AI and Utopian
 * Edge, every input shown as an editable field (no hidden assumptions), then a
 * totals bar that stays at the foot of the screen while the calculator is on
 * it. All state is here; nothing is mirrored to the URL (the view switch uses
 * the hash).
 *
 * The currency (CurrencyToggle, shared by both views) only changes how money is
 * shown and read back: the state keeps revenue in ₹ crore and every input in
 * its ₹ unit, so switching keeps the visitor's numbers and edits.
 */
export function RoiCalculator({ view, idBase }: { view: RoiView; idBase: string }) {
  const config = ROI_CONFIG[view]
  const [state, setState] = useState<RoiState>(() => initialState(config))
  const result = useMemo(() => computeView(config, state), [config, state])
  const n = config.agents.length
  const cur = CURRENCIES[useCurrency()]

  const byId = useMemo(() => new Map(result.agents.map((a) => [a.id, a])), [result])
  const edited = hasOverrides(state.overrides)

  const setRevenue = (revenue: number) => setState((s) => ({ ...s, revenue }))

  // A visitor who arrives with USD or JPY chosen starts at that currency's round
  // default ($10M, ¥2B), not at ₹100 crore converted; later switches convert only
  useEffect(() => {
    const c = CURRENCIES[readCurrency()]
    if (c.code === 'INR') return
    const start = revenueFromShown(revenueDefIn(config, c).default, c)
    setState((s) => (s.revenue === config.revenue.default ? { ...s, revenue: start } : s))
  }, [config])

  const resetAll = (
    <button
      type="button"
      disabled={!edited}
      onClick={() => setState((s) => ({ ...s, overrides: {} }))}
      className={`${styles.tap} -mr-2 inline-flex items-center gap-2 px-2 t-label text-ink transition-colors duration-[var(--t-fast)] hover:text-blue-signal disabled:text-ink-muted disabled:hover:text-ink-muted`}
    >
      <ResetIcon />
      {ui.resetAll}
    </button>
  )

  return (
    <div className="mt-6 md:mt-8">
      <RevenueControl revenue={state.revenue} r={revenueDefIn(config, cur)} cur={cur} idBase={idBase} onChange={setRevenue} />

      <div className="mt-6 bg-white">
        {GROUPS.map((group, gi) => {
          const agents = config.agents.filter((a) => a.group === group)
          if (!agents.length) return null
          const gid = `${idBase}-group-${group}`
          return (
            <div key={group} className={gi === 0 ? '' : 'mt-5 md:mt-6'}>
              {/* The group's title; over the first group, the column heads (from 1440px) and Reset all */}
              <div className={styles.groupHead}>
                <h3 id={gid} className="t-label text-ink">
                  {ui.groups[group]}
                </h3>
                {gi === 0 ? (
                  <>
                    <div className={styles.headInputs}>
                      <span aria-hidden className={`${styles.colHead} t-micro text-ink-muted`}>
                        {ui.columns.inputs}
                      </span>
                      {resetAll}
                    </div>
                    <span aria-hidden className={`${styles.colHead} t-micro text-right text-ink-muted`}>
                      {ui.columns.value}
                    </span>
                  </>
                ) : null}
              </div>
              <div role="group" aria-labelledby={gid}>
                <ul>
                  {agents.map((agent) => {
                    const i = config.agents.indexOf(agent)
                    return (
                      <AgentRow
                        key={agent.id}
                        agent={agent}
                        res={byId.get(agent.id)!}
                        swatch={tint(i, n)}
                        cur={cur}
                        idBase={`${idBase}-${agent.id}`}
                        overrides={state.overrides[agent.id] ?? {}}
                        onSelect={(on) => setState((s) => ({ ...s, selected: { ...s.selected, [agent.id]: on } }))}
                        onEdit={(key, value) =>
                          setState((s) => ({ ...s, overrides: setOverride(s.overrides, agent.id, key, value) }))
                        }
                        onReset={(key) => setState((s) => ({ ...s, overrides: clearOverride(s.overrides, agent.id, key) }))}
                      />
                    )
                  })}
                </ul>
              </div>
            </div>
          )
        })}
      </div>

      <TotalsBar view={view} state={state} cur={cur} agents={config.agents} results={result.agents} total={result.total} share={result.share} count={result.selectedCount} />
    </div>
  )
}

/* ------------------------------------------------------------------------
   Revenue: field, log-scale slider over a drawn scale, quick picks
   ------------------------------------------------------------------------ */

function RevenueControl({
  revenue,
  r,
  cur,
  idBase,
  onChange,
}: {
  /** ₹ crore */
  revenue: number
  /** Range and chips in the currency's revenue unit */
  r: RevenueDef
  cur: CurrencyDef
  idBase: string
  /** ₹ crore */
  onChange: (revenue: number) => void
}) {
  const [text, setText] = useState<string | null>(null)
  // Everything here works in the shown unit (₹ crore, $ million, ¥ billion), so
  // the slider's steps, arrow keys, chips and scale are round in that currency
  const shown = revenueToShown(revenue, cur)
  const set = (v: number) => onChange(revenueFromShown(v, cur))
  const pos = revenueToPosition(r, shown)
  const marks = useMemo(() => scaleMarks(r), [r])
  const labelId = `${idBase}-revenue-label`
  const fieldId = `${idBase}-revenue`
  const unitId = `${idBase}-revenue-unit`

  const commitText = () => {
    const v = text === null ? null : parseNumber(text)
    if (v !== null && v > 0) set(clampRevenue(r, v))
    setText(null)
  }

  const onSliderKey = (e: KeyboardEvent<HTMLInputElement>) => {
    const step: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 100, PageDown: -100 }
    if (e.key in step) {
      e.preventDefault()
      set(nudgeRevenue(r, shown, step[e.key]))
    } else if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault()
      set(e.key === 'Home' ? r.min : r.max)
    }
  }

  // Scale labels: every mark on tablets and from 1280px; on phones and from 1024 to
  // 1279px, where the slider is short, the decades only, clear of the ends
  const at = (v: number) => revenueToPosition(r, v) / SLIDER_STEPS
  const phoneLabel = (v: number) =>
    v === r.min || v === r.max || (Number.isInteger(Math.log10(v)) && at(v) > 0.15 && at(v) < 0.85)
  // The last label is set flush right, so a mark within a tenth of the end loses its
  // label rather than running into it (5,000 before 10,000 in the Supplier range)
  const nearEnd = (v: number) => v !== r.max && at(v) > 0.9

  return (
    <div className={`${styles.revenue} bg-white`}>
      <label id={labelId} htmlFor={fieldId} className={`${styles.revenueLabel} t-label text-ink`}>
        {ui.revenue}
      </label>

      <div className={styles.revenueField}>
        <div className="flex h-11 w-[12.5rem] items-center gap-2 border border-ink bg-white px-3 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-blue-signal lg:w-full">
          <span aria-hidden className="t-title text-ink-muted">
            {cur.symbol}
          </span>
          <input
            id={fieldId}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            spellCheck={false}
            aria-describedby={unitId}
            value={text ?? formatRevenue(shown, cur)}
            onChange={(e) => {
              setText(e.target.value)
              const v = parseNumber(e.target.value)
              if (v !== null && v >= r.min && v <= r.max) set(v)
            }}
            onBlur={commitText}
            onKeyDown={(e) => {
              if (e.key === 'Enter') e.currentTarget.blur()
            }}
            className="h-full w-full min-w-0 bg-transparent text-right t-title tabular-nums text-ink outline-none"
          />
          <span id={unitId} className="t-small text-ink-muted">
            {ui.revenueUnit[cur.code]}
          </span>
        </div>
      </div>

      <div className={styles.revenueSlider}>
        <div className="relative">
          {/* The drawn scale: a 6px bar (founder: the 1px track was "way too thin"), inset by
              half the thumb so marks sit under its centre */}
          <div aria-hidden className="pointer-events-none absolute inset-x-[8px] inset-y-0">
            <div className="absolute inset-x-0 top-[calc(50%-3px)] h-1.5 bg-line" />
            <div
              className="absolute inset-x-0 top-[calc(50%-3px)] h-1.5 origin-left bg-blue-signal"
              style={{ transform: `scaleX(${pos / SLIDER_STEPS})` }}
            />
            {marks.map((m) => (
              <div key={m} className="absolute top-[calc(50%+6px)] h-1.5 w-px bg-line-strong" style={{ left: `${at(m) * 100}%` }} />
            ))}
          </div>
          <input
            type="range"
            min={0}
            max={SLIDER_STEPS}
            step={1}
            value={pos}
            aria-labelledby={labelId}
            aria-valuetext={fill(ui.revenueSpoken[cur.code], { n: formatRevenue(shown, cur) })}
            onChange={(e) => set(positionToRevenue(r, Number(e.target.value)))}
            onKeyDown={onSliderKey}
            className={styles.range}
          />
        </div>
        <div aria-hidden className="relative mx-[8px] mt-1 h-3 t-micro text-ink-muted">
          {marks.map((m, i) => {
            const edge = i === 0 ? 'translate-x-0' : i === marks.length - 1 ? '-translate-x-full' : '-translate-x-1/2'
            return (
              <span
                key={m}
                className={`absolute top-0 whitespace-nowrap ${edge} ${nearEnd(m) ? 'hidden' : phoneLabel(m) ? '' : 'max-md:hidden lg:max-xl:hidden'}`}
                style={{ left: `${at(m) * 100}%` }}
              >
                {formatRevenue(m, cur)}
              </span>
            )
          })}
        </div>
      </div>

      <div role="group" aria-label={ui.chipsLabel} className={`${styles.revenueChips} grid grid-cols-3 gap-2 md:flex`}>
        {r.chips.map((c) => {
          const on = Math.abs(shown - c) <= c * 1e-9
          return (
            <button
              key={c}
              type="button"
              aria-pressed={on}
              onClick={() => set(c)}
              className={`min-h-11 whitespace-nowrap border px-1 t-label transition-colors max-md:tracking-[0.04em] md:px-3 duration-[var(--t-fast)] ${
                on ? 'border-blue-signal text-blue-signal' : 'border-line-strong text-ink hover:border-ink'
              }`}
            >
              {fill(ui.chip[cur.code], { n: formatChip(c, cur) })}
            </button>
          )
        })}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------------
   One agent: checkbox, name and job; every input; the annual value
   ------------------------------------------------------------------------ */

function AgentRow({
  agent,
  res,
  swatch,
  cur,
  idBase,
  overrides,
  onSelect,
  onEdit,
  onReset,
}: {
  agent: AgentDef
  res: AgentResult
  swatch: string
  cur: CurrencyDef
  idBase: string
  overrides: Readonly<Record<string, number>>
  onSelect: (on: boolean) => void
  onEdit: (key: string, value: number) => void
  onReset: (key: string) => void
}) {
  const ids = { check: `${idBase}-on`, job: `${idBase}-job` }
  const dim = !res.selected
  const tracks = Math.max(agent.inputs.length, MIN_TRACKS)
  const spans = fieldSpans(agent.inputs, tracks)

  return (
    <li className={`${styles.row} border-b border-line`}>
      <div className={styles.cellAgent}>
        {/* 44px target around the 16px box, which sits on the name's first line */}
        <label className="-mx-3.5 -mb-3.5 -mt-[11px] grid size-11 place-items-center">
          <input
            id={ids.check}
            type="checkbox"
            checked={res.selected}
            onChange={(e) => onSelect(e.target.checked)}
            aria-describedby={ids.job}
            className={styles.check}
          />
        </label>
        {/* Name over job; from 768 to 1439px one run of text, the job after the name */}
        <div>
          <label
            htmlFor={ids.check}
            className={`${styles.agentName} text-[1rem] font-medium leading-[1.35] tracking-[-0.005em] transition-colors duration-[var(--t-fast)] ${dim ? 'text-ink-muted' : 'text-ink'}`}
          >
            {agent.name}
          </label>{' '}
          <p id={ids.job} className={`${styles.agentJob} t-small text-ink-muted`}>
            {agent.job}
          </p>
        </div>
      </div>

      <div className={styles.cellValue}>
        <p
          className={`flex items-baseline gap-2 text-[1.25rem] font-medium leading-[1.2] tracking-[-0.01em] tabular-nums transition-colors duration-[var(--t-fast)] md:justify-end ${
            dim ? 'text-ink-muted' : 'text-ink'
          }`}
        >
          <span
            aria-hidden
            className="size-2 flex-none self-center border transition-colors duration-[var(--t-fast)]"
            style={dim ? { borderColor: 'var(--line-strong)' } : { background: swatch, borderColor: swatch }}
          />
          <span className="sr-only">
            {ui.annualValue}: {spokenMoney(res.value, cur)}
          </span>
          <span aria-hidden className="whitespace-nowrap">
            <CountMoney value={res.value} currency={cur} unitClassName="text-[0.875rem] font-normal tracking-normal text-ink-muted" />
          </span>
        </p>
        {res.adjusted ? <p className="t-micro mt-1 text-blue-signal">{ui.overlap}</p> : null}
      </div>

      <div className={styles.cellInputs} style={{ '--tracks': tracks } as CSSProperties}>
        {agent.inputs.map((def, k) => {
          const edited = isOverridden({ [agent.id]: overrides }, agent.id, def.key)
          return (
            <InputField
              key={def.key}
              id={`${idBase}-${def.key}`}
              def={def}
              value={res.inputs[def.key]}
              currency={cur}
              edited={edited}
              dim={dim}
              span={spans[k]}
              editedText={ui.edited}
              resetLabel={fill(def.scalesWithRevenue ? ui.resetInput : ui.resetInputFixed, { label: def.label })}
              onCommit={(v) => onEdit(def.key, v)}
              onReset={() => onReset(def.key)}
            />
          )
        })}
      </div>
    </li>
  )
}

/* ------------------------------------------------------------------------
   Totals bar: sticky at the foot of the screen while the calculator is on it
   ------------------------------------------------------------------------ */

function TotalsBar({
  view,
  state,
  cur,
  agents,
  results,
  total,
  share,
  count,
}: {
  view: RoiView
  state: RoiState
  cur: CurrencyDef
  agents: readonly AgentDef[]
  results: AgentResult[]
  total: number
  share: number
  count: number
}) {
  const s = site.roi
  const n = agents.length
  const shareText = (x: number) => fill(ui.share, { pct: formatPct(x) })

  // Announced politely, once the numbers settle (a slider drag is one message)
  const spoken = `${ui.total}: ${spokenMoney(total, cur)}, ${shareText(share)}`
  const [announce, setAnnounce] = useState(spoken)
  useEffect(() => {
    const t = setTimeout(() => setAnnounce(spoken), 700)
    return () => clearTimeout(t)
  }, [spoken])

  const href = bookingHref(s.cta.href, {
    agents: results.filter((a) => a.selected).map((a) => a.id),
    total,
    revenue: state.revenue,
    view,
    currency: cur.code,
  })

  // While the bar is stuck on the frame line (tablets up), a white band fills the
  // margin under it so rows never show through; at rest the band goes, so the
  // construction lines run on below. The sentinel marks where the bar rests.
  const barRef = useRef<HTMLDivElement>(null)
  const restRef = useRef<HTMLDivElement>(null)
  const [stuck, setStuck] = useState(false)
  useEffect(() => {
    const bar = barRef.current
    const rest = restRef.current
    if (!bar || !rest) return
    let io: IntersectionObserver | null = null
    const observe = () => {
      io?.disconnect()
      const inset = parseFloat(getComputedStyle(bar).bottom) || 0
      io = new IntersectionObserver(
        ([e]) => setStuck(!e.isIntersecting && e.boundingClientRect.top > (e.rootBounds?.bottom ?? innerHeight)),
        { rootMargin: `0px 0px -${inset}px 0px` },
      )
      io.observe(rest)
    }
    observe()
    addEventListener('resize', observe)
    return () => {
      io?.disconnect()
      removeEventListener('resize', observe)
    }
  }, [])

  // Stacked shares: each segment is a full-width bar moved and scaled (transform only)
  const positive = results.map((a) => (a.selected ? Math.max(0, a.value) : 0))
  const sum = positive.reduce((x, y) => x + y, 0)
  let cum = 0
  const segments = positive.map((v, i) => {
    const w = sum > 0 ? v / sum : 0
    const seg = { start: cum, width: w, colour: tint(i, n) }
    cum += w
    return seg
  })

  return (
    <>
      <div ref={barRef} className="sticky bottom-0 z-20 -mx-(--content-x) mt-6 border-t border-line-strong bg-white px-(--content-x) py-2.5 md:bottom-(--margin) md:-mx-(--gutter) md:border-b md:px-(--gutter) md:py-3">
        {/* From tablets the bar stands on the frame's bottom line; white below it, so rows never show through the margin band */}
        {stuck ? <div aria-hidden className="absolute inset-x-0 top-full hidden h-(--margin) bg-white md:block" /> : null}
        <p className="sr-only" aria-live="polite" aria-atomic="true">
          {announce}
        </p>
        <div className={styles.totals}>
          <p className={`${styles.totLabel} t-label text-ink-muted max-md:text-[0.625rem] max-md:tracking-[0.04em]`}>{ui.total}</p>
          <p className={`${styles.totCount} t-label text-ink-muted max-md:text-[0.625rem] max-md:tracking-[0.04em]`}>
            {fill(ui.selected, { n: count, total: n })}
          </p>

          <div aria-hidden className={`${styles.totValue} mt-0.5 flex flex-wrap items-baseline gap-x-3 gap-y-0.5`}>
            <span className="whitespace-nowrap text-[1.5rem] font-medium leading-[1.15] tracking-[-0.015em] tabular-nums text-ink md:text-[1.75rem]">
              <CountMoney value={total} currency={cur} unitClassName="text-[1.0625rem] font-normal tracking-normal text-ink-muted" />
            </span>
            <span className="t-small text-ink-muted">
              <CountText value={share} format={shareText} />
            </span>
          </div>

          <div aria-hidden className={`${styles.totBar} mt-2 md:mt-1 lg:mt-0`}>
            <div className="relative h-2 overflow-hidden border border-line-strong">
              {segments.map((seg, i) => (
                <div
                  key={agents[i].id}
                  className="absolute inset-y-0 left-0 w-full origin-left transition-transform duration-[var(--t-base)] ease-out"
                  style={{ background: seg.colour, transform: `translateX(${seg.start * 100}%) scaleX(${seg.width})` }}
                />
              ))}
              {/* 1px white joints between segments */}
              {segments.slice(0, -1).map((seg, i) => (
                <div
                  key={`j-${agents[i].id}`}
                  className="absolute inset-y-0 left-0 w-full transition-transform duration-[var(--t-base)] ease-out"
                  style={{ transform: `translateX(${(seg.start + seg.width) * 100}%)`, opacity: seg.width > 0 ? 1 : 0 }}
                >
                  <div className="h-full w-px bg-white" />
                </div>
              ))}
            </div>
          </div>

          <p className={`${styles.totNote} t-small mt-1.5 text-ink-muted max-md:text-[0.8125rem] max-md:leading-[1.4] md:mt-1 lg:mt-1.5 lg:leading-[1.3]`}>{s.pricingNote}</p>

          <div className={`${styles.totCta} mt-2 md:mt-0`}>
            <Button href={href} label={s.cta.label} className="w-full justify-between md:w-auto" />
          </div>
        </div>
      </div>
      <div ref={restRef} aria-hidden className="h-px" />
    </>
  )
}
