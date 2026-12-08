'use client'

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { Button } from '@/components/Button'
import { ROI_CONFIG, type RoiView } from '@/content/roiConfig'
import { site } from '@/content/site'
import {
  bookingHref,
  clampRevenue,
  clearOverride,
  computeView,
  formatCrore,
  formatInr,
  formatPct,
  hasOverrides,
  initialState,
  isOverridden,
  nudgeRevenue,
  parseNumber,
  positionToRevenue,
  revenueToPosition,
  scaleMarks,
  setOverride,
  SLIDER_STEPS,
  type AgentDef,
  type AgentResult,
  type RevenueDef,
  type RoiState,
} from '@/lib/roi'
import { CountInr, CountText, InputField, PlusMinus, ResetIcon } from './parts'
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
 * The ROI calculator (founder, supplier round): revenue first, then a matrix of
 * agents grouped under Utopian AI and Utopian Edge, then a totals bar that
 * stays at the foot of the screen while the calculator is on it. All state is
 * here; nothing is mirrored to the URL (the view switch uses the hash).
 */
export function RoiCalculator({ view, idBase }: { view: RoiView; idBase: string }) {
  const config = ROI_CONFIG[view]
  const [state, setState] = useState<RoiState>(() => initialState(config))
  const [open, setOpen] = useState<Record<string, boolean>>({})
  const result = useMemo(() => computeView(config, state), [config, state])
  const n = config.agents.length

  const byId = useMemo(() => new Map(result.agents.map((a) => [a.id, a])), [result])
  const edited = hasOverrides(state.overrides)

  const setRevenue = (revenue: number) => setState((s) => ({ ...s, revenue }))

  return (
    <div className="mt-10 md:mt-12 lg:mt-14">
      <RevenueControl revenue={state.revenue} r={config.revenue} idBase={idBase} onChange={setRevenue} />

      <div className="mt-8 bg-white md:mt-10">
        <div className="flex min-h-11 items-center justify-end">
          <button
            type="button"
            disabled={!edited}
            onClick={() => setState((s) => ({ ...s, overrides: {} }))}
            className="-mr-2 inline-flex min-h-11 items-center gap-2 px-2 t-label text-ink transition-colors duration-[var(--t-fast)] hover:text-blue-signal disabled:text-ink-muted disabled:hover:text-ink-muted"
          >
            <ResetIcon />
            {ui.resetAll}
          </button>
        </div>

        {/* Column heads, from 1280px; the rows carry their own labels */}
        <div aria-hidden className={`${styles.head} border-b border-line pb-3 pt-2 t-micro text-ink-muted`}>
          <span />
          <span>{ui.columns.agent}</span>
          <span>{ui.columns.inputs}</span>
          <span />
          <span className="text-right">{ui.columns.value}</span>
        </div>

        {GROUPS.map((group) => {
          const agents = config.agents.filter((a) => a.group === group)
          if (!agents.length) return null
          const gid = `${idBase}-group-${group}`
          return (
            <div key={group} role="group" aria-labelledby={gid} className="mt-8 first-of-type:mt-6 md:mt-10">
              <h3 id={gid} className="t-label border-b border-ink pb-3 text-ink">
                {ui.groups[group]}
              </h3>
              <ul>
                {agents.map((agent) => {
                  const i = config.agents.indexOf(agent)
                  return (
                    <AgentRow
                      key={agent.id}
                      agent={agent}
                      res={byId.get(agent.id)!}
                      swatch={tint(i, n)}
                      idBase={`${idBase}-${agent.id}`}
                      overrides={state.overrides[agent.id] ?? {}}
                      open={!!open[agent.id]}
                      onOpen={(o) => setOpen((s) => ({ ...s, [agent.id]: o }))}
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
          )
        })}
      </div>

      <TotalsBar view={view} state={state} agents={config.agents} results={result.agents} total={result.total} share={result.share} count={result.selectedCount} />
    </div>
  )
}

/* ------------------------------------------------------------------------
   Revenue: field, log-scale slider over a drawn scale, quick picks
   ------------------------------------------------------------------------ */

function RevenueControl({
  revenue,
  r,
  idBase,
  onChange,
}: {
  revenue: number
  r: RevenueDef
  idBase: string
  onChange: (revenue: number) => void
}) {
  const [text, setText] = useState<string | null>(null)
  const pos = revenueToPosition(r, revenue)
  const marks = useMemo(() => scaleMarks(r), [r])
  const labelId = `${idBase}-revenue-label`
  const fieldId = `${idBase}-revenue`
  const unitId = `${idBase}-revenue-unit`

  const commitText = () => {
    const v = text === null ? null : parseNumber(text)
    if (v !== null && v > 0) onChange(clampRevenue(r, v))
    setText(null)
  }

  const onSliderKey = (e: KeyboardEvent<HTMLInputElement>) => {
    const step: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 100, PageDown: -100 }
    if (e.key in step) {
      e.preventDefault()
      onChange(nudgeRevenue(r, revenue, step[e.key]))
    } else if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault()
      onChange(e.key === 'Home' ? r.min : r.max)
    }
  }

  // Scale labels: every mark from tablets; on phones the decades only, clear of the ends
  const at = (v: number) => revenueToPosition(r, v) / SLIDER_STEPS
  const phoneLabel = (v: number) =>
    v === r.min || v === r.max || (Number.isInteger(Math.log10(v)) && at(v) > 0.15 && at(v) < 0.85)

  return (
    <div className={`${styles.revenue} bg-white`}>
      <label id={labelId} htmlFor={fieldId} className={`${styles.revenueLabel} t-label text-ink`}>
        {ui.revenue}
      </label>

      <div className={styles.revenueField}>
        <div className="flex h-11 w-[12.5rem] items-center gap-2 border border-ink bg-white px-3 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-blue-signal">
          <span aria-hidden className="t-title text-ink-muted">
            ₹
          </span>
          <input
            id={fieldId}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            spellCheck={false}
            aria-describedby={unitId}
            value={text ?? formatCrore(revenue)}
            onChange={(e) => {
              setText(e.target.value)
              const v = parseNumber(e.target.value)
              if (v !== null && v >= r.min && v <= r.max) onChange(v)
            }}
            onBlur={commitText}
            onKeyDown={(e) => {
              if (e.key === 'Enter') e.currentTarget.blur()
            }}
            className="h-full w-full min-w-0 bg-transparent text-right t-title tabular-nums text-ink outline-none"
          />
          <span id={unitId} className="t-small text-ink-muted">
            {ui.revenueUnit}
          </span>
        </div>
      </div>

      <div className={styles.revenueSlider}>
        <div className="relative">
          {/* The drawn scale: inset by half the thumb so marks sit under its centre */}
          <div aria-hidden className="pointer-events-none absolute inset-x-[6px] inset-y-0">
            <div className="absolute inset-x-0 top-1/2 h-px bg-line-strong" />
            <div
              className="absolute inset-x-0 top-1/2 h-px origin-left bg-blue-signal"
              style={{ transform: `scaleX(${pos / SLIDER_STEPS})` }}
            />
            {marks.map((m) => (
              <div key={m} className="absolute top-[calc(50%+5px)] h-1.5 w-px bg-line-strong" style={{ left: `${at(m) * 100}%` }} />
            ))}
          </div>
          <input
            type="range"
            min={0}
            max={SLIDER_STEPS}
            step={1}
            value={pos}
            aria-labelledby={labelId}
            aria-valuetext={fill(ui.revenueSpoken, { n: formatCrore(revenue) })}
            onChange={(e) => onChange(positionToRevenue(r, Number(e.target.value)))}
            onKeyDown={onSliderKey}
            className={styles.range}
          />
        </div>
        <div aria-hidden className="relative mx-[6px] mt-1 h-3 t-micro text-ink-muted">
          {marks.map((m, i) => {
            const edge = i === 0 ? 'translate-x-0' : i === marks.length - 1 ? '-translate-x-full' : '-translate-x-1/2'
            return (
              <span
                key={m}
                className={`absolute top-0 whitespace-nowrap ${edge} ${phoneLabel(m) ? '' : 'max-md:hidden'}`}
                style={{ left: `${at(m) * 100}%` }}
              >
                {formatCrore(m)}
              </span>
            )
          })}
        </div>
      </div>

      <div role="group" aria-label={ui.chipsLabel} className={`${styles.revenueChips} grid grid-cols-3 gap-2 md:flex`}>
        {r.chips.map((c) => {
          const on = c === revenue
          return (
            <button
              key={c}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(c)}
              className={`min-h-11 whitespace-nowrap border px-2 t-label transition-colors md:px-3.5 duration-[var(--t-fast)] ${
                on ? 'border-blue-signal text-blue-signal' : 'border-line-strong text-ink hover:border-ink'
              }`}
            >
              {fill(ui.chip, { n: formatCrore(c) })}
            </button>
          )
        })}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------------
   One agent
   ------------------------------------------------------------------------ */

function AgentRow({
  agent,
  res,
  swatch,
  idBase,
  overrides,
  open,
  onOpen,
  onSelect,
  onEdit,
  onReset,
}: {
  agent: AgentDef
  res: AgentResult
  swatch: string
  idBase: string
  overrides: Readonly<Record<string, number>>
  open: boolean
  onOpen: (open: boolean) => void
  onSelect: (on: boolean) => void
  onEdit: (key: string, value: number) => void
  onReset: (key: string) => void
}) {
  const keys = agent.inputs.filter((i) => i.role === 'key')
  const assumptions = agent.inputs.filter((i) => i.role === 'assumption')
  const ids = { check: `${idBase}-on`, job: `${idBase}-job`, keys: `${idBase}-keys`, assum: `${idBase}-assumptions` }
  const dim = !res.selected
  const hiddenEdits = assumptions.some((i) => i.key in overrides)
  const anyEdits = Object.keys(overrides).length > 0

  const field = (def: AgentDef['inputs'][number]) => {
    const edited = isOverridden({ [agent.id]: overrides }, agent.id, def.key)
    return (
      <InputField
        key={def.key}
        id={`${idBase}-${def.key}`}
        def={def}
        value={res.inputs[def.key]}
        edited={edited}
        dim={dim}
        editedText={ui.edited}
        resetLabel={fill(ui.resetInput, { label: def.label })}
        onCommit={(v) => onEdit(def.key, v)}
        onReset={() => onReset(def.key)}
      />
    )
  }

  return (
    <li className={`${styles.row} border-b border-line py-5 md:py-6`} data-open={open || undefined}>
      <div className={styles.cellCheck}>
        {/* 44px target around the 16px box, which sits on the name's first line */}
        <label className="-m-3.5 mt-[-0.5rem] grid size-11 place-items-center">
          <input
            id={ids.check}
            type="checkbox"
            checked={res.selected}
            onChange={(e) => onSelect(e.target.checked)}
            aria-describedby={ids.job}
            className={styles.check}
          />
        </label>
      </div>

      <div className={styles.cellAgent}>
        <label htmlFor={ids.check} className={`t-title block transition-colors duration-[var(--t-fast)] ${dim ? 'text-ink-muted' : 'text-ink'}`}>
          {agent.name}
        </label>
        <p id={ids.job} className="t-small measure mt-1 text-ink-muted">
          {agent.job}
        </p>
      </div>

      <div className={styles.cellValue}>
        <div className="flex items-start justify-between gap-4 md:block md:text-right">
          <div>
            <p
              className={`flex items-baseline gap-2 text-[1.375rem] font-medium leading-[1.15] tracking-[-0.01em] tabular-nums transition-colors duration-[var(--t-fast)] md:justify-end xl:text-[1.5rem] ${
                dim ? 'text-ink-muted' : 'text-ink'
              }`}
            >
              <span
                aria-hidden
                className="size-2 flex-none self-center border transition-colors duration-[var(--t-fast)]"
                style={dim ? { borderColor: 'var(--line-strong)' } : { background: swatch, borderColor: swatch }}
              />
              <span className="sr-only">{ui.annualValue}: </span>
              <span className="whitespace-nowrap">
                <CountInr value={res.value} unitClassName="text-[0.9375rem] font-normal tracking-normal text-ink-muted" />
              </span>
            </p>
            {res.adjusted ? <p className="t-micro mt-1.5 text-blue-signal md:text-right">{ui.overlap}</p> : null}
          </div>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={assumptions.length ? `${ids.keys} ${ids.assum}` : ids.keys}
            onClick={() => onOpen(!open)}
            className="-mr-1 inline-flex min-h-11 flex-none items-center gap-2 border border-line-strong px-3 t-label text-ink md:hidden"
          >
            {anyEdits && !open ? <span aria-hidden className="size-[5px] bg-blue-signal" /> : null}
            {ui.adjust}
            <PlusMinus open={open} />
          </button>
        </div>
      </div>

      <div id={ids.keys} className={styles.cellKeys}>
        <div className="flex flex-col gap-2.5">{keys.map(field)}</div>
      </div>

      {assumptions.length ? (
        <>
          <div className={styles.cellToggle}>
            <button
              type="button"
              aria-expanded={open}
              aria-controls={ids.assum}
              onClick={() => onOpen(!open)}
              className="-ml-2 inline-flex min-h-8 items-center gap-2 px-2 t-label text-ink transition-colors duration-[var(--t-fast)] hover:text-blue-signal xl:-mt-0.5"
            >
              {hiddenEdits && !open ? <span aria-hidden className="size-[5px] bg-blue-signal" /> : null}
              {ui.assumptions}
              <span className="text-ink-muted">{assumptions.length}</span>
              <PlusMinus open={open} />
            </button>
          </div>
          <div id={ids.assum} className={styles.cellAssum}>
            <p className="t-micro mb-2.5 border-t border-dashed border-line-strong pt-3 text-ink-muted max-md:mt-4 md:hidden">
              {ui.assumptions}
            </p>
            <div className="flex flex-col gap-2.5 md:border-t md:border-dashed md:border-line-strong md:pt-3 xl:mt-3">
              {assumptions.map(field)}
            </div>
          </div>
        </>
      ) : null}
    </li>
  )
}

/* ------------------------------------------------------------------------
   Totals bar: sticky at the foot of the screen while the calculator is on it
   ------------------------------------------------------------------------ */

function TotalsBar({
  view,
  state,
  agents,
  results,
  total,
  share,
  count,
}: {
  view: RoiView
  state: RoiState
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
  const spoken = `${ui.total}: ${formatInr(total)}, ${shareText(share)}`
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
      <div ref={barRef} className="sticky bottom-0 z-20 -mx-(--content-x) mt-10 border-t border-line-strong bg-white px-(--content-x) py-2.5 md:bottom-(--margin) md:-mx-(--gutter) md:mt-12 md:border-b md:px-(--gutter) md:py-4">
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
            <span className="whitespace-nowrap text-[1.5rem] font-medium leading-[1.15] tracking-[-0.015em] tabular-nums text-ink md:text-[1.875rem]">
              <CountInr value={total} unitClassName="text-[1.0625rem] font-normal tracking-normal text-ink-muted" />
            </span>
            <span className="t-small text-ink-muted">
              <CountText value={share} format={shareText} />
            </span>
          </div>

          <div aria-hidden className={`${styles.totBar} mt-2 md:mt-1`}>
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

          <p className={`${styles.totNote} t-small mt-1.5 text-ink-muted max-md:text-[0.8125rem] max-md:leading-[1.4] md:mt-1`}>{s.pricingNote}</p>

          <div className={`${styles.totCta} mt-2 md:mt-0`}>
            <Button href={href} label={s.cta.label} className="w-full justify-between md:w-auto" />
          </div>
        </div>
      </div>
      <div ref={restRef} aria-hidden className="h-px" />
    </>
  )
}
