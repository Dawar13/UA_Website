import manifest from '@/content/images.generated.json'
import type { ImageKey } from '@/content/site'

type Entry = {
  dir: string
  widths: number[]
  formats: string[]
  width: number
  height: number
}

const entries = manifest as Record<ImageKey, Entry>

export type ImageSet = {
  /** Largest file in the fallback format, for <img src> */
  src: string
  /** srcset per format, e.g. { avif: '...', jpg: '...' }; the last format is the fallback */
  srcSet: Record<string, string>
  formats: string[]
  width: number
  height: number
}

const MIME: Record<string, string> = {
  avif: 'image/avif',
  webp: 'image/webp',
  jpg: 'image/jpeg',
}

export function mimeType(format: string): string {
  return MIME[format] ?? `image/${format}`
}

/**
 * Files produced by scripts/build-images.mjs, read from the generated manifest.
 * Use the formats in order inside <picture>: earlier formats are preferred.
 */
export function imageSet(key: ImageKey): ImageSet {
  const e = entries[key]
  if (!e) throw new Error(`Unknown image "${key}". Run npm run images.`)
  const srcSet: Record<string, string> = {}
  for (const f of e.formats) {
    srcSet[f] = e.widths.map((w) => `${e.dir}/${key}-${w}.${f} ${w}w`).join(', ')
  }
  const fallback = e.formats[e.formats.length - 1]
  const largest = e.widths[e.widths.length - 1]
  return {
    src: `${e.dir}/${key}-${largest}.${fallback}`,
    srcSet,
    formats: e.formats,
    width: e.width,
    height: e.height,
  }
}

/** The integration logos, packed by scripts/build-images.mjs into one sprite (section 6.8) */
export type LogoKey = keyof typeof manifest.logos.marks

export type LogoMark = {
  key: LogoKey
  /** The sprite and its size, in display px */
  src: string
  sheetW: number
  sheetH: number
  /** The mark's row in the sprite and its size, in display px (every mark starts at x 0) */
  y: number
  w: number
  h: number
}

export function logoMark(key: LogoKey): LogoMark {
  const { src, width, height, marks } = manifest.logos
  return { key, src, sheetW: width, sheetH: height, ...marks[key] }
}
