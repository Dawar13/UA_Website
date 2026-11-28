'use client'

import { useSyncExternalStore } from 'react'

/**
 * Subscribes to a media query. Returns `serverValue` during prerender and the
 * first client render, then the live value.
 */
export function useMediaQuery(query: string, serverValue = false): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query)
      mql.addEventListener('change', onChange)
      return () => mql.removeEventListener('change', onChange)
    },
    () => window.matchMedia(query).matches,
    () => serverValue,
  )
}

/** Tailwind breakpoints, kept in step with app/globals.css */
export const MQ = {
  tablet: '(min-width: 768px)',
  desktop: '(min-width: 1024px)',
  wide: '(min-width: 1280px)',
} as const
