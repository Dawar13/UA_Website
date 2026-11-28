'use client'

import { useEffect, useRef, useState } from 'react'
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

/** Sheet number of the section a link points to, read from that section's label. */
function sheetNumber(href: string): string | null {
  for (const value of Object.values(site) as unknown[]) {
    if (value && typeof value === 'object' && 'id' in value && 'label' in value) {
      const section = value as { id: string; label: SectionLabelData }
      if (`#${section.id}` === href) return section.label.index
    }
  }
  return null
}

const SHEETS = site.nav.links.map((l) => sheetNumber(l.href))

const MENU_CSS = `
@keyframes ua-menu-in { from { opacity: 0; } to { opacity: 1; } }
.ua-menu { animation: ua-menu-in var(--t-fast) var(--ease-out) both; }
`

/**
 * 72px bar on the top line of the sheet border. Transparent with white text
 * while the hero fills the screen; white with ink text and a bottom hairline as
 * soon as the page scrolls, so neither hero text nor an unshaded photograph ever
 * sits under the white links. Without JavaScript it is always solid.
 *
 * Below 1024px: wordmark and a square menu button opening a full-screen panel,
 * drawn as one more sheet: the same top bar, the sheet border's side lines, a
 * mono label and one hairline row per link, numbered with the sheet it opens.
 * Focus moves into the panel (to the close button) and stays there while it is
 * open. Escape or the close button returns it to the menu button; following a
 * link leaves it with the browser, which moves on to the linked section.
 */
export function Nav() {
  const [solid, setSolid] = useState(false)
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
  }, [])

  // The panel only exists below 1024px: close it if the screen grows past that,
  // or the scroll lock would stay on with nothing showing.
  useEffect(() => {
    if (!open) return
    const mq = window.matchMedia('(min-width: 1024px)')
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
          href="#hero"
          aria-label={nav.homeLabel}
          className="whitespace-nowrap font-sans text-[0.9375rem] font-medium uppercase tracking-[0.04em]"
        >
          {nav.wordmark}
        </a>

        {/* Links from 1024px; between 768 and 1023px only the button shows beside the menu
            (six links and the button do not fit the 656px content box at 768). Gaps are a
            step tighter from 1024 to 1279px, where six links leave the wordmark about 50px clear. */}
        <div className="flex items-center gap-3 lg:gap-8 xl:gap-10">
          <ul className="hidden items-center gap-6 lg:flex xl:gap-8">
            {nav.links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  className={`whitespace-nowrap text-[0.875rem] transition-colors duration-[var(--t-fast)] ${
                    onHero ? 'text-ink-muted hover:text-ink js:text-white/80 js:hover:text-white' : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="hidden md:block">
            <Button href={nav.cta.href} label={nav.cta.label} variant="primary" className="whitespace-nowrap" />
          </div>

        <button
          ref={menuButton}
          type="button"
          className={`relative flex size-11 items-center justify-center border border-line-strong lg:hidden ${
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
          className="ua-menu fixed inset-0 z-[60] flex flex-col overflow-y-auto overscroll-contain bg-white text-ink lg:hidden"
        >
          <style href="ua-menu" precedence="default">
            {MENU_CSS}
          </style>
          {/* The page's sheet border, drawn again over the panel */}
          <Frame />

          {/* Top bar: wordmark and close button exactly where the nav's wordmark and menu button sit */}
          <div className="relative flex h-[var(--nav-h)] shrink-0 items-center justify-between sheet-x">
            <a
              href="#hero"
              aria-label={nav.homeLabel}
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
          <ul className="mx-[var(--margin)]" style={{ borderTop: '1px solid var(--line)' }}>
            {nav.links.map((l, i) => (
              <li key={l.href} style={{ borderBottom: '1px solid var(--line)' }}>
                <a
                  href={l.href}
                  onClick={follow}
                  className="group flex min-h-16 items-center gap-4 px-[var(--gutter)] py-3 transition-colors duration-[var(--t-fast)] hover:text-blue-signal"
                >
                  <span className="t-numeral w-6 shrink-0 text-ink-muted">{SHEETS[i]}</span>
                  <span className="t-heading">{l.label}</span>
                  <Arrow className="ml-auto shrink-0 text-ink-muted transition-transform duration-[var(--t-fast)] ease-out group-hover:translate-x-1 group-hover:text-blue-signal" />
                </a>
              </li>
            ))}
          </ul>

          <div className="mt-auto shrink-0 sheet-x pb-8 pt-8">
            <Button href={nav.cta.href} label={nav.cta.label} onClick={follow} />
          </div>
        </div>
      ) : null}
    </header>
  )
}
