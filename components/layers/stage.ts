// Shared by the server section and the client stage, so kept out of 'use client' modules.

/** Scroll per layer through the pinned sheet, in vh (CLAUDE.md 6.3) */
export const LAYERS_STAGE_VH = 100

/**
 * Where the architecture sheet pins: 1024px and up when at least 35rem tall,
 * and 768px and up in portrait. Below 35rem the sheet cannot hold its
 * contents, and a landscape tablet narrower than 1024px leaves the text too
 * narrow a column, so those get the stacked layout. Keep in step with
 * LayersSheet.module.css.
 */
export const LAYERS_PINNED_QUERY = '(min-width: 64rem) and (min-height: 35rem), (min-width: 48rem) and (orientation: portrait)'
/** Everything else (written out, as a media query list cannot negate a list) */
export const LAYERS_STACKED_QUERY =
  'not all and (min-width: 48rem), (max-width: 63.99rem) and (orientation: landscape), (max-height: 34.99rem)'
