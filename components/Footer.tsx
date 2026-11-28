import type { CSSProperties } from 'react'
import { Button } from '@/components/Button'
import { CursorGrid } from '@/components/CursorGrid'
import { Picture } from '@/components/Picture'
import { Reveal, RevealGroup, RevealItem, RevealRule } from '@/components/Reveal'
import { SectionLabel } from '@/components/SectionLabel'
import { PlusMark } from '@/components/SheetSection'
import { site } from '@/content/site'

const QUARTERS = [0.25, 0.5, 0.75]

/**
 * From 768px the wordmark runs the full width of the content box on one line.
 * Measured in Archivo 500 at -0.03em tracking, "UTOPIAN AUTONOMY" sets
 * 10.01em wide with a 0.07em side bearing before the U, so 10cqw of the
 * content box fills it edge to edge once the bearing is pulled back. Capped
 * at 11rem on very wide screens.
 */
const WORDMARK_SIZE = 'min(11rem, 10cqw)'

/**
 * On phones the wordmark is set bold on two lines, UTOPIAN over AUTONOMY, at
 * one size: as large as the content box allows, which is AUTONOMY's width.
 * In Archivo 700 at -0.03em its ink is 5.774em wide with no side bearing, so
 * 100cqw / 5.78 sets it edge to edge (51px at 360, 60px at 412). UTOPIAN's U
 * carries a 0.06em side bearing at 700 (0.07em at 500), pulled back so both
 * lines start on the content edge. The 18svh cap only binds on a phone held
 * landscape, where the width would set it at over 100px on a short screen.
 */
const WORDMARK_SIZE_PHONE = 'min(calc(100cqw / 5.78), 18svh)'

/**
 * Every other section's heading box starts --section-pad-top below the rule,
 * and its cap line sits 0.2375 of t-heading's size lower (half the leading at
 * line-height 1.2 plus Archivo's ascent less its cap height; see Deployment).
 * The statement is trimmed to its cap line, so it takes that same offset as a
 * margin and its cap line lands at the same distance from the rule.
 */
const CAP_LINE = 'mt-[calc(var(--t-heading-size)*0.2375)]'

/**
 * Legibility overlay over the footer photograph (CLAUDE.md 6.8), one layer of
 * --blue-night. From 768px it is a single gradient, lightest over the grab and
 * the lit works at the centre of the landscape crop and at full strength
 * wherever text sits (the statement over the blueprint linework at the
 * top-left, the caption, the title band at the foot). On phones the portrait
 * crop puts the whole crane behind the stacked text, so it is a flat tint.
 * Every footer text role measures at least 4.5:1 against the pixels behind it.
 */
const OVERLAY = 'radial-gradient(ellipse 40% 50% at 57% 40%, rgb(7 25 63 / 0.34) 0%, rgb(7 25 63 / 0.86) 88%)'
const OVERLAY_PHONE = 'rgb(7 25 63 / 0.8)'

/**
 * Vertical gaps of the closing sheet. At the end of the page the whole sheet,
 * label to small print, must sit between the nav and the frame's bottom line
 * (the screen's bottom edge on phones), so on viewports shorter than 800px
 * each gap gives up a fixed share of every pixel the viewport lacks, down to
 * a floor. --short is 0 on tall screens, where every gap keeps its full size.
 * The top padding stays --section-pad-top, on the shared rhythm. Phones (-sm)
 * have their own values, balanced around the two-line wordmark: about 24px
 * from the button row to the rule and from the rule to the wordmark, and 28px
 * from the wordmark to the small print, at 360 by 708.
 */
const SHORT = '[--short:max(0px,calc(800px_-_100svh))]'
const gap = (full: number, share: number, floor: number) => `max(${floor}px, calc(${full}px - ${share} * var(--short, 0px)))`
const GAPS = {
  /** statement to body, all widths */
  '--fg-body': gap(28, 0.09, 16),
  /** body to button row: phones, then from 768px */
  '--fg-cta-sm': gap(40, 0.17, 20),
  '--fg-cta': gap(40, 0.13, 20),
  /** button row to the band (the caption from 768px, the rule on phones): the least space it can take */
  '--fg-band-sm': gap(48, 0.26, 16),
  '--fg-band': gap(64, 0.35, 16),
  /** caption to band rule, from 768px */
  '--fg-caption': gap(16, 0.04, 10),
  /** band rule to wordmark: phones, then from 768px */
  '--fg-wordmark-sm': gap(32, 0.09, 24),
  '--fg-wordmark': gap(48, 0.2, 20),
  /** wordmark to small print: phones, then from 768px */
  '--fg-print-sm': gap(32, 0.05, 28),
  '--fg-print': gap(40, 0.15, 20),
} as CSSProperties

/**
 * 08 Start: the closing sheet. The Blueprint to metal photograph fills the
 * whole section under one night-blue overlay; the cursor grid sits above both
 * and below every line of text. Statement and contact on the left, and a title
 * band at the foot with the wordmark across the full width.
 */
export function Footer() {
  const f = site.footer
  const v = f.visual
  const href = f.email.includes('@') ? `mailto:${f.email}?subject=${encodeURIComponent(f.emailSubject)}` : `#${f.id}`
  const [wordmarkFirst, ...wordmarkRest] = f.wordmark.split(' ')

  // At least 80svh, and tall enough to fill the viewport under the nav, so at the
  // end of the page the photograph covers the whole screen below it.
  return (
    <footer data-tone="dark" className="bg-blue-night text-on-dark">
      <section
        id={f.id}
        aria-labelledby="footer-heading"
        className={`relative isolate flex min-h-[max(80svh,calc(100svh-var(--nav-h)))] flex-col ${SHORT}`}
        style={GAPS}
      >
        {/* Full-bleed photograph and its overlay. Lazy: it sits at the very end of
            the page. Absolutely positioned, so it never moves the layout. */}
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden"
          style={
            {
              '--fp': v.objectPosition,
              '--fp-sm': v.objectPositionMobile,
              '--ov': OVERLAY,
              '--ov-sm': OVERLAY_PHONE,
            } as CSSProperties
          }
        >
          <Picture
            image={v.key}
            alt={v.alt}
            sizes="100vw"
            className="absolute inset-0 block h-full w-full"
            imgClassName="h-full w-full object-cover object-(--fp-sm) md:object-(--fp)"
            draggable={false}
          />
          <div aria-hidden className="absolute inset-0 [background:var(--ov-sm)] md:[background:var(--ov)]" />
        </div>

        {/* Above the photograph and overlay, below every line of text */}
        <CursorGrid />

        {/* section rule, with plus marks where it meets the quarter lines of the content box */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px bg-line-on-dark" />
        <div aria-hidden className="pointer-events-none absolute left-0 right-0 top-0 sheet-x">
          <div className="relative w-full">
            {QUARTERS.map((q) => (
              <div key={q} className="absolute top-0" style={{ left: `${q * 100}%` }}>
                <PlusMark colour="var(--line-on-dark)" />
              </div>
            ))}
          </div>
        </div>

        <div className="relative sheet-x" style={{ paddingTop: 'var(--section-pad-top)' }}>
          <div className="absolute inset-x-0 top-0 sheet-x pt-6">
            <SectionLabel label={f.label} tone="dark" />
          </div>

          <div className="sheet-grid">
            <RevealGroup className="col-span-full md:col-span-5 lg:col-span-6">
              <RevealItem as="h2" className={`t-statement text-balance [text-box:trim-both_cap_alphabetic] ${CAP_LINE}`}>
                <span id="footer-heading">{f.statement}</span>
              </RevealItem>
              <RevealItem as="p" className="t-body measure mt-(--fg-body) text-on-dark-muted lg:pr-12">
                {f.body}
              </RevealItem>
              <RevealItem className="mt-(--fg-cta-sm) flex flex-wrap items-center gap-x-7 gap-y-3 md:mt-(--fg-cta)">
                <Button variant="on-dark" href={href} label={f.cta.label} />
                <span className="t-numeral select-all text-on-dark-muted">{f.email}</span>
              </RevealItem>
            </RevealGroup>
          </div>
        </div>

        {/* Title band: wordmark and the sheet's small print, clear of the frame's bottom line */}
        <div className="relative mt-auto pt-(--fg-band-sm) md:pt-(--fg-band)">
          {/* The photograph's caption, set like a view label at the bottom-left of the
              figure area, on column 1 just above the band rule. From 768px only: on a
              phone the photograph sits under a flat tint and the caption's row is
              needed to fit the closing sheet on one screen. */}
          <div className="sheet-x hidden md:block">
            <p className="t-label pb-(--fg-caption) text-on-dark-muted">{v.caption}</p>
          </div>
          <RevealRule className="h-px bg-line-on-dark" style={{ marginInline: 'var(--margin)' }} />
          {/* Bottom inset: a gutter above the frame's bottom line from 768px; on phones,
              which have no bottom line, 24px, mirroring the label's inset from the top rule */}
          <div className="sheet-x pt-(--fg-wordmark-sm) pb-6 md:pt-(--fg-wordmark) md:pb-[calc(var(--margin)+var(--gutter))]">
            <div className="@container">
              <Reveal
                as="p"
                className="font-sans text-(length:--wm-sm) font-bold uppercase leading-[0.92] text-on-dark [text-box:trim-both_cap_alphabetic] md:text-(length:--wm) md:whitespace-nowrap md:font-medium md:leading-none"
                style={{ '--wm': WORDMARK_SIZE, '--wm-sm': WORDMARK_SIZE_PHONE, letterSpacing: '-0.03em' } as CSSProperties}
              >
                <span aria-hidden>
                  <span className="-ml-[0.06em] block md:-ml-[0.07em] md:inline">{wordmarkFirst}</span>{' '}
                  <span className="block md:inline">{wordmarkRest.join(' ')}</span>
                </span>
              </Reveal>
            </div>

            {/* Small print set in the sheet's columns, like the cells of a title block.
                From 1600px one row: legal and location in three columns each, the
                seven links across columns 7 to 12 (they fit there with 20px gaps).
                From 1024px a two-row table: legal over location in columns 1 to 4,
                the links four across in columns 5 to 12. On tablet the links run four
                across the full width beneath, on mobile two. Link cells are two sheet
                columns wide wherever they form a table. */}
            <div className="t-label sheet-grid mt-(--fg-print-sm) gap-y-3 text-on-dark-muted md:gap-y-5 md:mt-(--fg-print) lg:max-[1600px]:gap-y-3">
              <p className="col-span-full md:col-span-4 lg:col-span-3 lg:max-[1600px]:col-span-4 lg:max-[1600px]:col-start-1 lg:max-[1600px]:row-start-1">
                {f.legal}
              </p>
              <p className="col-span-full md:col-span-4 lg:col-span-3 lg:max-[1600px]:col-span-4 lg:max-[1600px]:col-start-1 lg:max-[1600px]:row-start-2">
                {f.location}
              </p>
              <nav
                aria-label={f.linksLabel}
                className="col-span-full mt-2 md:mt-0 lg:col-span-6 lg:max-[1600px]:col-span-8 lg:max-[1600px]:col-start-5 lg:max-[1600px]:row-span-2 lg:max-[1600px]:row-start-1"
              >
                <ul className="grid grid-cols-2 gap-x-[var(--gutter)] gap-y-3 md:grid-cols-4 lg:flex lg:justify-between lg:gap-x-5 lg:max-[1600px]:grid lg:max-[1600px]:gap-x-[var(--gutter)]">
                  {f.links.map((l) => (
                    <li key={l.href} className="whitespace-nowrap">
                      <a href={l.href} className="transition-colors duration-[var(--t-fast)] hover:text-on-dark">
                        {l.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          </div>
        </div>
      </section>
    </footer>
  )
}
