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
  // The Supplier view's films (founder, supplier round; public/media/supplier/)
  ['supplier-hero-01', 'hero-video/supplier-hero-01.jpg'], // container cranes at night
  ['supplier-hero-02', 'hero-video/supplier-hero-02.jpg'], // a steel pour with sparks
  ['supplier-hero-03', 'hero-video/supplier-hero-03.jpg'], // a machine shop in low sun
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
    // The Supplier posters also come at 960 wide, for phones (a 412px phone at DPR 1.75 needs about 720)
    const widths = name.startsWith('supplier-') ? [960, ...heroWidths(meta.width)] : heroWidths(meta.width)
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
      // The Supplier view's posters are dense night and spark scenes, shown under the
      // blue overlay only until the first film plays: at full quality the first was
      // 210 KB against the OEM poster's 31 KB, so they are compressed harder (66 KB).
      const light = name.startsWith('supplier-')
      const avif = await pipeline
        .clone()
        .avif(light ? { quality: 40, effort: 6, chromaSubsampling: '4:2:0' } : { quality: 74, effort: 6, chromaSubsampling: '4:4:4' })
        .toFile(path.join(dir, `${name}-${w}.avif`))
      await pipeline
        .clone()
        .jpeg(
          light
            ? { quality: 68, mozjpeg: true, progressive: true }
            : { quality: 88, mozjpeg: true, progressive: true, chromaSubsampling: '4:4:4' },
        )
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

// Machine vision (founder, vision round): the photograph inside the inspection view,
// a machined hub on a grainy deep-blue ground (assets-src/vision/hub.png, 2250px
// square). Served whole, so its normalised feature geometry (components/vision/
// geometry.ts) holds at every width. The view is at most about 910px wide and the
// photograph overfills it by up to 6%, so 640 to 1800 covers 1x to 2x screens;
// never upscaled. AVIF at 4:4:4 keeps the grain and the blue without blotches.
//
// The hub's body carries a third-party brand mark (founder: hide it). It is retouched
// out here, before resizing, and the original is left untouched: the band of the body
// it sits on is repainted from the clean body just to its right, shifted along the
// hub's axis. The body's shading runs along the axis, so the shifted band matches its
// highlights, edges and grain; the seams are feathered over 24px across and 10px at
// the ends, so none shows. `patch` is in pixels of the 2250px original.
const VISION = [
  {
    name: 'vision-hub',
    file: 'vision/hub.png',
    patch: { x0: 1000, x1: 1136, y0: 432, y1: 962, shift: 150, feather: 24, featherY: 10 },
  },
]
const VISION_WIDTHS = [640, 960, 1280, 1800]

/** The source with one region repainted from the same image `shift` pixels along x, feathered at its edges */
async function repaintAlong(input, { x0, x1, y0, y1, shift, feather, featherY }) {
  const { data, info } = await sharp(input).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const { width, height, channels } = info
  const out = Buffer.from(data)
  // 1 inside the region, falling linearly to 0 across the feather outside it
  const ramp = (d, f) => (d >= 0 ? 1 : Math.max(0, 1 + d / f))
  for (let y = y0 - featherY; y < y1 + featherY; y++) {
    const wy = Math.min(ramp(y - y0, featherY), ramp(y1 - 1 - y, featherY))
    for (let x = x0 - feather; x < x1 + feather; x++) {
      const w = wy * Math.min(ramp(x - x0, feather), ramp(x1 - 1 - x, feather))
      if (w <= 0) continue
      const i = (y * width + x) * channels
      const j = (y * width + x + shift) * channels
      for (let c = 0; c < channels; c++) out[i + c] = Math.round(data[i + c] * (1 - w) + data[j + c] * w)
    }
  }
  return sharp(out, { raw: { width, height, channels } }).png().toBuffer()
}

async function buildVision(manifest) {
  const dir = path.join(PUBLIC, 'vision')
  // Start clean so a changed width list never ships stale files.
  await fs.rm(dir, { recursive: true, force: true })
  await ensureDir(dir)
  for (const { name, file, patch } of VISION) {
    const input = path.join(SRC, file)
    const meta = await sharp(input).metadata()
    const source = await repaintAlong(input, patch)
    const widths = targetWidths(meta.width, VISION_WIDTHS)
    let outHeight = 0
    for (const w of widths) {
      const pipeline = sharp(source).resize({ width: w, kernel: 'lanczos3' })
      const avif = await pipeline
        .clone()
        .avif({ quality: 62, effort: 6, chromaSubsampling: '4:4:4' })
        .toFile(path.join(dir, `${name}-${w}.avif`))
      await pipeline
        .clone()
        .jpeg({ quality: 84, mozjpeg: true, progressive: true })
        .toFile(path.join(dir, `${name}-${w}.jpg`))
      outHeight = avif.height
    }
    manifest[name] = {
      dir: '/vision',
      widths,
      formats: ['avif', 'jpg'],
      width: widths[widths.length - 1],
      height: outHeight,
      sourceWidth: meta.width,
    }
  }
}

// Engine panel 07 (founder): the database and the shop floor's dashboard, from
// the founder's two icons. Each source is a solid white icon on a blue-to-black
// gradient with light blue corners; only the white icon is kept, on a transparent
// ground. Alpha comes from how white a pixel is: its darkest channel, ramped from
// ICON_ALPHA_LO (below every background pixel, the light blue corners included,
// whose darkest channel peaks at 136) to ICON_ALPHA_HI. The colour is pure white
// everywhere, so no background colour can fringe an edge. The source is 2750px and
// shown at under 200px, so the ramp's slight erosion of the 2px edge is far below a
// pixel once downscaled, and the downscale itself makes the smooth anti-aliasing.
// Cropped to the icon with a small margin, so the served box is the glyph.
const ICONS = [
  ['icon-database', 'Icon_database.png'], // a database cylinder
  ['icon-monitor', 'Icon_monitor.png'], // a monitor with a magnifier, a pie chart and a rising bar chart
]
const ICON_WIDTHS = [256, 512]
const ICON_ALPHA_LO = 140
const ICON_ALPHA_HI = 200
/** Clear margin round the glyph, as a share of its larger side */
const ICON_PAD = 0.02

async function buildIcons(manifest) {
  const dir = path.join(PUBLIC, 'icons')
  await fs.rm(dir, { recursive: true, force: true })
  await ensureDir(dir)
  for (const [name, file] of ICONS) {
    const { data, info } = await sharp(path.join(SRC, file))
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true })
    const { width: W, height: H } = info
    const rgba = Buffer.alloc(W * H * 4, 255)
    let x0 = W
    let y0 = H
    let x1 = -1
    let y1 = -1
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x
        const darkest = Math.min(data[i * 3], data[i * 3 + 1], data[i * 3 + 2])
        const t = Math.min(1, Math.max(0, (darkest - ICON_ALPHA_LO) / (ICON_ALPHA_HI - ICON_ALPHA_LO)))
        const a = Math.round(255 * t * t * (3 - 2 * t))
        rgba[i * 4 + 3] = a
        if (a > 0) {
          if (x < x0) x0 = x
          if (x > x1) x1 = x
          if (y < y0) y0 = y
          if (y > y1) y1 = y
        }
      }
    }
    if (x1 < 0) throw new Error(`${file}: no white icon found`)
    const pad = Math.round(ICON_PAD * Math.max(x1 - x0 + 1, y1 - y0 + 1))
    const box = {
      left: Math.max(0, x0 - pad),
      top: Math.max(0, y0 - pad),
      width: Math.min(W, x1 + pad + 1) - Math.max(0, x0 - pad),
      height: Math.min(H, y1 + pad + 1) - Math.max(0, y0 - pad),
    }
    const widths = ICON_WIDTHS.filter((w) => w <= box.width)
    let outHeight = 0
    for (const w of widths) {
      const info = await sharp(rgba, { raw: { width: W, height: H, channels: 4 } })
        .extract(box)
        .resize({ width: w, kernel: 'lanczos3' })
        // Lossless keeps the edge ramps exact; `exact` keeps the colour white under transparent pixels
        .webp({ lossless: true, exact: true, effort: 6 })
        .toFile(path.join(dir, `${name}-${w}.webp`))
      outHeight = info.height
    }
    const largest = widths[widths.length - 1]
    manifest[name] = { dir: '/icons', widths, formats: ['webp'], width: largest, height: outHeight }
  }
}

// The hero's backer mark (founder, layers round): the Entrepreneurs First
// wordmark, supplied as a two-line purple wordmark on a pale ground
// (`EF logo.png`, 1200x400). The founder's reference sets it on one line in a
// coloured band, recoloured here to the site's blue and white: the letters are
// cut out of the ground (alpha from the green channel, where the purple ink is
// near 0 and the ground near 233), the two lines are set on one, FIRST after
// ENTREPRENEURS at a word space, and written as white letters on transparency.
// The band itself is drawn in CSS (--blue-signal), so its colour stays a token.
const BACKER = { name: 'backer-ef', file: 'backers/ef-logo.png' }
const BACKER_WIDTHS = [320, 640]
/** Word space between the two lines, as a share of the cap height */
const BACKER_WORD_SPACE = 0.25

async function buildBacker(manifest) {
  const dir = path.join(PUBLIC, 'backers')
  await fs.rm(dir, { recursive: true, force: true })
  await ensureDir(dir)
  const { data, info } = await sharp(path.join(SRC, BACKER.file)).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const { width: W, height: H } = info
  const green = (x, y) => data[(y * W + x) * 3 + 1]
  const ground = green(2, 2)
  let ink = 255
  for (let i = 1; i < data.length; i += 3) ink = Math.min(ink, data[i])
  const alpha = new Uint8Array(W * H)
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const t = Math.min(1, Math.max(0, (ground - green(x, y)) / (ground - ink)))
      alpha[y * W + x] = Math.round(255 * t)
    }
  // The two lines: runs of rows that carry ink, each trimmed to its own columns
  const rowInk = (y) => alpha.subarray(y * W, (y + 1) * W).some((a) => a > 32)
  const lines = []
  for (let y = 0, start = -1; y <= H; y++) {
    const on = y < H && rowInk(y)
    if (on && start < 0) start = y
    if (!on && start >= 0) {
      let x0 = W
      let x1 = -1
      for (let yy = start; yy < y; yy++)
        for (let x = 0; x < W; x++)
          if (alpha[yy * W + x] > 32) {
            x0 = Math.min(x0, x)
            x1 = Math.max(x1, x)
          }
      lines.push({ top: start, height: y - start, left: x0, width: x1 - x0 + 1 })
      start = -1
    }
  }
  if (lines.length !== 2) throw new Error(`${BACKER.file}: expected two lines of lettering, found ${lines.length}`)
  const [a, b] = lines
  const cap = Math.max(a.height, b.height)
  const gap = Math.round(BACKER_WORD_SPACE * cap)
  const OW = a.width + gap + b.width
  const rgba = Buffer.alloc(OW * cap * 4, 0)
  const place = (line, dx) => {
    for (let y = 0; y < line.height; y++)
      for (let x = 0; x < line.width; x++) {
        const o = (y * OW + dx + x) * 4
        rgba[o] = rgba[o + 1] = rgba[o + 2] = 255
        rgba[o + 3] = alpha[(line.top + y) * W + line.left + x]
      }
  }
  place(a, 0)
  place(b, a.width + gap)
  const widths = BACKER_WIDTHS.filter((w) => w <= OW)
  let outHeight = 0
  for (const w of widths) {
    const pipeline = sharp(rgba, { raw: { width: OW, height: cap, channels: 4 } }).resize({ width: w, kernel: 'lanczos3' })
    const out = await pipeline.clone().webp({ lossless: true, exact: true, effort: 6 }).toFile(path.join(dir, `${BACKER.name}-${w}.webp`))
    await pipeline.clone().png({ compressionLevel: 9 }).toFile(path.join(dir, `${BACKER.name}-${w}.png`))
    outHeight = out.height
  }
  manifest[BACKER.name] = { dir: '/backers', widths, formats: ['webp', 'png'], width: widths[widths.length - 1], height: outHeight }
}

// Product renders for the Supplier view's plant architecture (founder, supplier
// round): the Utopian Edge box and two line cameras, supplied as 2000px PNGs with
// the object floating in a transparent square. Each is trimmed to the object (plus
// a small clear margin) so its box is the product and it can be aligned by its
// edges, then served as WebP with alpha and a PNG fallback.
const PRODUCTS = [
  ['utopian-edge-box', 'products/edge-box.png'], // the edge computer, perforated case, open top
  ['line-camera', 'products/line-camera.png'], // machine vision camera, blue band
  ['line-camera-2', 'products/line-camera-2.png'], // area camera with a large lens
]
const PRODUCT_WIDTHS = [240, 480]
/** Clear margin round the trimmed object, as a share of its larger side */
const PRODUCT_PAD = 0.03

async function buildProducts(manifest) {
  const dir = path.join(PUBLIC, 'images')
  await fs.rm(dir, { recursive: true, force: true })
  await ensureDir(dir)
  for (const [name, file] of PRODUCTS) {
    const { data, info } = await sharp(path.join(SRC, file)).ensureAlpha().trim({ threshold: 1 }).raw().toBuffer({ resolveWithObject: true })
    const pad = Math.round(PRODUCT_PAD * Math.max(info.width, info.height))
    const trimmed = await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
      .extend({ top: pad, bottom: pad, left: pad, right: pad, background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png()
      .toBuffer()
    const widths = PRODUCT_WIDTHS.filter((w) => w <= info.width + 2 * pad)
    let outHeight = 0
    for (const w of widths) {
      const pipeline = sharp(trimmed).resize({ width: w, kernel: 'lanczos3' })
      const out = await pipeline.clone().webp({ quality: 88, alphaQuality: 100, effort: 6 }).toFile(path.join(dir, `${name}-${w}.webp`))
      await pipeline.clone().png({ compressionLevel: 9, palette: false }).toFile(path.join(dir, `${name}-${w}.png`))
      outHeight = out.height
    }
    const largest = widths[widths.length - 1]
    manifest[name] = { dir: '/images', widths, formats: ['webp', 'png'], width: largest, height: outHeight }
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

// Integration logos (founder): a small ink mark at the end of each system's row
// in the Integrations schematic (section 6.8). Sources in assets-src/logos/:
// Simple Icons' single-colour marks where it has the brand, else the logo from
// Wikimedia Commons or Wikipedia. Each is rasterised and turned to ink by how
// far each pixel is from white; trimmed; cut down to the brand's symbol where it
// sits beside a wordmark (`keep.w`, a share of the width) or to the word above
// a tagline (`keep.h`). Where the name is lettered in white on a coloured block
// (Infor), the lettering itself becomes the ink (`knockout`), since the block
// would read as a plain square at this size. Each is set to its display height
// `h` (odd, so a mark centred on a row's line lands on whole pixels) and packed into one sprite at 3x, so the
// drawing makes a single request. The manifest gives each mark's place in the
// sprite in display pixels.
const LOGO_SCALE = 3
const LOGO_INK = { r: 0x0a, g: 0x0e, b: 0x14 }
const LOGOS = [
  { key: 'sap', file: 'sap.svg', h: 13 },
  { key: 'oracle', file: 'oracle.svg', h: 11 },
  { key: 'dassault', file: 'dassaultsystemes.svg', h: 15 },
  { key: 'autodesk', file: 'autodesk.svg', h: 13 },
  { key: 'ptc', file: 'ptc.svg', h: 15, keep: { w: 0.4 } },
  { key: 'siemens', file: 'siemens.svg', h: 9 },
  { key: 'dynamics365', file: 'dynamics365.svg', h: 15 },
  { key: 'epicor', file: 'epicor.svg', h: 9 },
  { key: 'infor', file: 'infor.svg', h: 11, knockout: true },
  { key: 'tally', file: 'tally.png', h: 15, keep: { h: 0.8 } },
  { key: 'coupa', file: 'coupa.svg', h: 15, keep: { w: 0.306 } },
  { key: 'jaggaer', file: 'jaggaer.png', h: 9 },
  { key: 'thomsonreuters', file: 'thomsonreuters.svg', h: 15, keep: { w: 0.17 } },
  { key: 'excel', file: 'microsoftexcel.svg', h: 15 },
  { key: 'sharepoint', file: 'microsoftsharepoint.svg', h: 15 },
  { key: 'googledrive', file: 'googledrive.svg', h: 13 },
  { key: 'outlook', file: 'microsoftoutlook.svg', h: 15 },
  { key: 'whatsapp', file: 'whatsapp.svg', h: 15 },
]

/** A logo as an ink mask, trimmed to its ink and cut to `keep`, `h` x 3 pixels tall */
async function logoMark({ file, h, keep, knockout }) {
  const input = path.join(SRC, 'logos', file)
  // Render once at the default density to find one that gives about 1200px (the
  // metadata is no guide: Infor's file declares 76px and renders at about 900)
  const { info: probe } = await sharp(input).png().toBuffer({ resolveWithObject: true })
  const density = file.endsWith('.svg') ? Math.max(72, (72 * 1200) / Math.max(probe.width, probe.height)) : 72
  const { data, info } = await sharp(input, { density })
    .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  const { width: w } = info
  const ink = Buffer.alloc(w * info.height * 4)
  for (let i = 0; i < ink.length; i += 4) {
    const fromWhite = 1 - Math.min(data[i], data[i + 1], data[i + 2]) / 255
    const amount = Math.min(1, Math.max(0, (fromWhite - 0.12) / 0.4))
    ink[i] = LOGO_INK.r
    ink[i + 1] = LOGO_INK.g
    ink[i + 2] = LOGO_INK.b
    ink[i + 3] = Math.round(data[i + 3] * (knockout ? 1 - amount : amount))
  }
  // The ink's box (sharp's trim takes the top-left pixel as the background,
  // which is ink in a mark that fills its corner), then cut to `keep` and boxed again
  const box = (x0, y0, x1, y1) => {
    let l = x1, t = y1, r = x0, b = y0
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++)
        if (ink[(y * w + x) * 4 + 3] > 4) (l = Math.min(l, x)), (r = Math.max(r, x + 1)), (t = Math.min(t, y)), (b = Math.max(b, y + 1))
    return { l, t, r, b }
  }
  let k = box(0, 0, w, info.height)
  if (keep) k = box(k.l, k.t, k.l + Math.round((k.r - k.l) * (keep.w ?? 1)), k.t + Math.round((k.b - k.t) * (keep.h ?? 1)))
  const H = h * LOGO_SCALE
  const W = Math.round(((k.r - k.l) * H) / (k.b - k.t))
  const mark = await sharp(ink, { raw: { width: w, height: info.height, channels: 4 } })
    .extract({ left: k.l, top: k.t, width: k.r - k.l, height: k.b - k.t })
    .resize(W, H, { kernel: 'lanczos3' })
    .png()
    .toBuffer()
  return { data: mark, W, H }
}

async function buildLogos(manifest) {
  const dir = path.join(PUBLIC, 'logos')
  await fs.rm(dir, { recursive: true, force: true })
  await ensureDir(dir)
  const pad = 2 * LOGO_SCALE
  const placed = []
  let y = 0
  for (const logo of LOGOS) {
    const m = await logoMark(logo)
    placed.push({ key: logo.key, input: m.data, top: y, W: m.W, H: m.H })
    y += m.H + pad
  }
  const width = Math.max(...placed.map((p) => p.W))
  const height = y - pad
  const buf = await sharp({ create: { width, height, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite(placed.map((p) => ({ input: p.input, left: 0, top: p.top })))
    .webp({ lossless: true, effort: 6 })
    .toBuffer()
  const name = `logos-${createHash('sha256').update(buf).digest('hex').slice(0, 10)}.webp`
  await fs.writeFile(path.join(dir, name), buf)
  manifest.logos = {
    src: `/logos/${name}`,
    width: width / LOGO_SCALE,
    height: height / LOGO_SCALE,
    marks: Object.fromEntries(placed.map((p) => [p.key, { y: p.top / LOGO_SCALE, w: p.W / LOGO_SCALE, h: p.H / LOGO_SCALE }])),
  }
}

// The favicon (founder): the radial logo, supplied as a 2750px PNG with its white
// field on a black canvas. The canvas is trimmed, then the white margin round the
// ring, and the ring is set on a white square with a small margin so it fills the
// tab. Written into app/ under Next's icon file names, which link them with their
// sizes and a content hash (browsers cache favicons hard). icon2 (32px) is listed
// last, so a browser that takes the last icon gets the tab size.
const FAVICON = { file: 'Logo.png', margin: 0.04 }
const FAVICON_OUT = [
  ['icon1.png', 192],
  ['icon2.png', 32],
  ['apple-icon.png', 180],
]

async function buildFavicon() {
  const field = await sharp(path.join(SRC, FAVICON.file)).flatten({ background: '#fff' }).trim({ threshold: 40 }).toBuffer()
  const ring = await sharp(field).trim({ background: '#fff', threshold: 40 }).toBuffer({ resolveWithObject: true })
  const { width: w, height: h } = ring.info
  const side = Math.round(Math.max(w, h) * (1 + 2 * FAVICON.margin))
  const square = await sharp(ring.data)
    .extend({
      top: Math.floor((side - h) / 2),
      bottom: Math.ceil((side - h) / 2),
      left: Math.floor((side - w) / 2),
      right: Math.ceil((side - w) / 2),
      background: '#fff',
    })
    .toBuffer()
  for (const [name, size] of FAVICON_OUT) {
    await sharp(square)
      .resize(size, size, { kernel: 'lanczos3' })
      .png({ compressionLevel: 9 })
      .toFile(path.join(ROOT, 'app', name))
  }
}

// Backdrops (founder, supplier round, second review). Sources in assets-src/backdrops/.
//
// plant-sky and plant-sky-tall: the Supplier plant diagram's ground. The supplied
// dithered cloud (cloud-dither.png, 1024px square) is too small to stretch, and
// stretching a dither blurs it, so it is used for its tones only: greyscale, blurred
// until the old dots are gone, then dithered again at the output size with an 8x8
// ordered (Bayer) matrix into five site colours, blue-night to a pale blue-white.
// The dots stay crisp at every width, and five colours in a regular pattern compress
// to almost nothing (lossless WebP, about 17 KB at 2400px). `cell` is the dot size in
// image pixels; `top` picks the band of the square source the wide crop keeps.
//
// flow-glow: the Supplier timeline's card ground, from the supplied grainy blue
// gradient (flow-gradient.jpg, 563px). Blurred to drop its grain, enlarged, and
// given new fine grain at the output size, so it does not look stretched.
const SKY_SOURCE = 'backdrops/cloud-dither.png'
const SKY_PALETTE = [
  [0x07, 0x19, 0x3f], // --blue-night
  [0x0b, 0x2a, 0x6f], // --blue-deep
  [0x17, 0x47, 0xe0], // --blue-signal
  [0x78, 0xaa, 0xeb],
  [0xec, 0xf3, 0xfa],
]
const SKY = [
  ['plant-sky', [{ w: 1600, h: 600, cell: 2 }, { w: 2400, h: 900, cell: 3 }], 0.35],
  ['plant-sky-tall', [{ w: 720, h: 1080, cell: 2 }, { w: 1080, h: 1620, cell: 3 }], 0.5],
]
const BAYER8 = [
  [0, 48, 12, 60, 3, 51, 15, 63], [32, 16, 44, 28, 35, 19, 47, 31], [8, 56, 4, 52, 11, 59, 7, 55], [40, 24, 36, 20, 43, 27, 39, 23],
  [2, 50, 14, 62, 1, 49, 13, 61], [34, 18, 46, 30, 33, 17, 45, 29], [10, 58, 6, 54, 9, 57, 5, 53], [42, 26, 38, 22, 41, 25, 37, 21],
]
const FLOW_GLOW = { file: 'backdrops/flow-gradient.jpg', widths: [1000, 1600], aspect: 1034 / 1600, grain: 22 }

// engine-sky: the OEM Engine section's ground (founder, Engine round), behind the
// pinned stage's drawing frame. The supplied halftone cloud (engine-cloud.png, a 3000px
// square) is an enlarged web image whose dots are soft, so like the plant sky it is used
// for its tones only: blurred at its own size until its dots are gone, sampled once per
// dot of a new screen (`dots` across the square), and set again as a clustered-dot
// halftone at the output size: round dots on a square grid (the Euclidean spot
// function), hard-edged, in three colours. Where the source is sky, --blue-night carries
// pale blue dots; where it is cloud, a blue-white carries --blue-night dots, so the
// clouds stay white and grey as in the picture, their shadows in the site's night blue
// rather than black (the picture's black dots read dirty beside the deep blue section).
// The pitch is a whole number of pixels at every width (6, 8, 12 and 16), so every dot
// has the same shape, and three colours in a regular pattern compress to little
// (lossless WebP, about 10 to 80 KB). Served smooth, not pixelated: the browser only
// ever scales it down, which keeps the dots round.
const ENGINE_SKY = {
  file: 'backdrops/engine-cloud.png',
  sets: [['engine-sky', [900, 1200, 1800, 2400], 150]],
  /** Blur at the source's size, in px: its dots repeat about every 18px */
  blur: 7,
  // [paper, ink] where the source is cloud, and where it is sky
  cloud: [[0xec, 0xf3, 0xfa], [0x07, 0x19, 0x3f]], // the plant sky's blue-white; --blue-night
  sky: [[0x78, 0xaa, 0xeb], [0x07, 0x19, 0x3f]], // the plant sky's pale blue; --blue-night
  /** Sky where the source's blue exceeds its grey by this share (0 to 1), between the two */
  skyAt: [0.09, 0.14],
  /** Tone levels: source luma L0..L1 becomes O0..O1 */
  levels: [0.115, 0.92, 0.15, 0.97],
  /** The sky keeps at least this much ink, so its edge never fringes in pale blue */
  skyFloor: 0.62,
}

/** The Euclidean spot function on a cell's coordinates (-1 to 1): low at the centre, where ink starts */
function spot(x, y) {
  const ax = Math.abs(x)
  const ay = Math.abs(y)
  return ax + ay > 1 ? 1 - ((ax - 1) ** 2 + (ay - 1) ** 2) : ax * ax + ay * ay
}

async function halftoneSky(spec, W, dots) {
  const src = path.join(SRC, spec.file)
  // sharp blurs after it resizes, so the blur at the source's own size is a pass of its own
  const blurred = await sharp(src).flatten({ background: '#ffffff' }).removeAlpha().blur(spec.blur).raw().toBuffer({ resolveWithObject: true })
  const H = Math.round((W * blurred.info.height) / blurred.info.width)
  const q = W / dots
  const cw = Math.round(W / q)
  const ch = Math.round(H / q)
  const { data } = await sharp(blurred.data, { raw: blurred.info }).resize(cw, ch, { kernel: 'cubic', fit: 'fill' }).raw().toBuffer({ resolveWithObject: true })

  const luma = (c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255
  const [L0, L1, O0, O1] = spec.levels
  const [s0, s1] = spec.skyAt
  const sky = new Float32Array(cw * ch)
  const cover = new Float32Array(cw * ch)
  for (let i = 0; i < cw * ch; i++) {
    const r = data[i * 3]
    const g = data[i * 3 + 1]
    const b = data[i * 3 + 2]
    const t = Math.min(1, Math.max(0, ((b - (r + g) / 2) / 255 - s0) / (s1 - s0)))
    const w = t * t * (3 - 2 * t)
    sky[i] = w
    // The dot area that gives the cell its tone between its paper and its ink
    const lp = luma(spec.cloud[0]) + (luma(spec.sky[0]) - luma(spec.cloud[0])) * w
    const li = luma(spec.cloud[1]) + (luma(spec.sky[1]) - luma(spec.cloud[1])) * w
    const L = Math.min(1, Math.max(0, O0 + ((luma([r, g, b]) - L0) * (O1 - O0)) / (L1 - L0)))
    const a = Math.min(1, Math.max(0, (lp - L) / (lp - li)))
    cover[i] = w >= 0.5 ? Math.max(spec.skyFloor, a) : a
  }
  // Bilinear between cell centres, so dot sizes and the sky's edge follow the tones smoothly
  const at = (f, px, py) => {
    const fx = Math.min(cw - 1, Math.max(0, px / q - 0.5))
    const fy = Math.min(ch - 1, Math.max(0, py / q - 0.5))
    const x0 = Math.min(cw - 2, Math.floor(fx))
    const y0 = Math.min(ch - 2, Math.floor(fy))
    const tx = fx - x0
    const ty = fy - y0
    const k = y0 * cw + x0
    return (f[k] * (1 - tx) + f[k + 1] * tx) * (1 - ty) + (f[k + cw] * (1 - tx) + f[k + cw + 1] * tx) * ty
  }
  // The cell's own pixels ranked by the spot function: coverage a inks the first a x q x q of them
  const spots = []
  for (let j = 0; j < q; j++) for (let i = 0; i < q; i++) spots.push(spot(((i + 0.5) / q) * 2 - 1, ((j + 0.5) / q) * 2 - 1))
  const ranked = [...spots].sort((a, b) => a - b)
  const threshold = (a) => (a <= 0 ? -Infinity : ranked[Math.min(ranked.length - 1, Math.ceil(a * ranked.length) - 1)])

  const out = Buffer.alloc(W * H * 3)
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const inked = spots[(y % q) * q + (x % q)] <= threshold(at(cover, x + 0.5, y + 0.5))
      const [paper, ink] = at(sky, x + 0.5, y + 0.5) >= 0.5 ? spec.sky : spec.cloud
      const c = inked ? ink : paper
      const o = (y * W + x) * 3
      out[o] = c[0]
      out[o + 1] = c[1]
      out[o + 2] = c[2]
    }
  }
  return { img: sharp(out, { raw: { width: W, height: H, channels: 3 } }), height: H }
}

async function ditherSky(file, W, H, cell, top) {
  const src = path.join(SRC, file)
  const meta = await sharp(src).metadata()
  // The band of the source with the output's aspect (the whole width, or the whole height)
  const crop = W / H >= meta.width / meta.height
    ? { width: meta.width, height: Math.round((meta.width * H) / W) }
    : { width: Math.round((meta.height * W) / H), height: meta.height }
  const left = Math.round((meta.width - crop.width) / 2)
  const t = Math.round((meta.height - crop.height) * top)
  const cw = Math.ceil(W / cell)
  const ch = Math.ceil(H / cell)
  const { data } = await sharp(src)
    .extract({ left, top: t, ...crop })
    .greyscale()
    .blur(3.2)
    .resize(cw, ch, { kernel: 'lanczos3' })
    .normalise()
    .raw()
    .toBuffer({ resolveWithObject: true })
  const out = Buffer.alloc(W * H * 3)
  const steps = SKY_PALETTE.length - 1
  for (let y = 0; y < H; y++) {
    const cy = Math.min(ch - 1, Math.floor(y / cell))
    for (let x = 0; x < W; x++) {
      const cx = Math.min(cw - 1, Math.floor(x / cell))
      const v = (data[cy * cw + cx] / 255) * steps
      const lo = Math.floor(v)
      const c = SKY_PALETTE[Math.min(steps, v - lo > (BAYER8[cy % 8][cx % 8] + 0.5) / 64 ? lo + 1 : lo)]
      const i = (y * W + x) * 3
      out[i] = c[0]
      out[i + 1] = c[1]
      out[i + 2] = c[2]
    }
  }
  return sharp(out, { raw: { width: W, height: H, channels: 3 } })
}

async function buildBackdrops(manifest) {
  const dir = path.join(PUBLIC, 'backdrops')
  await fs.rm(dir, { recursive: true, force: true })
  await ensureDir(dir)
  for (const [name, sizes, top] of SKY) {
    for (const { w, h, cell } of sizes) {
      const img = await ditherSky(SKY_SOURCE, w, h, cell, top)
      await img.clone().webp({ lossless: true, effort: 6 }).toFile(path.join(dir, `${name}-${w}.webp`))
      await img.clone().png({ palette: true, colours: SKY_PALETTE.length, compressionLevel: 9, effort: 10 }).toFile(path.join(dir, `${name}-${w}.png`))
    }
    const last = sizes[sizes.length - 1]
    manifest[name] = { dir: '/backdrops', widths: sizes.map((s) => s.w), formats: ['webp', 'png'], width: last.w, height: last.h }
  }
  const { file, widths, aspect, grain } = FLOW_GLOW
  let height = 0
  for (const w of widths) {
    const h = Math.round(w * aspect)
    const { data } = await sharp(path.join(SRC, file)).blur(4).resize(w, h, { fit: 'fill', kernel: 'lanczos3' }).removeAlpha().raw().toBuffer({ resolveWithObject: true })
    // Fixed seed, so a rebuild writes the same file
    let s = 7
    const rnd = () => {
      s ^= s << 13
      s ^= s >>> 17
      s ^= s << 5
      return (s >>> 0) / 4294967296
    }
    for (let i = 0; i < w * h; i++) {
      const n = (rnd() + rnd() - 1) * grain
      for (let c = 0; c < 3; c++) data[i * 3 + c] = Math.max(0, Math.min(255, data[i * 3 + c] + n))
    }
    const img = sharp(data, { raw: { width: w, height: h, channels: 3 } })
    await img.clone().avif({ quality: 58, chromaSubsampling: '4:4:4' }).toFile(path.join(dir, `flow-glow-${w}.avif`))
    await img.clone().jpeg({ quality: 80, mozjpeg: true }).toFile(path.join(dir, `flow-glow-${w}.jpg`))
    height = h
  }
  manifest['flow-glow'] = { dir: '/backdrops', widths, formats: ['avif', 'jpg'], width: widths[widths.length - 1], height }

  for (const [name, sizes, dots] of ENGINE_SKY.sets) {
    let h = 0
    for (const w of sizes) {
      const { img, height } = await halftoneSky(ENGINE_SKY, w, dots)
      await img.clone().webp({ lossless: true, effort: 6 }).toFile(path.join(dir, `${name}-${w}.webp`))
      await img.clone().png({ palette: true, colours: 3, compressionLevel: 9, effort: 10 }).toFile(path.join(dir, `${name}-${w}.png`))
      h = height
    }
    manifest[name] = { dir: '/backdrops', widths: sizes, formats: ['webp', 'png'], width: sizes[sizes.length - 1], height: h }
  }
}

const manifest = {}
await buildHero(manifest)
await buildDrawings(manifest)
await buildBlueprint(manifest)
await buildFooter(manifest)
await buildDeployment(manifest)
await buildVision(manifest)
await buildIcons(manifest)
await buildProducts(manifest)
await buildBacker(manifest)
await buildBackdrops(manifest)
await buildShare(manifest)
await buildLogos(manifest)
await buildFavicon()
await fs.writeFile(MANIFEST, JSON.stringify(manifest, null, 2) + '\n')
console.log(`images: ${Object.keys(manifest).length} sets written`)
