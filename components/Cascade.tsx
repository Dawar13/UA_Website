'use client'

import { useInView } from 'motion/react'
import { createContext, useContext, useEffect, useState, type ReactNode, type RefObject } from 'react'
import { VIEWPORT } from './Reveal'

type Clock = { start: number | null }

const CascadeContext = createContext<Clock | null>(null)

/**
 * Shares one clock between items that reveal in order. Items that enter the
 * viewport together keep their offsets (a row on desktop); an item scrolled
 * to later (the same list stacked on mobile) plays at once instead of waiting
 * for an offset that has already passed.
 */
export function Cascade({ children }: { children: ReactNode }) {
  const [clock] = useState<Clock>(() => ({ start: null }))
  return <CascadeContext.Provider value={clock}>{children}</CascadeContext.Provider>
}

/**
 * Returns null until the element is in view, then the delay in seconds at
 * which it should play: its offset from the moment the first item of the
 * cascade appeared, less the time already elapsed.
 */
export function useCascade(ref: RefObject<Element | null>, offset: number): number | null {
  const clock = useContext(CascadeContext)
  const inView = useInView(ref, VIEWPORT)
  const [delay, setDelay] = useState<number | null>(null)

  useEffect(() => {
    if (!inView || delay !== null) return
    const now = performance.now() / 1000
    const c = clock ?? { start: null }
    if (c.start === null) c.start = now
    setDelay(Math.max(0, c.start + offset - now))
  }, [inView, delay, clock, offset])

  return delay
}
