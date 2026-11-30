import type { AnchorHTMLAttributes } from 'react'

type Variant = 'primary' | 'on-dark'

const VARIANT: Record<Variant, string> = {
  primary: 'bg-blue-signal text-white hover:bg-blue-night focus-visible:outline-white',
  'on-dark': 'bg-white text-blue-night hover:bg-blue-signal hover:text-white focus-visible:outline-blue-signal',
}

/* The chamfer's clip-path would cut away an outline drawn outside the box, so
   the focus ring is drawn 4px inside it, in a colour that reads on the fill. */
const FOCUS = 'focus-visible:-outline-offset-4'

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & {
  variant?: Variant
  label: string
}

/** Rectangular, chamfered (small), Plex Mono label, 44px minimum height, arrow that moves 4px on hover. */
export function Button({ variant = 'primary', label, className = '', ...rest }: Props) {
  // Links off the site (the Calendly booking page) open in a new tab, so the visitor keeps this page.
  const external = typeof rest.href === 'string' && /^https?:\/\//.test(rest.href)
  return (
    <a
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      // The primary button's blue fill takes the white cursor (globals.css, Cursor)
      data-surface={variant === 'primary' ? 'dark' : undefined}
      {...rest}
      className={`chamfer chamfer-s group inline-flex min-h-11 items-center gap-3 pl-5 pr-6 t-label transition-colors duration-[var(--t-fast)] ease-out ${FOCUS} ${VARIANT[variant]} ${className}`}
    >
      <span>{label}</span>
      <Arrow className="transition-transform duration-[var(--t-fast)] ease-out group-hover:translate-x-1" />
    </a>
  )
}

/** 12px arrow drawn on the grid */
export function Arrow({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden width="12" height="12" viewBox="0 0 12 12" fill="none" className={className}>
      <path d="M0 6h10.5M6.5 2l4 4-4 4" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}
