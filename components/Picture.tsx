import type { CSSProperties } from 'react'
import type { ImageKey } from '@/content/site'
import { imageSet, mimeType } from '@/lib/images'

type Props = {
  image: ImageKey
  alt: string
  /** Sizes attribute; describe the rendered width so the right file is chosen */
  sizes: string
  className?: string
  imgClassName?: string
  style?: CSSProperties
  imgStyle?: CSSProperties
  priority?: boolean
  draggable?: boolean
}

/** <picture> for files produced by scripts/build-images.mjs */
export function Picture({ image, alt, sizes, className, imgClassName, style, imgStyle, priority, draggable }: Props) {
  const set = imageSet(image)
  const preferred = set.formats.slice(0, -1)
  const fallback = set.formats[set.formats.length - 1]
  return (
    <picture className={className} style={style}>
      {preferred.map((f) => (
        <source key={f} type={mimeType(f)} srcSet={set.srcSet[f]} sizes={sizes} />
      ))}
      <img
        src={set.src}
        srcSet={set.srcSet[fallback]}
        sizes={sizes}
        width={set.width}
        height={set.height}
        alt={alt}
        className={imgClassName}
        style={imgStyle}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        decoding={priority ? 'sync' : 'async'}
        draggable={draggable}
      />
    </picture>
  )
}
