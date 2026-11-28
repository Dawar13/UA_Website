'use client'

import { m, type Variants } from 'motion/react'
import type { CSSProperties, ElementType, ReactNode } from 'react'

// Default reveal (CLAUDE.md 5.5): opacity 0 to 1, 12px upward travel,
// --t-base on --ease-out, 60ms stagger between siblings, once only.
export const EASE_OUT = [0.16, 1, 0.3, 1] as const
export const EASE_IN_OUT = [0.65, 0, 0.35, 1] as const
export const T_FAST = 0.18
export const T_BASE = 0.4
export const T_SLOW = 1.2
export const STAGGER = 0.06

/** Shared viewport trigger: fire when the element is 12% inside the viewport */
export const VIEWPORT = { once: true, amount: 0.12 } as const

const item: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: T_BASE, ease: EASE_OUT } },
}

type Common = {
  className?: string
  style?: CSSProperties
  children?: ReactNode
  as?: 'div' | 'li' | 'ul' | 'ol' | 'p' | 'span' | 'h2' | 'h3' | 'article' | 'figure'
}

/** A single element that fades and rises 12px when it enters the viewport. */
export function Reveal({ className, style, children, as = 'div', delay = 0 }: Common & { delay?: number }) {
  const Tag = m[as] as ElementType
  return (
    <Tag
      data-reveal
      className={className}
      style={style}
      initial="hidden"
      whileInView="show"
      viewport={VIEWPORT}
      variants={item}
      transition={{ delay }}
    >
      {children}
    </Tag>
  )
}

/** Parent that staggers its RevealItem children by 60ms. */
export function RevealGroup({
  className,
  style,
  children,
  as = 'div',
  stagger = STAGGER,
  delay = 0,
}: Common & { stagger?: number; delay?: number }) {
  const Tag = m[as] as ElementType
  return (
    <Tag
      className={className}
      style={style}
      initial="hidden"
      whileInView="show"
      viewport={VIEWPORT}
      variants={{ hidden: {}, show: { transition: { staggerChildren: stagger, delayChildren: delay } } }}
    >
      {children}
    </Tag>
  )
}

export function RevealItem({ className, style, children, as = 'div' }: Common) {
  const Tag = m[as] as ElementType
  return (
    <Tag data-reveal className={className} style={style} variants={item}>
      {children}
    </Tag>
  )
}

/** A hairline that draws by scaling from 0 to 1 along its length. */
export function RevealRule({
  className = '',
  style,
  axis = 'x',
  origin = 'start',
  delay = 0,
  duration = T_SLOW,
}: {
  className?: string
  style?: CSSProperties
  axis?: 'x' | 'y'
  origin?: 'start' | 'end'
  delay?: number
  duration?: number
}) {
  const scaleKey = axis === 'x' ? 'scaleX' : 'scaleY'
  const transformOrigin =
    axis === 'x' ? (origin === 'start' ? '0% 50%' : '100% 50%') : origin === 'start' ? '50% 0%' : '50% 100%'
  return (
    <m.div
      aria-hidden
      data-reveal
      className={className}
      style={{ ...style, transformOrigin }}
      initial={{ [scaleKey]: 0 }}
      whileInView={{ [scaleKey]: 1 }}
      viewport={VIEWPORT}
      transition={{ duration, ease: EASE_IN_OUT, delay }}
    />
  )
}
