// Builds every image the site serves from the originals in assets-src/.
// Output goes to public/ and a manifest to content/images.generated.json,
// which lib/images.ts reads to build srcset strings.
//
// Hero photographs: AVIF + JPEG at 1600, 2400 and 3200px. Widths larger than
// the source are skipped; if the source is smaller than every target width it
// is resampled once to the smallest target so the pipeline shape stays the same
// when full-resolution photographs replace the reference files.

import { createHash } from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const ROOT = path.resolve(import.meta.dirname, '..')
const SRC = path.join(ROOT, 'assets-src')
const PUBLIC = path.join(ROOT, 'public')
const MANIFEST = path.join(ROOT, 'content', 'images.generated.json')

const BLUE_DEEP = { r: 0x0b, g: 0x2a, b: 0x6f }

const HERO_WIDTHS = [1600, 2400, 3200]

// The hero is now three videos (founder, third round; scripts/build-videos.mjs). These
// are their posters: each clip's exact first frame, which paints before the video has
// loaded and stays as the still for reduced motion. See CLAUDE.md sections 6.1 and 8.
// The photographs used before are kept, unused, in assets-src/ (Hero_new_*.jpg) and
// assets-src/previous/.
const HERO = [
  ['hero-01', 'hero-video/hero-01.jpg'], // rocket engine static fire
  ['hero-02', 'hero-video/hero-02.jpg'], // race cars at night
  ['hero-03', 'hero-video/hero-03.jpg'], // industrial plant at golden hour
]

const DRAWINGS = [
  ['drawing-01', 'Engineering drawing_4.webp'], // flange assembly, A3, 2500px
  ['drawing-02', 'Eng_drawing_2.jpg'], // two-speed transmission, design layout
  ['drawing-03', 'Engineering drawing_3.jpg'], // turned part, stainless steel
  ['drawing-04', 'Eng drawing_1.webp'], // flange coupling with bill of materials
  // Excavator bucket assembly: two A3 sheets stacked in one 735 x 1045 file
  // (supplied as Engineering_drwaing_JCB_claw.jpg). Split on the white band
  // between them: the top sheet's outer line ends at row 517, rows 518 to 526
  // are paper, the bottom sheet's outer line starts at row 527. Each crop keeps
  // the 2 to 3px of paper the file has round its sheets.
  ['drawing-05', 'Engineering drawing_5_bucket.jpg', { left: 0, top: 0, width: 735, height: 520 }], // views and title block
  ['drawing-06', 'Engineering drawing_5_bucket.jpg', { left: 0, top: 524, width: 735, height: 521 }], // sections and isometric
]
const DRAWING_WIDTHS = [1600, 2400]

// Footer: a full-bleed background behind the whole closing sheet, so the same
// widths as the hero. The supplied source is 736px wide (portrait), below every
// target, so it is resampled once to 1600px with gentle sharpening; larger widths
// appear automatically when a full-resolution landscape source replaces it.
const FOOTER = [['footer-01', 'Blueprint to metal_footer image.jpg']]
const FOOTER_WIDTHS = [1600, 2400, 3200]

const BLUEPRINT_SOURCE = 'Eng_drawing_2.jpg'

function targetWidths(sourceWidth, widths) {
  const fit = widths.filter((w) => w <= sourceWidth)
  if (fit.length) return fit
  return [widths[0]]
}

async function ensureDir(dir) {
  await fs.mkdir(dir, { recursive: true })
}

/**
 * Hero widths: every target the source can fill. A source narrower than all of
 * them (the supplied set is 626 to 736px) is upscaled to 1600 and 2400, so wide
 * and high-density screens (a 1468px laptop at 125% is 1835 device pixels) take
 * the 2400 and the browser only ever scales down, instead of stretching a 1600
 * a second time. Full-resolution photographs get their own widths automatically.
 */
function heroWidths(sourceWidth) {
  const fit = HERO_WIDTHS.filter((w) => w <= sourceWidth)
  if (!fit.length) return HERO_WIDTHS.slice(0, 2)
  // A source between two targets (the 1920px video posters) is also served at its own width
  return sourceWidth > fit[fit.length - 1] ? [...fit, sourceWidth] : fit
}

async function buildHero(manifest) {
  const dir = path.join(PUBLIC, 'hero')
  // Start clean so no photograph from an earlier set is left behind and served.
  await fs.rm(dir, { recursive: true, force: true })
  await ensureDir(dir)
  for (const [name, file] of HERO) {
    const input = path.join(SRC, file)
    const meta = await sharp(input).metadata()
    const widths = heroWidths(meta.width)
    let outHeight = 0
    for (const w of widths) {
      const pipeline = sharp(input).resize({ width: w, kernel: 'lanczos3' })
      // Upscaled from a small source: one lanczos step straight to the target
      // width (never a second stretch in the browser), then sharpening tuned to
      // the stretch, stronger the further it goes, kept off flat areas.
      if (w > meta.width) {
        const factor = w / meta.width
        pipeline.sharpen({ sigma: 0.5 + 0.18 * factor, m1: 0.6, m2: 2.2, x1: 2, y2: 10, y3: 20 })
      }
      // Gentle compression with full colour resolution (4:4:4): heavy AVIF
      // compression smears exactly the fine detail an upscale already lacks.
      const avif = await pipeline
        .clone()
        .avif({ quality: 74, effort: 6, chromaSubsampling: '4:4:4' })
        .toFile(path.join(dir, `${name}-${w}.avif`))
      await pipeline
        .clone()
        .jpeg({ quality: 88, mozjpeg: true, progressive: true, chromaSubsampling: '4:4:4' })
        .toFile(path.join(dir, `${name}-${w}.jpg`))
      outHeight = avif.height
    }
    manifest[name] = {
      dir: '/hero',
      widths,
      formats: ['avif', 'jpg'],
      width: widths[widths.length - 1],
      height: outHeight,
      sourceWidth: meta.width,
    }
  }
}

async function buildDrawings(manifest) {
  const dir = path.join(PUBLIC, 'drawings')
  await ensureDir(dir)
  for (const [name, file, crop] of DRAWINGS) {
    const input = path.join(SRC, file)
    // A crop (one sheet of a multi-sheet file) stands in for the source size.
    const meta = crop ?? (await sharp(input).metadata())
    // Line art: never upscale, keep the native file as the largest size.
    const widths = [...DRAWING_WIDTHS.filter((w) => w < meta.width), meta.width]
    let outHeight = meta.height
    for (const w of widths) {
      const source = crop ? sharp(input).extract(crop) : sharp(input)
      const info = await source
        .flatten({ background: '#ffffff' })
        .resize({ width: w, kernel: 'lanczos3' })
        .webp({ quality: 90, smartSubsample: true })
        .toFile(path.join(dir, `${name}-${w}.webp`))
      outHeight = info.height
    }
    manifest[name] = { dir: '/drawings', widths, formats: ['webp'], width: meta.width, height: outHeight }
  }
}

// White linework on --blue-deep, derived from the transmission design layout.
async function buildBlueprint(manifest) {
  const dir = path.join(PUBLIC, 'drawings')
  const input = path.join(SRC, BLUEPRINT_SOURCE)
  const meta = await sharp(input).metadata()
  const { width, height } = meta

  // Line strength as an alpha mask: dark ink becomes opaque, paper transparent.
  const mask = await sharp(input)
    .greyscale()
    .normalise({ lower: 2, upper: 96 })
    .negate()
    .linear(1.35, -38)
    .toColourspace('b-w')
    .raw()
    .toBuffer()

  const lines = await sharp({ create: { width, height, channels: 3, background: '#ffffff' } })
    .joinChannel(mask, { raw: { width, height, channels: 1 } })
    .png()
    .toBuffer()

  const info = await sharp({ create: { width, height, channels: 3, background: BLUE_DEEP } })
    .composite([{ input: lines }])
    .webp({ quality: 90 })
    .toFile(path.join(dir, `blueprint-${width}.webp`))

  manifest.blueprint = { dir: '/drawings', widths: [width], formats: ['webp'], width, height: info.height }
}

async function buildFooter(manifest) {
  const dir = path.join(PUBLIC, 'footer')
  await ensureDir(dir)
  for (const [name, file] of FOOTER) {
    // Clear earlier sizes of this image so a changed width list never ships stale files
    for (const old of await fs.readdir(dir)) {
      if (old.startsWith(`${name}-`)) await fs.rm(path.join(dir, old))
    }
    const input = path.join(SRC, file)
    const meta = await sharp(input).metadata()
    // Same treatment as the hero (founder: the footer photograph looked soft): a small
    // source is upscaled in one lanczos step to both 1600 and 2400, so a wide or dense
    // screen takes the 2400 and the browser only scales down; sharpening tuned to the
    // stretch; gentle compression with full colour resolution.
    const widths = FOOTER_WIDTHS.filter((w) => w <= meta.width).length
      ? targetWidths(meta.width, FOOTER_WIDTHS)
      : FOOTER_WIDTHS.slice(0, 2)
    let outHeight = 0
    for (const w of widths) {
      const pipeline = sharp(input).resize({ width: w, kernel: 'lanczos3' })
      if (w > meta.width) {
        const factor = w / meta.width
        pipeline.sharpen({ sigma: 0.5 + 0.18 * factor, m1: 0.6, m2: 2.2, x1: 2, y2: 10, y3: 20 })
      }
      const avif = await pipeline
        .clone()
        .avif({ quality: 74, effort: 6, chromaSubsampling: '4:4:4' })
        .toFile(path.join(dir, `${name}-${w}.avif`))
      await pipeline
        .clone()
        .jpeg({ quality: 88, mozjpeg: true, progressive: true, chromaSubsampling: '4:4:4' })
        .toFile(path.join(dir, `${name}-${w}.jpg`))
      outHeight = avif.height
    }
    manifest[name] = {
      dir: '/footer',
      widths,
      formats: ['avif', 'jpg'],
      width: widths[widths.length - 1],
      height: outHeight,
      sourceWidth: meta.width,
    }
  }
}

// Deployment: the founder's three square tiles (white motif on a deep blue
// gradient), one per option. Shown at up to 264px in a chamfered square on
// tablet and desktop and at 112px on phones, so 320 to 960 covers 1x to 3x
// screens. Square sources, never upscaled.
const DEPLOYMENT = [
  ['deployment-01', 'Deploy_on-prem.png'], // server rack inside a square frame
  ['deployment-02', 'Deploy_cloud.png'], // white watercolour cloud
  ['deployment-03', 'Deploy_whatsapp.png'], // the WhatsApp glyph on a slate tile
]
const DEPLOYMENT_WIDTHS = [320, 640, 960]

async function buildDeployment(manifest) {
  const dir = path.join(PUBLIC, 'deployment')
  // Start clean so a changed width list never ships stale files.
  await fs.rm(dir, { recursive: true, force: true })
  await ensureDir(dir)
  for (const [name, file] of DEPLOYMENT) {
    const input = path.join(SRC, file)
    const meta = await sharp(input).metadata()
    const side = Math.min(meta.width, meta.height)
    const widths = targetWidths(side, DEPLOYMENT_WIDTHS)
    for (const w of widths) {
      // Square crop from the centre, in case a replacement source is not square.
      const pipeline = sharp(input).resize({ width: w, height: w, fit: 'cover', kernel: 'lanczos3' })
      await pipeline.clone().avif({ quality: 60, effort: 6 }).toFile(path.join(dir, `${name}-${w}.avif`))
      await pipeline.clone().jpeg({ quality: 84, mozjpeg: true, progressive: true }).toFile(path.join(dir, `${name}-${w}.jpg`))
    }
    const largest = widths[widths.length - 1]
    manifest[name] = {
      dir: '/deployment',
      widths,
      formats: ['avif', 'jpg'],
      width: largest,
      height: largest,
      sourceWidth: meta.width,
    }
  }
}

// Link preview (Open Graph and Twitter cards): the footer photograph, cropped to
// a 1200x630 band that holds the blueprint tower, the beam, the hanging grab and
// the lit works beneath, so "blueprint to metal" reads even as a thumbnail. The
// file name carries a content hash: WhatsApp, X and LinkedIn cache previews by
// URL, so a changed image gets a new URL instead of a stale card.
const SHARE = { file: 'Blueprint to metal_footer image.jpg', top: 424, width: 1200, height: 630 }

async function buildShare(manifest) {
  const dir = path.join(PUBLIC, 'og')
  await fs.rm(dir, { recursive: true, force: true })
  await ensureDir(dir)
  const input = path.join(SRC, SHARE.file)
  const meta = await sharp(input).metadata()
  const cropHeight = Math.round((meta.width * SHARE.height) / SHARE.width)
  const top = Math.max(0, Math.min(SHARE.top, meta.height - cropHeight))
  const pipeline = sharp(input)
    .extract({ left: 0, top, width: meta.width, height: cropHeight })
    .resize(SHARE.width, SHARE.height, { kernel: 'lanczos3' })
  if (SHARE.width > meta.width) pipeline.sharpen({ sigma: 0.6 })
  const buf = await pipeline.jpeg({ quality: 84, mozjpeg: true, progressive: true }).toBuffer()
  const name = `share-${createHash('sha256').update(buf).digest('hex').slice(0, 10)}.jpg`
  await fs.writeFile(path.join(dir, name), buf)
  manifest.share = { src: `/og/${name}`, width: SHARE.width, height: SHARE.height, type: 'image/jpeg', bytes: buf.length }
}

const manifest = {}
await buildHero(manifest)
await buildDrawings(manifest)
await buildBlueprint(manifest)
await buildFooter(manifest)
await buildDeployment(manifest)
await buildShare(manifest)
await fs.writeFile(MANIFEST, JSON.stringify(manifest, null, 2) + '\n')
console.log(`images: ${Object.keys(manifest).length} sets written`)
