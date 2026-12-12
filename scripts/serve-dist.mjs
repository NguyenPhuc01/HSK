#!/usr/bin/env node
/** Minimal static server for dist/ — stream files, no native deps (HomeDroid-friendly) */
import { createServer } from 'http'
import { createReadStream } from 'fs'
import { stat, readdir } from 'fs/promises'
import { join, extname, resolve, sep } from 'path'
import { fileURLToPath } from 'url'

const root = resolve(fileURLToPath(new URL('../dist', import.meta.url)))
const port = Number(process.env.PORT) || 3010
const host = process.env.HOST || '0.0.0.0'
const indexFile = join(root, 'index.html')

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.map': 'application/json',
  '.txt': 'text/plain; charset=utf-8',
}

function safePath(urlPath) {
  const decoded = decodeURIComponent((urlPath || '/').split('?')[0])
  const cleaned = decoded.replace(/^\/+/, '')
  const full = resolve(root, cleaned || '.')
  const rootWithSep = root.endsWith(sep) ? root : root + sep
  if (full !== root && !full.startsWith(rootWithSep)) return null
  return full
}

function sendFile(res, filePath, size) {
  const ext = extname(filePath).toLowerCase()
  res.writeHead(200, {
    'Content-Type': mime[ext] || 'application/octet-stream',
    'Content-Length': size,
    'Accept-Ranges': 'none',
    'Cache-Control':
      ext === '.html' || ext === '.webmanifest'
        ? 'no-cache'
        : 'public, max-age=31536000, immutable',
  })

  const stream = createReadStream(filePath)
  stream.on('error', () => {
    if (!res.headersSent) res.writeHead(500)
    res.end()
  })
  stream.pipe(res)
}

async function ensureDist() {
  try {
    const info = await stat(indexFile)
    if (!info.isFile()) throw new Error('index.html is not a file')
  } catch (err) {
    let listing = '(unreadable)'
    try {
      listing = (await readdir(root)).join(', ') || '(empty)'
    } catch {
      listing = '(dist missing)'
    }
    console.error(`Missing ${indexFile}`)
    console.error(`dist contents: ${listing}`)
    throw err
  }

  for (const name of ['textbook.pdf', 'workbook.pdf']) {
    try {
      const info = await stat(join(root, name))
      console.log(`OK ${name} (${Math.round(info.size / 1024 / 1024)} MB)`)
    } catch {
      console.warn(`WARN missing ${name} in dist — PDF pages will fail`)
    }
  }
}

await ensureDist()

createServer(async (req, res) => {
  try {
    let filePath = safePath(req.url)
    if (!filePath) {
      res.writeHead(400).end('Bad request')
      return
    }

    let size
    try {
      const info = await stat(filePath)
      if (info.isDirectory()) {
        filePath = join(filePath, 'index.html')
        size = (await stat(filePath)).size
      } else {
        size = info.size
      }
    } catch {
      const ext = extname(filePath)
      // Missing assets (pdf/mp3/...) must 404 — do not return index.html
      if (ext && ext !== '.html') {
        console.error(`404 ${req.method} ${req.url} (missing file)`)
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Not found')
        return
      }
      // SPA fallback for client routes like /read/textbook/2
      filePath = indexFile
      size = (await stat(indexFile)).size
    }

    sendFile(res, filePath, size)
  } catch (err) {
    console.error(`404/500 ${req.method} ${req.url}`, err?.message || err)
    if (!res.headersSent) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Not found')
    }
  }
}).listen(port, host, () => {
  console.log(`Serving ${root} at http://${host}:${port}`)
})
