// Builds the Supplier view's Products film (CLAUDE.md 6.14) from the founder's frames,
// two cuts of the same nine scenes, each 241 JPEGs named ezgif-frame-001.jpg to -241.jpg:
//   assets-src/video/products/           1920x1080, supplied as "Video frames landscape.zip"
//   assets-src/video/products-portrait/  1080x1920, supplied as "video frames phone.zip"
//
// Output:
//   public/media/products/<w>/fNNN.webp           landscape frames as WebP at each width (16:9),
//                                                  named by source number: 1600 for wide stages, 960 below
//   public/media/products/portrait/<w>/fNNN.webp  portrait frames (9:16): 1080 for tablets and large
//                                                  phones, 720 for phones
//   content/film.generated.json                    per cut: { dir, widths, aspect, frames: [the source numbers kept] }
//
// Which frames are kept: the source repeats every fifth frame, and those repeats are
// dropped; so is any frame that barely differs from the last one kept, which thins the
// still holds to a few frames while every frame of a camera move stays. The frame before
// a camera move or a hard cut, and the last frame, are always kept, so each hold ends exactly.
//
// Run by hand with `npm run film` whenever the frames change, and commit the results: the
// source frames are gitignored, so the hosting build cannot make them. `npm run film -- portrait`
// (or `landscape`) rebuilds one cut and keeps the other's entry; `--dry` only reports what
// would be kept.

import fs from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const ROOT = path.resolve(import.meta.dirname, '..')
const SRC = path.join(ROOT, 'assets-src', 'video')
const OUT = path.join(ROOT, 'public', 'media', 'products')
const MANIFEST = path.join(ROOT, 'content', 'film.generated.json')

/**
 * The two cuts. `dir` is the folder under public/media/products/ ('' for the landscape cut,
 * which predates the portrait one); `aspect` is height over width.
 */
const CUTS = {
  landscape: { src: 'products', dir: '', widths: [960, 1600], aspect: 9 / 16 },
  portrait: { src: 'products-portrait', dir: 'portrait', widths: [720, 1080], aspect: 16 / 9 },
}
/** WebP quality: the frames are mostly motion blur or soft-lit interiors, which hide it well */
const QUALITY = 62
/** Mean difference (0 to 255, on a 5184-pixel greyscale thumbnail) below which a frame adds nothing */
const KEEP_DIFF = 2.5
/** A step at least this large from the previous frame starts a camera move (or is a hard cut) */
const MOVE_DIFF = 5

const args = process.argv.slice(2)
const dry = args.includes('--dry')
const only = Object.keys(CUTS).filter((k) => args.includes(k))
const build = only.length ? only : Object.keys(CUTS)
const number = (f) => Number(f.match(/(\d+)\.jpe?g$/i)[1])
const diff = (a, b) => {
  let s = 0
  for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i])
  return s / a.length
}

const manifest = JSON.parse(await fs.readFile(MANIFEST, 'utf8').catch(() => '{}'))

for (const key of build) {
  const cut = CUTS[key]
  const src = path.join(SRC, cut.src)
  const files = (await fs.readdir(src)).filter((f) => /\.jpe?g$/i.test(f)).sort()
  if (!files.length) throw new Error(`No frames in ${src}`)

  // 96x54 or 54x96: the same number of pixels either way
  const [tw, th] = cut.aspect < 1 ? [96, 54] : [54, 96]
  const thumbs = await Promise.all(
    files.map((f) => sharp(path.join(src, f)).resize(tw, th, { fit: 'fill' }).greyscale().raw().toBuffer()),
  )
  const keep = new Set([0])
  let last = 0
  for (let i = 1; i < files.length; i++) {
    // the last still frame before a move or a cut, so each hold ends exactly (unless it
    // repeats the frame last kept)
    if (diff(thumbs[i], thumbs[i - 1]) >= MOVE_DIFF && i - 1 !== last && diff(thumbs[i - 1], thumbs[last]) > 0.05) {
      keep.add(i - 1)
      last = i - 1
    }
    if (diff(thumbs[i], thumbs[last]) >= KEEP_DIFF || i === files.length - 1) {
      keep.add(i)
      last = i
    }
  }
  const kept = [...keep].sort((a, b) => a - b)
  console.log(`${key}: ${kept.length} of ${files.length} frames kept`)
  if (dry) continue

  const base = path.join(OUT, cut.dir)
  for (const w of cut.widths) {
    const dir = path.join(base, String(w))
    await fs.rm(dir, { recursive: true, force: true })
    await fs.mkdir(dir, { recursive: true })
    let bytes = 0
    for (const i of kept) {
      const info = await sharp(path.join(src, files[i]))
        .resize(w, Math.round(w * cut.aspect), { fit: 'cover' })
        .webp({ quality: QUALITY, effort: 5, smartSubsample: true })
        .toFile(path.join(dir, `f${String(number(files[i])).padStart(3, '0')}.webp`))
      bytes += info.size
    }
    console.log(`  ${path.relative(ROOT, dir)}: ${(bytes / 1048576).toFixed(1)} MB, ${Math.round(bytes / kept.length / 1024)} KB a frame`)
  }
  manifest[key] = { dir: cut.dir, widths: cut.widths, aspect: cut.aspect, frames: kept.map((i) => number(files[i])) }
}

if (!dry) {
  const ordered = Object.fromEntries(Object.keys(CUTS).filter((k) => manifest[k]).map((k) => [k, manifest[k]]))
  await fs.writeFile(MANIFEST, `${JSON.stringify(ordered)}\n`)
}
