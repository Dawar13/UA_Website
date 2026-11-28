'use client'

import { LazyMotion, MotionConfig, domAnimation } from 'motion/react'
import { useEffect, type ReactNode } from 'react'

/**
 * Motion honours prefers-reduced-motion: transform animations are skipped, opacity still fades.
 *
 * Components use the slim `m` elements with the domAnimation features (animations,
 * variants, exit, inView, hover, tap, focus). Nothing on the site uses layout
 * animation or drag, so the full `motion` element, which also gives every
 * element a layout projection node, is not needed. `strict` makes a stray
 * `motion.*` element throw instead of quietly loading the full feature set.
 */
export function Providers({ children }: { children: ReactNode }) {
  // Marks hydration so the reveal safety net (app/layout.tsx, globals.css) stands down,
  // and withdraws it if it had already fired, so Motion's reveals take over.
  useEffect(() => {
    const root = document.documentElement
    root.setAttribute('data-hydrated', '')
    root.removeAttribute('data-reveal-failsafe')
  }, [])
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  )
}
