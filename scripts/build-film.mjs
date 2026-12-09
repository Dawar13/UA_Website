// Builds the Supplier view's Products film (CLAUDE.md 6.14) from the founder's frames
// in assets-src/video/products/ (241 JPEGs at 1920x1080, supplied as
// "Video frames landscape.zip", named ezgif-frame-001.jpg to -241.jpg).
//
// Output:
//   public/media/products/<w>/fNNN.webp  each kept frame as WebP at each width (16:9), named
//                                        by its source number: 1600 for wide screens, 960 for phones
//   content/film.generated.json          { widths, frames: [the source numbers kept] }
//
// Which frames are kept: the source repeats every fifth frame, and those repeats are
// dropped; so is any frame that barely differs from the last one kept, which thins the
// still holds to a few frames while every frame of a camera move stays. The page blends
// neighbouring kept frames, so a thinned hold looks the same. The frame before a camera
// move or a hard cut, and the last frame, are always kept, so each hold ends exactly.
//
// Run by hand with `npm run film` whenever the frames change, and commit the results:
// the 59 MB of source frames are gitignored, so the hosting build cannot make them.
// `npm run film -- --dry` only reports what would be kept.

import fs from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const ROOT = path.resolve(import.meta.dirname, '..')
const SRC = path.join(ROOT, 'assets-src', 'video', 'products')
const OUT = path.join(ROOT, 'public', 'media', 'products')
const MANIFEST = path.join(ROOT, 'content', 'film.generated.json')

/** Output widths, 16:9: 960 for phones (a portrait stage shows about a third of the width), 1600 above */
const WIDTHS = [960, 1600]
/** WebP quality: the frames are mostly motion blur or soft-lit interiors, which hide it well */
const QUALITY = 62
/** Mean difference (0 to 255, on a 96x54 greyscale thumbnail) below which a frame adds nothing */
const KEEP_DIFF = 2.5
/** A step at least this large from the previous frame starts a camera move (or is a hard cut) */
const MOVE_DIFF = 5

const dry = process.argv.includes('--dry')
const files = (await fs.readdir(SRC)).filter((f) => /\.jpe?g$/i.test(f)).sort()
if (!files.length) throw new Error(`No frames in ${SRC}`)
const number = (f) => Number(f.match(/(\d+)\.jpe?g$/i)[1])

const thumbs = await Promise.all(
  files.map((f) => sharp(path.join(SRC, f)).resize(96, 54, { fit: 'fill' }).greyscale().raw().toBuffer()),
)
const diff = (a, b) => {
  let s = 0
  for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i])
  return s / a.length
}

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
console.log(`${kept.length} of ${files.length} frames kept`)
if (dry) process.exit(0)

await fs.rm(OUT, { recursive: true, force: true })
for (const w of WIDTHS) {
  const dir = path.join(OUT, String(w))
  await fs.mkdir(dir, { recursive: true })
  let bytes = 0
  for (const i of kept) {
    const n = number(files[i])
    const info = await sharp(path.join(SRC, files[i]))
      .resize(w, Math.round((w * 9) / 16), { fit: 'cover' })
      .webp({ quality: QUALITY, effort: 5, smartSubsample: true })
      .toFile(path.join(dir, `f${String(n).padStart(3, '0')}.webp`))
    bytes += info.size
  }
  console.log(`public/media/products/${w}: ${(bytes / 1048576).toFixed(1)} MB, ${Math.round(bytes / kept.length / 1024)} KB a frame`)
}
await fs.writeFile(MANIFEST, `${JSON.stringify({ widths: WIDTHS, frames: kept.map((i) => number(files[i])) })}\n`)
