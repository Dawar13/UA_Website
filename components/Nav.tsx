'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState, type AnchorHTMLAttributes, type PointerEvent as ReactPointerEvent } from 'react'
import { site, type SectionLabelData } from '@/content/site'
import { Arrow, Button } from './Button'
import { Frame } from './Frame'

/**
 * The nav is transparent only while the hero sits within this many pixels of the
 * top of the page. The legibility overlay's dark band (components/hero/Hero.tsx) is
 * fixed to the hero, so once the hero moves up it slides out from under the nav
 * (worst case measured over all five photographs: 5.1:1 at 16px, 4.6:1 at 24px). Past it the
 * nav turns solid, long before the nameplate or any other hero text can reach it.
 */
const NAV_TRANSPARENT_MAX_SCROLL_PX = 16

/** Sheet number of the section a link points to, read from that section's label (either view's). */
function sheetNumber(href: string): string | null {
  for (const value of [...Object.values(site), ...Object.values(site.supplier)] as unknown[]) {
    if (value && typeof value === 'object' && 'id' in value && 'label' in value) {
      const section = value as { id: string; label: SectionLabelData }
      if (`#${section.id}` === href) return section.label.index
    }
  }
  return null
}

/**
 * Each view's section links (founder, supplier round: lib/view.ts). Both are
 * rendered and CSS shows the set for the view on screen (`data-only`), so the
 * nav is right before it hydrates and needs no view state of its own.
 */
const LINK_SETS = [
  { view: 'oem', links: site.nav.links },
  { view: 'supplier', links: site.nav.supplierLinks },
].map((set) => ({ ...set, links: set.links.map((l) => ({ ...l, sheet: sheetNumber(l.href) })) }))

const PRODUCT_VIEWS = ['oem', 'supplier'] as const

/**
 * The nav's links appear from this width; below it the menu button opens the
 * panel. Seven links and the button need about 770px beside the 167px
 * wordmark, which the 912px content box at 1024 cannot hold with comfortable
 * gaps (at 16px gaps the wordmark is left 32px clear), so from 1024 to 1279px
 * the nav shows the button and the menu, as tablets do. At 1280 the links,
 * 32px apart, leave the wordmark 144px clear. Keep in step with the `xl:`
 * classes below.
 */
const LINKS_FROM = '(min-width: 1280px)'

/** The home page: the only page with a hero */
const HOME = '/'

/** Sections with a detail page of their own: on that page, the section's link marks it as the current page */
const DETAIL_PAGES: Record<string, string> = { [`#${site.integrations.id}`]: site.integrationsPage.path }

const normalise = (path: string | null) => (path && path !== HOME ? path.replace(/\/+$/, '') : HOME)

/**
 * Where a section link (`#id` in content/site.ts) goes from the current page.
 * On the home page it stays a same-page hash link, an in-page jump with no
 * reload; on any other page it opens the home page at that section (`/#id`).
 * On a section's own detail page, its link points at that page and is marked
 * as the current page.
 */
export function useSectionHref() {
  const page = normalise(usePathname())
  return (href: string): { href: string; current: boolean } => {
    if (!href.startsWith('#')) return { href, current: false }
    const detail = DETAIL_PAGES[href]
    if (detail && page === detail) return { href: detail, current: true }
    return { href: page === HOME ? href : `${HOME}${href}`, current: false }
  }
}

/** A link to a section of the home page that works from every page (see useSectionHref) */
export function SectionLink({ href, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  const link = useSectionHref()(href)
  return <a {...rest} href={link.href} aria-current={link.current ? 'page' : undefined} />
}

const MENU_CSS = `
@keyframes ua-menu-in { from { opacity: 0; } to { opacity: 1; } }
.ua-menu { animation: ua-menu-in var(--t-fast) var(--ease-out) both; }
`

const PRODUCTS_CSS = `
@keyframes ua-products-in { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: none; } }
.ua-products { animation: ua-products-in var(--t-fast) var(--ease-out) both; }
@media (prefers-reduced-motion: reduce) { .ua-products { animation: none; } }
`

/** Hover opens the Products menu with a fine pointer; leaving it closes after this grace period */
const HOVER_CLOSE_MS = 160

/**
 * Products (founder, supplier round): a disclosure in the nav from 1280px, its
 * panel a small sheet hung from the nav's bottom hairline: white, 1px outline,
 * one hairline row per product with its kind in mono, its name and its line.
 * Each opens that product's section in the view on screen (both links are
 * rendered, CSS shows one). Click or Enter opens it, and so does hover with a
 * mouse; Escape, a click outside, focus leaving it, or following a link closes it.
 */
function ProductsMenu({ onHero }: { onHero: boolean }) {
  const { products } = site.nav
  const resolve = useSectionHref()
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLLIElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const hoverTimer = useRef(0)
  /** Opened by the mouse arriving: the click that usually follows keeps it open instead of closing it */
  const byHover = useRef(false)

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      button.current?.focus()
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  useEffect(() => () => window.clearTimeout(hoverTimer.current), [])

  const hover = (next: boolean) => (e: ReactPointerEvent) => {
    if (e.pointerType !== 'mouse') return
    window.clearTimeout(hoverTimer.current)
    if (next) {
      if (!open) byHover.current = true
      setOpen(true)
    } else hoverTimer.current = window.setTimeout(() => setOpen(false), HOVER_CLOSE_MS)
  }

  return (
    <li
      ref={root}
      className="relative flex items-center"
      onPointerEnter={hover(true)}
      onPointerLeave={hover(false)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false)
      }}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="products-menu"
        onClick={() => {
          const pinned = byHover.current
          byHover.current = false
          if (!pinned) setOpen((o) => !o)
        }}
        className={`flex items-center gap-2 whitespace-nowrap text-[0.875rem] transition-colors duration-[var(--t-fast)] ${
          open ? 'text-ink' : onHero ? 'text-ink-muted hover:text-ink js:text-white/80 js:hover:text-white' : 'text-ink-muted hover:text-ink'
        } ${open && onHero ? 'js:text-white' : ''}`}
      >
        {products.label}
        <svg aria-hidden width="9" height="6" viewBox="0 0 9 6" className={`transition-transform duration-[var(--t-fast)] ease-out ${open ? 'rotate-180' : ''}`}>
          <path d="M.5 .75l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1" />
        </svg>
      </button>
      {open ? (
        <div id="products-menu" className="ua-products absolute left-[-1.25rem] top-full z-10 w-[22rem] text-ink" data-tone="light">
          <style href="ua-products" precedence="default">
            {PRODUCTS_CSS}
          </style>
          <ul className="border border-line-strong bg-white">
            {products.items.map((p, i) => (
              <li key={p.name} style={i ? { borderTop: '1px solid var(--line)' } : undefined}>
                {PRODUCT_VIEWS.map((v) => (
                  <a
                    key={v}
                    data-only={v}
                    href={resolve(p.href[v]).href}
                    onClick={() => setOpen(false)}
                    className="group flex items-start gap-4 px-5 py-4 transition-colors duration-[var(--t-fast)] hover:bg-[color-mix(in_srgb,var(--blue-signal)_5%,white)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-signal"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="t-micro block text-ink-muted">{p.kind}</span>
                      <span className="mt-2 block text-[1.0625rem] font-medium leading-tight group-hover:text-blue-signal">{p.name}</span>
                      <span className="t-small mt-1 block text-pretty text-ink-muted">{p.line}</span>
                    </span>
                    <Arrow className="mt-6 shrink-0 text-ink-muted transition-transform duration-[var(--t-fast)] ease-out group-hover:translate-x-1 group-hover:text-blue-signal" />
                  </a>
                ))}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </li>
  )
}

/**
 * 72px bar on the top line of the sheet border. Transparent with white text
 * while the hero fills the screen; white with ink text and a bottom hairline as
 * soon as the page scrolls, so neither hero text nor an unshaded photograph ever
 * sits under the white links. Without JavaScript it is always solid.
 *
 * Below 1280px (LINKS_FROM): wordmark, the demo button from 768px, and a
 * square menu button opening a full-screen panel,
 * drawn as one more sheet: the same top bar, the sheet border's side lines, a
 * mono label and one hairline row per link, numbered with the sheet it opens.
 * Focus moves into the panel (to the close button) and stays there while it is
 * open. Escape or the close button returns it to the menu button; following a
 * link leaves it with the browser, which moves on to the linked section.
 *
 * Nav and footer also serve the detail page (/integrations): every section
 * link is resolved by useSectionHref, and the wordmark opens the home page.
 */
export function Nav() {
  const home = normalise(usePathname()) === HOME
  const resolve = useSectionHref()
  // Only the home page has a hero. Every other page renders solid from the server,
  // so its nav never paints as white text on a white page before hydration.
  const [solid, setSolid] = useState(!home)
  const [open, setOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  /** False when the panel closes because a link was followed: focus then goes with the link */
  const returnFocus = useRef(true)

  useEffect(() => {
    const hero = document.getElementById('hero')
    if (!hero) {
      setSolid(true)
      return
    }
    // Reads only the scroll position (no layout), once per frame at most; setting the
    // same value again does not re-render.
    const limit = hero.offsetTop + NAV_TRANSPARENT_MAX_SCROLL_PX
    let frame = 0
    const update = () => {
      frame = 0
      setSolid(window.scrollY > limit)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
    }
    // Again on a client-side move between pages: the nav stays mounted in the layout
  }, [home])

  // The panel only exists below LINKS_FROM: close it if the screen grows past that,
  // or the scroll lock would stay on with nothing showing.
  useEffect(() => {
    if (!open) return
    const mq = window.matchMedia(LINKS_FROM)
    const onChange = () => mq.matches && setOpen(false)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [open])

  useEffect(() => {
    const el = panel.current
    if (!open || !el) return
    const body = document.body
    const prevOverflow = body.style.overflow
    body.style.overflow = 'hidden'

    const focusable = () => [...el.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')]
    ;(closeButton.current ?? focusable()[0])?.focus()

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        setOpen(false)
        return
      }
      if (e.key !== 'Tab') return
      const items = focusable()
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      const active = document.activeElement
      const inside = active instanceof Node && el.contains(active)
      if (e.shiftKey && (active === first || !inside)) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && (active === last || !inside)) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)

    return () => {
      body.style.overflow = prevOverflow
      document.removeEventListener('keydown', onKey)
      if (returnFocus.current) menuButton.current?.focus({ preventScroll: true })
      returnFocus.current = true
    }
  }, [open])

  const { nav } = site
  const onHero = !solid
  // The wordmark: the top of the home page, from any page. On the home page it is the top
  // of <main>, which holds both views' heroes, so it never switches the view.
  const wordmark = home ? { href: '#main', label: nav.homeLabel } : { href: HOME, label: nav.homePageLabel }
  const close = () => setOpen(false)
  const follow = () => {
    returnFocus.current = false
    setOpen(false)
  }

  return (
    <header
      // Solid by default; the transparent hero state applies only when JavaScript runs,
      // so without JS the nav never sits as white text over white content.
      className={`fixed inset-x-0 top-0 z-50 h-[var(--nav-h)] bg-white text-ink transition-colors duration-[var(--t-fast)] ease-out ${
        onHero ? 'js:bg-transparent js:text-white' : ''
      }`}
      // The open panel is white, so it takes the light focus ring even over the hero.
      data-tone={onHero && !open ? 'dark' : 'light'}
    >
      <div
        aria-hidden
        className={`absolute inset-x-0 bottom-0 h-px transition-opacity duration-[var(--t-fast)] ${onHero ? 'js:opacity-0' : ''}`}
        style={{ background: 'var(--line)' }}
      />
      <nav aria-label="Primary" className="relative flex h-full items-center justify-between sheet-x">
        <a
          href={wordmark.href}
          aria-label={wordmark.label}
          className="whitespace-nowrap font-sans text-[0.9375rem] font-medium uppercase tracking-[0.04em]"
        >
          {nav.wordmark}
        </a>

        {/* Links from 1280px (LINKS_FROM), 32px apart; below that the button shows beside the
            menu from 768px. Full height, so the current page's link can mark the bottom hairline. */}
        <div className="flex items-center gap-3 self-stretch xl:gap-10">
          <ul className="hidden gap-6 self-stretch xl:flex min-[90rem]:gap-8">
            <ProductsMenu onHero={onHero} />
            {LINK_SETS.flatMap(({ view, links }) => links.map((l) => ({ ...l, view }))).map((l) => {
              const link = resolve(l.href)
              return (
                <li key={l.href} data-only={l.view} className="relative flex items-center">
                  <a
                    href={link.href}
                    aria-current={link.current ? 'page' : undefined}
                    className={`whitespace-nowrap text-[0.875rem] transition-colors duration-[var(--t-fast)] ${
                      link.current
                        ? 'text-ink'
                        : onHero
                          ? 'text-ink-muted hover:text-ink js:text-white/80 js:hover:text-white'
                          : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {l.label}
                  </a>
                  {/* The current page: the link's width drawn in ink on the nav's bottom hairline */}
                  {link.current ? <span aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-ink" /> : null}
                </li>
              )
            })}
          </ul>
          <div className="hidden md:block">
            <Button href={nav.cta.href} label={nav.cta.label} variant="primary" className="whitespace-nowrap" />
          </div>

        <button
          ref={menuButton}
          type="button"
          className={`relative flex size-11 items-center justify-center border border-line-strong xl:hidden ${
            onHero ? 'js:border-white/40' : ''
          }`}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={nav.menuOpen}
          onClick={() => setOpen(true)}
        >
          <svg aria-hidden width="16" height="10" viewBox="0 0 16 10">
            <path d="M0 .5h16M0 9.5h16" stroke="currentColor" strokeWidth="1" />
          </svg>
        </button>
        </div>
      </nav>

      {open ? (
        <div
          id="mobile-menu"
          ref={panel}
          role="dialog"
          aria-modal="true"
          aria-labelledby="mobile-menu-title"
          className="ua-menu fixed inset-0 z-[60] flex flex-col overflow-y-auto overscroll-contain bg-white text-ink xl:hidden"
        >
          <style href="ua-menu" precedence="default">
            {MENU_CSS}
          </style>
          {/* The page's sheet border, drawn again over the panel */}
          <Frame />

          {/* Top bar: wordmark and close button exactly where the nav's wordmark and menu button sit */}
          <div className="relative flex h-[var(--nav-h)] shrink-0 items-center justify-between sheet-x">
            <a
              href={wordmark.href}
              aria-label={wordmark.label}
              onClick={follow}
              className="whitespace-nowrap font-sans text-[0.9375rem] font-medium uppercase tracking-[0.04em]"
            >
              {nav.wordmark}
            </a>
            <button
              ref={closeButton}
              type="button"
              className="flex size-11 items-center justify-center border border-line-strong"
              aria-label={nav.menuClose}
              onClick={close}
            >
              <svg aria-hidden width="14" height="14" viewBox="0 0 14 14">
                <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1" />
              </svg>
            </button>
            <span aria-hidden className="absolute inset-x-0 bottom-0 h-px" style={{ background: 'var(--line)' }} />
          </div>

          {/* Sheet index: a mono label on the rule, then one hairline row per link between the
              border lines, text on the content edge */}
          <div className="mx-[var(--margin)] px-[var(--gutter)] pb-4 pt-6">
            <p id="mobile-menu-title" className="t-label text-ink-muted">
              {nav.menuTitle}
            </p>
          </div>
          {/* Products first (founder, supplier round): one row per product, its kind in mono
              where the other rows have their sheet number; each opens its section in the view on screen */}
          <ul className="mx-[var(--margin)]" aria-label={nav.products.label} style={{ borderTop: '1px solid var(--line)' }}>
            {nav.products.items.map((p) => (
              <li key={p.name} style={{ borderBottom: '1px solid var(--line)' }}>
                {PRODUCT_VIEWS.map((v) => (
                  <a
                    key={v}
                    data-only={v}
                    href={resolve(p.href[v]).href}
                    onClick={follow}
                    className="group flex min-h-16 items-center gap-4 px-[var(--gutter)] py-3 transition-colors duration-[var(--t-fast)] hover:text-blue-signal"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline gap-3">
                        <span className="t-heading">{p.name}</span>
                        <span className="t-micro text-ink-muted">{p.kind}</span>
                      </span>
                      <span className="t-small mt-1 block text-pretty text-ink-muted">{p.line}</span>
                    </span>
                    <Arrow className="ml-auto shrink-0 text-ink-muted transition-transform duration-[var(--t-fast)] ease-out group-hover:translate-x-1 group-hover:text-blue-signal" />
                  </a>
                ))}
              </li>
            ))}
          </ul>
          <ul className="mx-[var(--margin)] mt-6" style={{ borderTop: '1px solid var(--line)' }}>
            {LINK_SETS.flatMap(({ view, links }) => links.map((l) => ({ ...l, view }))).map((l) => {
              const link = resolve(l.href)
              return (
                <li key={l.href} data-only={l.view} style={{ borderBottom: '1px solid var(--line)' }}>
                  <a
                    href={link.href}
                    aria-current={link.current ? 'page' : undefined}
                    onClick={follow}
                    className={`group flex min-h-16 items-center gap-4 px-[var(--gutter)] py-3 transition-colors duration-[var(--t-fast)] hover:text-blue-signal ${
                      link.current ? 'text-blue-signal' : ''
                    }`}
                  >
                    <span className={`t-numeral w-6 shrink-0 ${link.current ? '' : 'text-ink-muted'}`}>{l.sheet}</span>
                    <span className="t-heading">{l.label}</span>
                    <Arrow className="ml-auto shrink-0 text-ink-muted transition-transform duration-[var(--t-fast)] ease-out group-hover:translate-x-1 group-hover:text-blue-signal" />
                  </a>
                </li>
              )
            })}
          </ul>

          {/* From 768px the frame has a bottom line: the button sits a gutter inside it, as the footer's title block does */}
          <div className="mt-auto shrink-0 sheet-x pb-8 pt-8 md:pb-[calc(var(--margin)+var(--gutter))]">
            <Button href={nav.cta.href} label={nav.cta.label} onClick={follow} />
          </div>
        </div>
      ) : null}
    </header>
  )
}
