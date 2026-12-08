'use client'

import type { ReactNode } from 'react'
import type { View } from '@/lib/view'
import { useView } from './ViewProvider'

const EMPTY = { __html: '' }

/**
 * One view's sections on the home page (lib/view.ts). Both panels are rendered
 * on the server and CSS shows the one for `data-view` on <html>, so the right
 * view paints first. Only the panel on screen is hydrated, as in HydrateWhen:
 * the other keeps its server markup untouched (React does not hydrate inside
 * dangerouslySetInnerHTML), costs no script, and starts nothing (no films, no
 * observers). It is rendered live the moment the visitor switches to it.
 */
export function ViewPanel({ view, children }: { view: View; children: ReactNode }) {
  const { live } = useView()
  return live.has(view) ? (
    <div data-view-panel={view} data-only={view}>
      {children}
    </div>
  ) : (
    <div data-view-panel={view} data-only={view} dangerouslySetInnerHTML={EMPTY} suppressHydrationWarning />
  )
}
