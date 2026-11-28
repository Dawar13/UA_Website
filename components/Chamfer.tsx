import type { CSSProperties, ElementType, ReactNode } from 'react'

const SIZE = { s: 'var(--chamfer-s)', m: 'var(--chamfer-m)', l: 'var(--chamfer-l)' } as const

type Props = {
  size?: keyof typeof SIZE
  /** Hairline outline colour (any CSS colour or token). The cut corner gets its own 45 degree line. */
  stroke?: string
  as?: ElementType
  className?: string
  style?: CSSProperties
  children?: ReactNode
} & Record<string, unknown>

/**
 * The brand's only non-rectangular form: one 45 degree cut, always top-right.
 * Use on the hero nameplate, buttons, deployment squares, engine image frames
 * and platform diagram nodes. Nowhere else.
 */
export function Chamfer({ size = 'm', stroke, as: Tag = 'div', className = '', style, children, ...rest }: Props) {
  return (
    <Tag
      {...rest}
      className={`chamfer relative ${className}`}
      style={{ ...style, ['--c' as string]: SIZE[size] }}
    >
      {children}
      {stroke ? <ChamferStroke colour={stroke} /> : null}
    </Tag>
  )
}

/** 1px outline that follows the chamfered edge. Place inside a `.chamfer` element. */
export function ChamferStroke({ colour }: { colour: string }) {
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0" style={{ color: colour }}>
      <span className="absolute inset-0 border border-current" />
      <span
        className="absolute top-0 h-px bg-current"
        style={{
          left: 'calc(100% - var(--c))',
          width: 'calc(var(--c) * 1.41421356)',
          transformOrigin: '0 0',
          transform: 'rotate(45deg)',
        }}
      />
    </span>
  )
}
