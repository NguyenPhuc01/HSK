#!/usr/bin/env node
/** Minimal static server for dist/ — no native deps (HomeDroid-friendly) */
import { createServer } from 'http'
import { readFile, stat, readdir } from 'fs/promises'
import { join, extname, resolve, sep } from 'path'
import { fileURLToPath } from 'url'

const root = resolve(fileURLToPath(new URL('../dist', import.meta.url)))
const port = Number(process.env.PORT) || 3010
const host = process.env.HOST || '0.0.0.0'
const indexFile = join(root, 'index.html')

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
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

async function sendFile(res, filePath) {
  const data = await readFile(filePath)
  const ext = extname(filePath).toLowerCase()
  res.writeHead(200, {
    'Content-Type': mime[ext] || 'application/octet-stream',
    'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=31536000, immutable',
  })
  res.end(data)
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
}

await ensureDist()

createServer(async (req, res) => {
  try {
    let filePath = safePath(req.url)
    if (!filePath) {
      res.writeHead(400).end('Bad request')
      return
    }

    try {
      const info = await stat(filePath)
      if (info.isDirectory()) filePath = join(filePath, 'index.html')
    } catch {
      // SPA fallback for client routes
      filePath = indexFile
    }

    try {
      await sendFile(res, filePath)
    } catch {
      console.error(`404 ${req.method} ${req.url} -> ${filePath}`)
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Not found')
    }
  } catch (err) {
    res.writeHead(500).end(String(err?.message || err))
  }
}).listen(port, host, () => {
  console.log(`Serving ${root} at http://${host}:${port}`)
})
