// Builds the hero videos from the founder's originals in assets-src/video/.
//
// Output:
//   public/video/hero-0N.mp4        H.264 MP4, no audio, moov atom first (plays while it streams)
//   public/media/supplier/hero-N.mp4  the Supplier view's three films, the same way
//   assets-src/hero-video/<key>.jpg  the clip's first frame; scripts/build-images.mjs turns it
//                                   into the poster set (hero-0N), so the page paints the exact
//                                   frame the video starts on, before the video has loaded
//
// Run by hand with `npm run videos` whenever a source clip changes, and commit the
// results: the hosting build has no video encoder, so `npm run build` does not run this.
// `npm run videos -- supplier` builds only the clips whose key contains "supplier".
//
// Needs, on this machine:
//   - ffmpeg for remuxing and frame grabs (FFMPEG env var, or PATH, or a known local copy);
//     any build will do, no encoders are required
//   - Windows' built-in H.264 encoder (scripts/transcode-mf.ps1) for clips marked `encode`
//
// See CLAUDE.md sections 6.1 and 8.

import { execFileSync } from 'node:child_process'
import fs from 'node:fs/promises'
import { existsSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const SRC = path.join(ROOT, 'assets-src', 'video')
const POSTERS = path.join(ROOT, 'assets-src', 'hero-video')
const OUT = path.join(ROOT, 'public', 'video')

/**
 * The founder's order. `copy` keeps the original H.264 video bit for bit (both rocket
 * clips are already 1080p at about 6.3 Mbps) and only drops the audio track. `encode`
 * re-encodes: the factory clip is a 197 MB 4K original, far too heavy to stream, so it
 * becomes 1080p at 7 Mbps, trimmed to its first 5 seconds (founder; one static shot in
 * which only the steam moves; the full 65s would be about 57 MB). Change `duration` to 0 to
 * keep the full length.
 */
const CLIPS = [
  // The Supplier view's films (founder, supplier round), in the founder's order: container
  // cranes at night, a steel pour with sparks, a machine shop in low sun. The originals are
  // 4K at 25 to 35 Mbps, so each is re-encoded to 1080p and trimmed to a hero-length
  // shot (10.6s, 22.9s and 6.4s supplied). Set `duration: 0` to keep a clip's full length.
  ...[
    { n: 1, width: 1920, height: 1280, kbps: 7000, fps: [30, 1], duration: 6 }, // 3240x2160 (3:2), 30 fps
    { n: 2, width: 1920, height: 1080, kbps: 7000, fps: [25, 1], duration: 7 }, // 3840x2160, 25 fps
    { n: 3, width: 1920, height: 1080, kbps: 7000, fps: [25, 1], duration: 0 }, // 3840x2160, 50 fps, kept whole
  ].map(({ n, ...enc }) => ({
    key: `supplier-hero-0${n}`,
    file: `supplier/supplier-hero-${n}.mp4`,
    out: path.join('media', 'supplier', `hero-${n}.mp4`),
    mode: 'encode',
    start: 0,
    ...enc,
  })),
  // Founder: the rocket clip cut to 4s (7.43s source; cut at the end, so the first frame stays)
  { key: 'hero-01', file: 'rocket_hero.mp4', mode: 'copy', duration: 4 },
  { key: 'hero-02', file: 'rocket_hero_final.mp4', mode: 'copy' },
  {
    key: 'hero-03',
    file: 'factory_hero.mp4',
    mode: 'encode',
    // 4096x2160 (DCI 4K) scaled to 1920 wide, height kept even
    width: 1920,
    height: 1012,
    kbps: 7000,
    fps: [24000, 1001],
    start: 0,
    duration: 5,
  },
]

const KNOWN_FFMPEG = ['C:/Program Files/SOLIDWORKS Corp/SOLIDWORKS (2)/FloXpress/bin/ffmpeg.exe']

function findFfmpeg() {
  if (process.env.FFMPEG) return process.env.FFMPEG
  try {
    execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' })
    return 'ffmpeg'
  } catch {
    const known = KNOWN_FFMPEG.find((p) => existsSync(p))
    if (known) return known
    throw new Error('ffmpeg not found: set the FFMPEG environment variable to an ffmpeg executable')
  }
}

const ffmpeg = findFfmpeg()
const run = (args) => execFileSync(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: 'inherit' })

/** Width, height and duration, read from ffmpeg's own report (works without ffprobe) */
function probe(file) {
  let text = ''
  try {
    execFileSync(ffmpeg, ['-hide_banner', '-i', file], { stdio: ['ignore', 'ignore', 'pipe'] })
  } catch (e) {
    text = String(e.stderr ?? '')
  }
  const d = /Duration: (\d+):(\d+):([\d.]+)/.exec(text)
  const v = /Video: .*?(\d{3,5})x(\d{3,5})/.exec(text)
  return {
    duration: d ? +d[1] * 3600 + +d[2] * 60 + +d[3] : 0,
    width: v ? +v[1] : 0,
    height: v ? +v[2] : 0,
  }
}

await fs.mkdir(POSTERS, { recursive: true })

const only = process.argv[2]
for (const clip of CLIPS.filter((c) => !only || c.key.includes(only))) {
  const input = path.join(SRC, clip.file)
  const output = clip.out ? path.join(ROOT, 'public', clip.out) : path.join(OUT, `${clip.key}.mp4`)
  await fs.mkdir(path.dirname(output), { recursive: true })
  const t0 = Date.now()

  if (clip.mode === 'copy') {
    // Same video stream, no audio, index moved to the front for progressive playback
    run(['-i', input, ...(clip.duration ? ['-t', String(clip.duration)] : []), '-map', '0:v:0', '-c', 'copy', '-an', '-movflags', '+faststart', output])
  } else {
    const tmp = path.join(os.tmpdir(), `utopian-${clip.key}-${process.pid}.mp4`)
    execFileSync(
      'powershell',
      [
        '-NoProfile',
        '-ExecutionPolicy',
        'Bypass',
        '-File',
        path.join(ROOT, 'scripts', 'transcode-mf.ps1'),
        '-In',
        input,
        '-Out',
        tmp,
        '-Width',
        String(clip.width),
        '-Height',
        String(clip.height),
        '-BitrateKbps',
        String(clip.kbps),
        '-FpsNum',
        String(clip.fps[0]),
        '-FpsDen',
        String(clip.fps[1]),
        '-StartSec',
        String(clip.start),
        '-DurationSec',
        String(clip.duration),
      ],
      { stdio: 'inherit' },
    )
    run(['-i', tmp, '-map', '0:v:0', '-c', 'copy', '-an', '-movflags', '+faststart', output])
    await fs.rm(tmp, { force: true })
  }

  // The poster is the exact first frame, at full quality
  run(['-i', output, '-frames:v', '1', '-q:v', '1', path.join(POSTERS, `${clip.key}.jpg`)])

  const info = probe(output)
  const { size } = await fs.stat(output)
  console.log(
    `${clip.key}: ${info.width}x${info.height}, ${info.duration.toFixed(2)}s, ${(size / 1048576).toFixed(1)} MB (${clip.mode}, ${((Date.now() - t0) / 1000).toFixed(1)}s)`,
  )
}
