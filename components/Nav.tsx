'use client'

import { useEffect, useRef, useState } from 'react'
import { site } from '@/content/site'
import { Button } from './Button'

/**
 * 72px bar on the top line of the sheet border. Transparent with white text
 * over the hero; white with ink text and a bottom hairline after it.
 * Below 768px: wordmark and a square menu button opening a full-screen panel.
 */
export function Nav() {
  const [solid, setSolid] = useState(false)
  const [open, setOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const hero = document.getElementById('hero')
    if (!hero) {
      setSolid(true)
      return
    }
    const navH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 72
    const io = new IntersectionObserver(([entry]) => setSolid(!entry.isIntersecting), {
      rootMargin: `-${navH}px 0px 0px 0px`,
      threshold: 0,
    })
    io.observe(hero)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    panel.current?.querySelector<HTMLElement>('a, button')?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
      menuButton.current?.focus()
    }
  }, [open])

  const { nav } = site
  const onHero = !solid

  return (
    <header
      // Solid by default; the transparent hero state applies only when JavaScript runs,
      // so without JS the nav never sits as white text over white content.
      className={`fixed inset-x-0 top-0 z-50 h-[var(--nav-h)] bg-white text-ink transition-colors duration-[var(--t-fast)] ease-out ${
        onHero ? 'js:bg-transparent js:text-white' : ''
      }`}
      data-tone={onHero ? 'dark' : 'light'}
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
          aria-label={nav.menuTitle}
          className="fixed inset-0 z-[60] flex flex-col bg-white text-ink lg:hidden"
        >
          <div className="flex h-[var(--nav-h)] items-center justify-between sheet-x" style={{ borderBottom: '1px solid var(--line)' }}>
            <span className="font-sans text-[0.9375rem] font-medium uppercase tracking-[0.04em]">{nav.wordmark}</span>
            <button
              type="button"
              className="flex size-11 items-center justify-center border border-line-strong"
              aria-label={nav.menuClose}
              onClick={() => setOpen(false)}
            >
              <svg aria-hidden width="14" height="14" viewBox="0 0 14 14">
                <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1" />
              </svg>
            </button>
          </div>
          <ul className="sheet-x">
            {nav.links.map((l, i) => (
              <li key={l.href} style={{ borderBottom: '1px solid var(--line)' }}>
                <a
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="flex items-baseline gap-4 py-5 t-heading"
                >
                  <span className="t-numeral text-ink-muted">{String(i + 1).padStart(2, '0')}</span>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-auto sheet-x pb-10 pt-8">
            <Button href={nav.cta.href} label={nav.cta.label} onClick={() => setOpen(false)} />
          </div>
        </div>
      ) : null}
    </header>
  )
}
