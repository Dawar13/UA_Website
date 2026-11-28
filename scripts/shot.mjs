// Screenshot helper for reviewing the site in a real browser (installed Edge
// or Chrome via playwright-core, no browser download needed).
//
//   node scripts/shot.mjs [options]
//     --url <url>            default http://localhost:3100/
//     --width <px>           default 1440
//     --height <px>          default 900
//     --selector <css>       scroll this element to the top of the viewport first
//     --offset <px>          extra scroll after --selector (can be negative)
//     --scrollY <px>         absolute scroll position (instead of --selector)
//     --steps <a,b,c>        take one screenshot per extra scroll offset (px, relative to the first position)
//     --wait <ms>            wait after scrolling, default 900
//     --element <css>        screenshot only this element
//     --full                 full-page screenshot
//     --reduced              emulate prefers-reduced-motion: reduce
//     --touch                emulate a touch device (coarse pointer)
//     --mouse <x,y>          move the mouse here before the screenshot
//     --nojs                 disable JavaScript
//     --out <file.png>       default .shots/shot.png (with --steps: suffix -0, -1, ...)
//
// Prints console errors and page errors so they can be fixed.

import fs from 'node:fs'
import path from 'node:path'
import { chromium } from 'playwright-core'

const args = process.argv.slice(2)
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`)
  if (i === -1) return def
  const v = args[i + 1]
  return v === undefined || v.startsWith('--') ? true : v
}

const url = opt('url', 'http://localhost:3100/')
const width = Number(opt('width', 1440))
const height = Number(opt('height', 900))
const wait = Number(opt('wait', 900))
const out = opt('out', '.shots/shot.png')
const steps = opt('steps', '') ? String(opt('steps')).split(',').map(Number) : null

fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true })

const channels = ['msedge', 'chrome']
let browser
for (const channel of channels) {
  try {
    browser = await chromium.launch({ channel })
    break
  } catch {}
}
if (!browser) throw new Error('No Edge or Chrome found for playwright-core')

const context = await browser.newContext({
  viewport: { width, height },
  deviceScaleFactor: 1,
  reducedMotion: opt('reduced', false) ? 'reduce' : 'no-preference',
  hasTouch: Boolean(opt('touch', false)),
  isMobile: Boolean(opt('touch', false)),
  javaScriptEnabled: !opt('nojs', false),
})
const page = await context.newPage()
const problems = []
page.on('console', (m) => {
  if (m.type() === 'error' || m.type() === 'warning') problems.push(`[console.${m.type()}] ${m.text()}`)
})
page.on('pageerror', (e) => problems.push(`[pageerror] ${e.message}`))

await page.goto(url, { waitUntil: 'networkidle' })
await page.waitForTimeout(400)

const selector = opt('selector', null)
const offset = Number(opt('offset', 0))
const scrollY = opt('scrollY', null)

async function scrollTo(y) {
  // Step through intermediate positions so scroll-linked code sees the journey.
  const start = await page.evaluate(() => window.scrollY)
  const n = Math.max(1, Math.ceil(Math.abs(y - start) / 400))
  for (let i = 1; i <= n; i++) {
    await page.evaluate((v) => window.scrollTo({ top: v, behavior: 'instant' }), start + ((y - start) * i) / n)
    await page.waitForTimeout(30)
  }
}

let base = 0
if (selector) {
  base = await page.evaluate(
    ([sel, off]) => {
      const el = document.querySelector(sel)
      if (!el) throw new Error(`No element for ${sel}`)
      return el.getBoundingClientRect().top + window.scrollY + off
    },
    [selector, offset],
  )
} else if (scrollY !== null) {
  base = Number(scrollY)
}

const mouse = opt('mouse', null)
const element = opt('element', null)

async function capture(file) {
  if (mouse) {
    const [x, y] = String(mouse).split(',').map(Number)
    await page.mouse.move(x - 20, y - 20)
    await page.mouse.move(x, y, { steps: 4 })
    await page.waitForTimeout(250)
  }
  if (element) {
    await page.locator(element).first().screenshot({ path: file })
  } else {
    await page.screenshot({ path: file, fullPage: Boolean(opt('full', false)) })
  }
  console.log(`saved ${file}`)
}

if (steps) {
  for (let i = 0; i < steps.length; i++) {
    await scrollTo(base + steps[i])
    await page.waitForTimeout(wait)
    await capture(out.replace(/\.png$/, `-${i}.png`))
  }
} else {
  await scrollTo(base)
  await page.waitForTimeout(wait)
  await capture(out)
}

if (problems.length) {
  console.log('--- console problems ---')
  for (const p of [...new Set(problems)]) console.log(p)
} else {
  console.log('no console errors')
}

await browser.close()
