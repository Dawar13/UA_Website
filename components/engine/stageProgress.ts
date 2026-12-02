import type { MotionValue } from 'motion/react'
import { createContext } from 'react'

/**
 * The pinned stage's scroll progress, for visuals that follow the scroll inside
 * their panel instead of playing on a clock (panel 07). Null outside the stage.
 */
export type StageProgress = { progress: MotionValue<number>; panels: number; dwell: number }

export const StageProgressContext = createContext<StageProgress | null>(null)

/** Where the scroll is within panel `index`: 0 as it becomes active, 1 as it hands over */
export function panelProgress({ panels, dwell }: StageProgress, p: number, index: number): number {
  const t = ((p - dwell) / (1 - 2 * dwell)) * panels - index
  return Math.min(1, Math.max(0, t))
}
