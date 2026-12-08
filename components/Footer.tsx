import type { CSSProperties } from 'react'
import { Button } from '@/components/Button'
import { CursorGrid } from '@/components/CursorGrid'
import { SectionLink } from '@/components/Nav'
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
 * Legibility overlay over the footer photograph (CLAUDE.md 6.10), one layer of
 * --blue-night. From 768px it is a single gradient, lightest over the grab and
 * the lit works at the centre of the landscape crop and at full strength
 * wherever text sits (the statement over the blueprint linework at the
 * top-left, the caption, the title band at the foot). On phones the portrait
 * crop puts the whole crane behind the stacked text, so it is a flat tint.
 * Every footer text role measures at least 4.5:1 against the pixels behind it.
 */
// One legibility overlay in two layers: the radial keeps the grab and the works bright, the
// band along the foot deepens the photograph behind the small print and contact lines.
const OVERLAY =
  'linear-gradient(to top, rgb(7 25 63 / 0.6) 0%, rgb(7 25 63 / 0.45) 22%, rgb(7 25 63 / 0) 42%), radial-gradient(ellipse 40% 50% at 63% 40%, rgb(7 25 63 / 0.34) 0%, rgb(7 25 63 / 0.86) 88%)'
const OVERLAY_PHONE = 'rgb(7 25 63 / 0.8)'

/**
 * Vertical gaps of the closing sheet. At the end of the page the whole sheet,
 * label to small print, must sit between the nav and the frame's bottom line
 * (the screen's bottom edge on phones), so on viewports shorter than 800px
 * each gap gives up a fixed share of every pixel the viewport lacks, down to
 * a floor. --short is 0 on tall screens, where every gap keeps its full size.
 * The top padding stays --section-pad-top, on the shared rhythm. Phones (-sm)
 * have their own values: on a tall phone the full sizes; at 360 by 708 an even
 * 20px between the body, the button and contacts, the rule, the wordmark and
 * the title block; at 375 by 667 down to 12 to 16px, the least that still
 * reads as separate groups.
 */
const SHORT = '[--short:max(0px,calc(800px_-_100svh))]'
const gap = (full: number, share: number, floor: number) => `max(${floor}px, calc(${full}px - ${share} * var(--short, 0px)))`
const GAPS = {
  /** statement to body, all widths */
  '--fg-body': gap(28, 0.09, 16),
  /** body to button row: phones, then from 768px */
  '--fg-cta-sm': gap(40, 0.217, 16),
  '--fg-cta': gap(40, 0.13, 20),
  /** button row to the band (the caption from 768px, the rule on phones): the least space it can take */
  '--fg-band-sm': gap(48, 0.304, 12),
  '--fg-band': gap(64, 0.35, 16),
  /** caption to band rule, from 768px */
  '--fg-caption': gap(16, 0.04, 10),
  /** band rule to wordmark: phones, then from 768px */
  '--fg-wordmark-sm': gap(32, 0.13, 16),
  '--fg-wordmark': gap(48, 0.2, 20),
  /** wordmark to title block: phones, then from 768px */
  '--fg-print-sm': gap(32, 0.13, 16),
  '--fg-print': gap(40, 0.15, 20),
} as CSSProperties

/**
 * Title-block placement of the office (India; the United States address was
 * removed by the founder), beside the contacts; see the title block comment
 */
const OFFICE_CELL = ['md:col-span-4 md:col-start-5 md:row-start-1 xl:col-span-3 xl:col-start-4']

/**
 * 09 / Start: the closing sheet. The Blueprint to metal photograph fills the
 * whole section under one night-blue overlay; the cursor grid sits above both
 * and below every line of text. Statement and contact on the left, and a title
 * band at the foot with the wordmark across the full width.
 */
export function Footer() {
  const f = site.footer
  const v = f.visual
  // The footer's button books a demo (the founder's Calendly), like the nav's
  const demoHref = f.cta.href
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
            // From 768px the photograph is zoomed out slightly (founder: it looked soft): it spans
            // the right 80% of the footer instead of the full width, so it is enlarged 20% less
            // and more of the crane shows, and its left edge dissolves into the night blue under
            // the text, where the overlay is at full strength anyway.
            className="absolute inset-0 block h-full w-full md:left-auto md:w-[80%] md:[mask-image:linear-gradient(to_right,transparent,#000_22%)] md:[-webkit-mask-image:linear-gradient(to_right,transparent,#000_22%)]"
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
            {/* The same footer in both views; only its sheet number follows the view */}
            <div data-only="oem">
              <SectionLabel label={f.label} tone="dark" />
            </div>
            <div data-only="supplier">
              <SectionLabel label={site.supplier.footerLabel} tone="dark" />
            </div>
          </div>

          <div className="sheet-grid">
            <RevealGroup className="col-span-full md:col-span-5 lg:col-span-6">
              <RevealItem as="h2" className={`t-statement text-balance [text-box:trim-both_cap_alphabetic] ${CAP_LINE}`}>
                <span id="footer-heading">{f.statement}</span>
              </RevealItem>
              <RevealItem as="p" className="t-body measure mt-(--fg-body) text-on-dark-muted lg:pr-12">
                {f.body}
              </RevealItem>
              <RevealItem className="mt-(--fg-cta-sm) md:mt-(--fg-cta)">
                <Button variant="on-dark" href={demoHref} label={f.cta.label} />
                {/* Phones: the contact lines sit under the button. From 768px they are
                    the first cell of the title block below the wordmark. */}
                <address className="t-label mt-3 not-italic md:hidden">
                  <ContactLinks className="flex flex-wrap gap-x-6 gap-y-1" />
                </address>
              </RevealItem>
            </RevealGroup>
          </div>
        </div>

        {/* Title band: wordmark and the sheet's small print, clear of the frame's bottom line */}
        <div className="relative mt-auto pt-(--fg-band-sm) md:pt-(--fg-band)">
          {/* The photograph's caption, set like a view label at the bottom-left of the
              figure area, on column 1 just above the band rule. Only from 768px wide and
              800px tall: on shorter screens its row is needed for the title block so the
              closing sheet fits between the nav and the frame's bottom line, and on
              phones the photograph sits under a flat tint. */}
          <div className="sheet-x hidden md:[@media(min-height:800px)]:block">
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

            {/* Title block, set in the sheet's columns on an 18px line pitch (16.8px on phones). Cells: the
                contact lines over the legal line, the India office (a white mono label over
                quiet address lines), and the section links. From 1280px one row: contacts and
                India in the first two quarters, the links four across over the last two.
                1024 to 1279px: contacts, India and the links (two across) in four columns
                each. Tablet: contacts and India, then the links four across beneath. Phones:
                the office, then the legal line; the contact lines sit under the button and
                the section links are left to the menu, so the closing sheet fits on one screen. */}
            <div className="t-label sheet-grid mt-(--fg-print-sm) gap-y-3 leading-[1.4] text-on-dark-muted md:mt-(--fg-print) md:gap-y-6 md:leading-[1.5] lg:gap-y-5">
              <div className="col-span-full max-md:order-1 md:col-span-4 md:col-start-1 md:row-start-1 xl:col-span-3">
                <address className="hidden not-italic md:block">
                  <ContactLinks />
                </address>
                <p>{f.legal}</p>
              </div>
              {f.offices.map((o, i) => (
                <address key={o.label} className={`col-span-full not-italic ${OFFICE_CELL[i]}`}>
                  <p className="text-on-dark">{o.label}</p>
                  {o.lines.map((line) => (
                    <p key={line} className="normal-case">
                      {line}
                    </p>
                  ))}
                </address>
              ))}
              <nav
                aria-label={f.linksLabel}
                className="hidden md:col-span-full md:col-start-1 md:row-start-2 md:block lg:col-span-4 lg:col-start-9 lg:row-start-1 xl:col-span-6 xl:col-start-7"
              >
                <ul className="grid grid-cols-2 gap-x-[var(--gutter)] md:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
                  {f.links.map((l) => (
                    <li key={l.href} className="whitespace-nowrap">
                      {/* `/#id` from the detail page, an in-page jump on the home page */}
                      <SectionLink
                        href={l.href}
                        className="transition-colors duration-[var(--t-fast)] hover:text-on-dark aria-[current=page]:text-on-dark"
                      >
                        {l.label}
                      </SectionLink>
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

/**
 * The contact lines: email, phone and WhatsApp, in white at their natural
 * case (they are values, not labels), in the mono label type and line pitch of
 * the container they sit in. WhatsApp opens in a new tab.
 */
function ContactLinks({ className = '' }: { className?: string }) {
  const f = site.footer
  const link = 'decoration-1 underline-offset-[3px] hover:underline'
  return (
    <ul className={`normal-case text-on-dark ${className}`}>
      <li>
        <a href={`mailto:${f.email}`} className={link}>
          {f.email}
        </a>
      </li>
      <li>
        <a href={f.phone.href} className={`whitespace-nowrap ${link}`}>
          {f.phone.label}
        </a>
      </li>
      <li>
        <a href={f.whatsapp.href} target="_blank" rel="noopener noreferrer" className={link}>
          {f.whatsapp.label}
        </a>
      </li>
    </ul>
  )
}
