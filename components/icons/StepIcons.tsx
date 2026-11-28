import type { ReactNode } from 'react'

// Five step icons for How it works, drawn as one set on a 32px grid:
// 1px strokes on half-pixel coordinates, square caps, mitred joins,
// rectangles, 45 degree chamfers and orthogonal lines only.

export type StepIconName = 'connect' | 'read' | 'structure' | 'decide' | 'compound'

const SHAPES: Record<StepIconName, ReactNode> = {
  // Several inputs converge on a bus and run into one block
  connect: (
    <>
      <rect x="2.5" y="6.5" width="4" height="4" />
      <rect x="2.5" y="14.5" width="4" height="4" />
      <rect x="2.5" y="22.5" width="4" height="4" />
      <path d="M7.5 8.5H13.5V24.5H7.5M7.5 16.5H21.5" />
      <path d="M22.5 10.5H26.5L29.5 13.5V22.5H22.5Z" />
    </>
  ),
  // A drawing sheet crossed by a scan line, with a dimension mark
  read: (
    <>
      <path d="M4.5 6.5H24.5L28.5 10.5V25.5H4.5Z" />
      <path d="M1.5 14.5H30.5" />
      <path d="M9.5 20.5H23.5M9.5 18.5V22.5M23.5 18.5V22.5" />
    </>
  ),
  // A table: header row, key column, records
  structure: (
    <>
      <rect x="4.5" y="6.5" width="24" height="19" />
      <path d="M4.5 11.5H28.5M4.5 16.5H28.5M4.5 21.5H28.5M11.5 6.5V25.5" />
    </>
  ),
  // One path branches into options and resolves to the chosen one
  decide: (
    <>
      <path d="M2.5 16.5H10.5M10.5 8.5V24.5M10.5 8.5H17.5M10.5 24.5H17.5M10.5 16.5H17.5M22.5 16.5H29.5" />
      <rect x="17.5" y="6.5" width="4" height="4" />
      <rect x="17.5" y="22.5" width="4" height="4" />
      <rect x="17.5" y="14.5" width="4" height="4" fill="currentColor" />
    </>
  ),
  // Stacked records, with the latest result looped back onto the stack
  compound: (
    <>
      <rect x="3.5" y="10.5" width="18" height="4" />
      <rect x="3.5" y="16.5" width="18" height="4" />
      <rect x="3.5" y="22.5" width="18" height="4" />
      <path d="M21.5 24.5H27.5V4.5H12.5V6.5" />
      <path d="M12.5 10L9.5 6.5H15.5Z" fill="currentColor" stroke="none" />
    </>
  ),
}

export function StepIcon({ name, className = '' }: { name: StepIconName; className?: string }) {
  return (
    <svg
      aria-hidden
      width="32"
      height="32"
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      strokeLinecap="square"
      strokeLinejoin="miter"
      className={className}
    >
      {SHAPES[name]}
    </svg>
  )
}
