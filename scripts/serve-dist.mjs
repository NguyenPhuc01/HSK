#!/usr/bin/env node
/** Minimal static server for dist/ — no native deps (HomeDroid-friendly) */
import { createServer } from 'http'
import { readFile, stat } from 'fs/promises'
import { join, extname } from 'path'
import { fileURLToPath } from 'url'

const root = join(fileURLToPath(new URL('.', import.meta.url)), '..', 'dist')
const port = Number(process.env.PORT) || 3010
const host = process.env.HOST || '0.0.0.0'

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
  const full = join(root, cleaned)
  if (!full.startsWith(root)) return null
  return full
}

async function sendFile(res, filePath) {
  const data = await readFile(filePath)
  res.writeHead(200, {
    'Content-Type': mime[extname(filePath).toLowerCase()] || 'application/octet-stream',
    'Cache-Control': extname(filePath) === '.html' ? 'no-cache' : 'public, max-age=31536000, immutable',
  })
  res.end(data)
}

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
      // SPA fallback
      filePath = join(root, 'index.html')
    }

    try {
      await sendFile(res, filePath)
    } catch {
      res.writeHead(404).end('Not found')
    }
  } catch (err) {
    res.writeHead(500).end(String(err?.message || err))
  }
}).listen(port, host, () => {
  console.log(`Serving ${root} at http://${host}:${port}`)
})
