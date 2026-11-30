import { site, type IntegrationGroup } from '@/content/site'

const page = site.integrationsPage
const { groups, directions } = site.integrations

/*
 * Both tables are real tables with their roles stated, so they stay tables to
 * assistive technology when phones set their rows as blocks. Hairline rows,
 * no fills, a mono first column. From 768px they are laid out as tables; below
 * it each row is a block and every value carries its column head as a small
 * mono label (hidden from assistive technology, which has the real heads), so
 * nothing scrolls sideways.
 */

const HEAD = 't-micro py-2.5 pr-6 text-left align-bottom font-normal text-ink-muted last:pr-0'
const CELL = 'max-md:block md:py-3.5 md:pr-6 md:align-baseline md:last:pr-0'

/** The column head repeated inside a cell on phones */
function PhoneHead({ children, className = '' }: { children: string; className?: string }) {
  return (
    <span aria-hidden className={`t-micro block text-ink-muted md:hidden ${className}`}>
      {children}
    </span>
  )
}

/** Section 02: what each kind of system holds today and what it gains, in `gains.order` */
export function GainsTable() {
  const [system, holds, gains] = page.gains.columns
  const rows = page.gains.order
    .map((tag) => groups.find((g) => g.tag === tag))
    .filter((g): g is IntegrationGroup => Boolean(g?.holds && g.gains))

  return (
    <table role="table" className="w-full border-collapse border-t border-line-strong max-md:block">
      <thead role="rowgroup" className="max-md:sr-only">
        <tr role="row" className="border-b border-line">
          <th role="columnheader" scope="col" className={`${HEAD} md:w-[26%]`}>
            {system}
          </th>
          <th role="columnheader" scope="col" className={`${HEAD} md:w-[31%]`}>
            {holds}
          </th>
          <th role="columnheader" scope="col" className={HEAD}>
            {gains}
          </th>
        </tr>
      </thead>
      <tbody role="rowgroup" className="max-md:block">
        {rows.map((g) => (
          <tr key={g.tag} role="row" className="border-b border-line max-md:block max-md:pb-5 max-md:pt-4">
            <th role="rowheader" scope="row" className={`t-label text-left text-[0.875rem] font-semibold leading-[1.5] text-ink ${CELL}`}>
              {g.name}
            </th>
            <td role="cell" className={`t-small text-ink-muted max-md:mt-3 ${CELL}`}>
              <PhoneHead className="mb-1">{holds}</PhoneHead>
              {g.holds}
            </td>
            <td role="cell" className={`t-small text-ink max-md:mt-3 ${CELL}`}>
              <PhoneHead className="mb-1">{gains}</PhoneHead>
              {g.gains}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** The group's tag: its letter in a 15px outlined square, as on the schematic's group blocks */
function Tag({ tag }: { tag: string }) {
  return <span className="t-label inline-flex size-[17px] items-center justify-center border border-ink text-[0.875rem] font-semibold">{tag}</span>
}

/** Section 05: every group, generated from the data: tag, group, what the engine does, systems */
export function SystemsTable() {
  const [tag, group, engine, systems] = page.systemsTable.columns
  // Phones: the tag and the labels share one narrow column, the values the other
  const PHONE_ROW = 'max-md:grid max-md:grid-cols-[5.5rem_minmax(0,1fr)] max-md:gap-x-4 max-md:gap-y-2.5'
  const PHONE_PAIR = 'max-md:col-span-2 max-md:grid max-md:grid-cols-subgrid max-md:items-baseline'

  return (
    <table role="table" className="w-full border-collapse border-t border-line-strong max-md:block">
      <thead role="rowgroup" className="max-md:sr-only">
        <tr role="row" className="border-b border-line">
          <th role="columnheader" scope="col" className={`${HEAD} md:w-12`}>
            <span className="sr-only">{tag}</span>
          </th>
          <th role="columnheader" scope="col" className={`${HEAD} md:w-[28%]`}>
            {group}
          </th>
          <th role="columnheader" scope="col" className={`${HEAD} md:w-[19%]`}>
            {engine}
          </th>
          <th role="columnheader" scope="col" className={HEAD}>
            {systems}
          </th>
        </tr>
      </thead>
      <tbody role="rowgroup" className="max-md:block">
        {groups.map((g) => (
          <tr key={g.tag} role="row" className={`border-b border-line ${PHONE_ROW} max-md:pb-5 max-md:pt-4`}>
            <td role="cell" className={CELL}>
              <Tag tag={g.tag} />
            </td>
            <th role="rowheader" scope="row" className={`t-label text-left text-[0.875rem] font-semibold leading-[1.5] text-ink max-md:self-center ${CELL}`}>
              {g.name}
            </th>
            <td role="cell" className={`t-small text-ink-muted ${CELL} ${PHONE_PAIR}`}>
              <PhoneHead>{engine}</PhoneHead>
              <span>{directions[g.direction]}</span>
            </td>
            <td role="cell" className={`${CELL} ${PHONE_PAIR}`}>
              <PhoneHead>{systems}</PhoneHead>
              <span className="t-label block text-[0.875rem] font-normal normal-case leading-[1.6] tracking-[0.02em] text-ink">{g.systems.join(', ')}</span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
