'use client'

import { m, useInView } from 'motion/react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { JS_PENDING, JsPendingStyle, failsafeFired } from './JsPending'
import { EASE_OUT, T_SLOW } from './Reveal'

/** Delay between lines (CLAUDE.md 6.2) */
const LINE_STAGGER = 0.08

/**
 * measure: plain text in normal flow (hidden only while JavaScript prepares it)
 * split:   one masked line per rendered line, waiting to rise into view
 * done:    plain text again, so later resizes simply reflow
 */
type Phase = 'measure' | 'split' | 'done'

type Props = {
  id: string
  text: string
  className?: string
}

/**
 * A statement that appears line by line, each line rising 100% of its height
 * out of a mask. The server renders plain text; the browser decides where the
 * lines break, and the split version reproduces those breaks exactly, so
 * nothing moves. Without JavaScript the plain text is simply shown.
 */
export function StatementReveal({ id, text, className = '' }: Props) {
  const ref = useRef<HTMLHeadingElement>(null)
  const [phase, setPhase] = useState<Phase>('measure')
  const [lines, setLines] = useState<string[]>([])
  const [fontsReady, setFontsReady] = useState(false)
  const width = useRef(0)
  const started = useRef(false)
  const inView = useInView(ref, { once: true, amount: 0.35 })

  // Line breaks depend on the web font, so wait for it before measuring. Then wait
  // for the browser to lay out and paint a frame, so the measurement reads a layout
  // that is already up to date instead of forcing one in the middle of hydration.
  // The statement stays hidden until it is split, and sits below the hero.
  useEffect(() => {
    let alive = true
    let raf = 0
    let timer = 0
    const ready = () => alive && setFontsReady(true)
    // Reading document.fonts.ready brings style and layout up to date, so it waits too.
    const whenFonts = () => document.fonts.ready.then(ready)
    // A hidden tab paints no frames, so there is nothing to wait for there.
    if (document.visibilityState === 'hidden') whenFonts()
    else
      raf = requestAnimationFrame(() => {
        timer = window.setTimeout(whenFonts)
      })
    return () => {
      alive = false
      cancelAnimationFrame(raf)
      window.clearTimeout(timer)
    }
  }, [])

  useLayoutEffect(() => {
    if (phase !== 'measure' || !fontsReady || !ref.current) return
    // Reduced motion, or the CSS safety net already showed the text: stay plain.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || failsafeFired(ref.current)) {
      setPhase('done')
      return
    }
    width.current = ref.current.clientWidth
    setLines(measureLines(ref.current))
    setPhase('split')
  }, [phase, fontsReady])

  // A width change before the reveal starts means new line breaks: measure again.
  // Once it has started, finish in plain text so nothing is ever re-hidden.
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(() => {
      const w = el.clientWidth
      if (w === width.current) return
      width.current = w
      setPhase((p) => (p === 'split' ? (started.current ? 'done' : 'measure') : p))
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const play = phase === 'split' && inView
  useEffect(() => {
    if (play) started.current = true
  }, [play])

  return (
    <>
      <JsPendingStyle />
      <h2 ref={ref} id={id} className={`${className} ${phase === 'measure' ? JS_PENDING : ''}`}>
        {phase === 'split'
          ? lines.map((line, i) => (
              // The mask extends below the line box (padding, cancelled by a
              // negative margin) so descenders are never clipped at rest.
              <span key={i} className="-mb-[0.16em] block overflow-hidden">
                <m.span
                  className="block whitespace-nowrap pb-[0.16em]"
                  initial={{ y: '100%' }}
                  animate={play ? { y: '0%' } : undefined}
                  transition={{ duration: T_SLOW, ease: EASE_OUT, delay: i * LINE_STAGGER }}
                  onAnimationComplete={i === lines.length - 1 ? () => setPhase('done') : undefined}
                >
                  {line}
                </m.span>
              </span>
            ))
          : text}
      </h2>
    </>
  )
}

/** Reads where the browser broke the text into lines, word by word. */
function measureLines(el: HTMLElement): string[] {
  const node = el.firstChild
  if (!node || node.nodeType !== Node.TEXT_NODE) return [el.textContent ?? '']
  const source = node.textContent ?? ''
  const range = document.createRange()
  const lines: string[][] = []
  let lastTop: number | null = null
  let offset = 0

  for (const word of source.split(' ')) {
    if (word) {
      range.setStart(node, offset)
      range.setEnd(node, offset + word.length)
      const top = range.getClientRects()[0]?.top ?? 0
      if (lastTop === null || Math.abs(top - lastTop) > 2) lines.push([word])
      else lines[lines.length - 1].push(word)
      lastTop = top
    }
    offset += word.length + 1
  }
  return lines.map((l) => l.join(' '))
}
