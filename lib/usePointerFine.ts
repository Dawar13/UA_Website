'use client'

import { useMediaQuery } from './useMediaQuery'

/** True for a mouse or trackpad. Pointer effects are off for touch (coarse pointers). */
export function usePointerFine(): boolean {
  return useMediaQuery('(hover: hover) and (pointer: fine)')
}
