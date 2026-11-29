// Serves the static export in out/ for local review: node scripts/serve.mjs [port]
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..', 'out')
const PORT = Number(process.argv[2] ?? 3200)

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.avif': 'image/avif',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
}

http
  .createServer((req, res) => {
    const url = decodeURIComponent(new URL(req.url, 'http://x').pathname)
    let file = path.join(ROOT, url)
    if (!file.startsWith(ROOT)) return res.writeHead(403).end()
    // A route such as /integrations exports as integrations.html next to an integrations/
    // folder of route data, so the .html wins over a folder that has no index.html.
    const isDir = fs.existsSync(file) && fs.statSync(file).isDirectory()
    if (isDir && fs.existsSync(path.join(file, 'index.html'))) file = path.join(file, 'index.html')
    else if (fs.existsSync(file.replace(/[\\/]+$/, '') + '.html')) file = file.replace(/[\\/]+$/, '') + '.html'
    if (!fs.existsSync(file)) {
      res.writeHead(404, { 'content-type': 'text/html' })
      return fs.createReadStream(path.join(ROOT, '404.html')).pipe(res)
    }
    const type = TYPES[path.extname(file)] ?? 'application/octet-stream'
    const size = fs.statSync(file).size
    // Byte ranges, as real hosting serves them: video seeks and Safari playback need them
    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? '')
    if (range) {
      const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]))
      const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1
      if (start > end || start >= size) return res.writeHead(416, { 'content-range': `bytes */${size}` }).end()
      res.writeHead(206, {
        'content-type': type,
        'accept-ranges': 'bytes',
        'content-range': `bytes ${start}-${end}/${size}`,
        'content-length': end - start + 1,
      })
      return fs.createReadStream(file, { start, end }).pipe(res)
    }
    res.writeHead(200, { 'content-type': type, 'accept-ranges': 'bytes', 'content-length': size })
    fs.createReadStream(file).pipe(res)
  })
  .listen(PORT, () => console.log(`serving out/ on http://localhost:${PORT}`))
