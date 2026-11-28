'use client'

import { useEffect, useState, type ReactNode } from 'react'

/** Where the pinned stages take over from the stacked lists: Tailwind's `md`, in the same unit */
export const PINNED_QUERY = '(min-width: 48rem)'
export const STACKED_QUERY = 'not all and (min-width: 48rem)'

const EMPTY = { __html: '' }

type Props = {
  /** Media query under which CSS shows this variant */
  query: string
  as?: 'div' | 'ol'
  className?: string
  children: ReactNode
}

/**
 * One of a pair of layouts that are both rendered on the server and swapped by
 * CSS at a breakpoint (a pinned stage and its stacked fallback). Only the one
 * the visitor can see is hydrated. The other keeps its server markup exactly
 * as it is, because React does not hydrate inside an element rendered with
 * dangerouslySetInnerHTML, and is rendered live as soon as the viewport
 * crosses into its range, so a resize or a rotation still gets a working
 * layout. Without JavaScript nothing here runs and the server markup stands.
 */
export function HydrateWhen({ query, as: Tag = 'div', className, children }: Props) {
  const [live, setLive] = useState(() => typeof window === 'undefined' || window.matchMedia(query).matches)

  useEffect(() => {
    if (live) return
    const mql = window.matchMedia(query)
    const check = () => {
      if (mql.matches) setLive(true)
    }
    mql.addEventListener('change', check)
    check()
    return () => mql.removeEventListener('change', check)
  }, [live, query])

  return live ? (
    <Tag className={className}>{children}</Tag>
  ) : (
    <Tag className={className} dangerouslySetInnerHTML={EMPTY} suppressHydrationWarning />
  )
}
