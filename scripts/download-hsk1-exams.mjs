#!/usr/bin/env node
/**
 * Tải 12 bộ đề HSK 1 (PDF + MP3) từ Google Drive → public/exams/XX/
 * Nguồn: https://tiengtrungqteduqng.edu.vn/tong-hop-de-thi-hsk-1-co-file-nghe-va-dap-an/
 *
 * Run: npm run download-exams
 */
import { createWriteStream, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'fs'
import { get as httpsGet } from 'https'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const OUT_ROOT = join(__dirname, '../public/exams')
const META_OUT = join(__dirname, '../src/data/hsk1ExamFiles.json')

/** API key nhúng trong Drive web (chỉ list file public). */
const DRIVE_KEY = 'AIzaSyAWGrfCCr7albM3lmCc937gx4uIphbpeKQ'

const FOLDERS = [
  { num: '01', folderId: '16N8EuKbzd-4_TQHSKIP7J4EoeZqZ437K' },
  { num: '02', folderId: '1YuKYMgOWzfMc5lihTEjPfBEOdaaonyBj' },
  { num: '03', folderId: '1x8-2uYRfxbwEtd-44kafPU0KCZrDyKi4' },
  { num: '04', folderId: '1gFBRcfNGRzAZvBUn-8u3umpeTcsc5TJ0' },
  { num: '05', folderId: '1fySS5FDcDrwweRmXrFQB4sqrvB3AvVDF' },
  { num: '06', folderId: '1z9iIYry-BrkmcE2KUuYrEQLTxhAhB8vf' },
  { num: '07', folderId: '197XeBJBAmh-w_41MR4YEgTclH62pSs-I' },
  { num: '08', folderId: '1x4cyqH6XmmSuMknsQpKVv-hOjteX96OI' },
  { num: '09', folderId: '1Q5D5gb2uf56HSeClbLIfS1iLXcBq1KAt' },
  { num: '10', folderId: '1ByNmAtWujapegGDxjvfjfABEjtK6WYNc' },
  { num: '11', folderId: '1zRgYmupHk6s_r1e72Xt_KXK15AIO9Ho4' },
  { num: '12', folderId: '1v75wvWPEy047bRQX0L6plHJL9kJCUN0q' },
]

function httpsGetBuffer(url, redirects = 0) {
  return new Promise((resolve, reject) => {
    httpsGet(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        if (redirects > 8) return reject(new Error('too many redirects'))
        return resolve(httpsGetBuffer(res.headers.location, redirects + 1))
      }
      const chunks = []
      res.on('data', (c) => chunks.push(c))
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks) }))
      res.on('error', reject)
    }).on('error', reject)
  })
}

function httpsDownloadToFile(url, dest, redirects = 0) {
  return new Promise((resolve, reject) => {
    httpsGet(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        if (redirects > 8) return reject(new Error('too many redirects'))
        return resolve(httpsDownloadToFile(res.headers.location, dest, redirects + 1))
      }
      const file = createWriteStream(dest)
      res.pipe(file)
      file.on('finish', () => file.close(() => resolve(res.statusCode)))
      file.on('error', reject)
    }).on('error', reject)
  })
}

async function downloadDriveFile(fileId, dest) {
  const direct = `https://drive.usercontent.google.com/download?id=${fileId}&export=download`
  await httpsDownloadToFile(direct, dest)

  // Large files: HTML confirm page
  if (existsSync(dest)) {
    const head = readFileSync(dest).subarray(0, 800).toString('utf8')
    if (head.includes('confirm=') || head.includes('download-form') || head.includes('uc-download-link')) {
      const confirm =
        head.match(/confirm=([0-9A-Za-z_-]+)/)?.[1] ||
        head.match(/name="confirm"\s+value="([^"]+)"/)?.[1] ||
        't'
      const uuid = head.match(/name="uuid"\s+value="([^"]+)"/)?.[1]
      let url = `https://drive.usercontent.google.com/download?id=${fileId}&export=download&confirm=${confirm}`
      if (uuid) url += `&uuid=${uuid}`
      await httpsDownloadToFile(url, dest)
    }
  }
}

async function listFolder(folderId) {
  const q = encodeURIComponent(`'${folderId}' in parents and trashed=false`)
  const url = `https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name,mimeType,size)&key=${DRIVE_KEY}`
  const { body } = await httpsGetBuffer(url)
  const data = JSON.parse(body.toString('utf8'))
  if (!data.files) throw new Error(data.error?.message || 'list failed')
  return data.files
}

function classify(files) {
  const pdfs = files.filter((f) => f.mimeType === 'application/pdf' || /\.pdf$/i.test(f.name))
  const audios = files.filter((f) => f.mimeType?.startsWith('audio') || /\.mp3$/i.test(f.name))

  const answers = pdfs.find((f) => /答案|dap\s*an|answer/i.test(f.name))
  const listening = pdfs.find((f) => /听力|nghe|listening/i.test(f.name))
  // Đề: PDF lớn nhất không phải đáp án / nghe; hoặc tên không chứa 答案/听力 và không có (2)
  const examCandidates = pdfs.filter((f) => f !== answers && f !== listening)
  const exam =
    examCandidates.find((f) => !/\(\d+\)|__\d+/.test(f.name) && !/答案|听力/.test(f.name)) ||
    examCandidates.sort((a, b) => Number(b.size || 0) - Number(a.size || 0))[0]

  // Folder 07: "H11006 (2).pdf" là đáp án nhỏ
  let answersResolved = answers
  if (!answersResolved) {
    const small = examCandidates
      .filter((f) => f !== exam)
      .sort((a, b) => Number(a.size || 0) - Number(b.size || 0))[0]
    if (small && Number(small.size || 0) < 80_000) answersResolved = small
  }

  return {
    exam,
    answers: answersResolved,
    listening,
    audio: audios[0] || null,
  }
}

async function main() {
  mkdirSync(OUT_ROOT, { recursive: true })
  const catalog = []

  for (const { num, folderId } of FOLDERS) {
    const dir = join(OUT_ROOT, num)
    mkdirSync(dir, { recursive: true })
    process.stdout.write(`[${num}] list folder … `)
    const files = await listFolder(folderId)
    const roles = classify(files)
    console.log(
      `exam=${roles.exam?.name || '-'} audio=${roles.audio?.name || '-'} answers=${roles.answers?.name || '-'} listening=${roles.listening?.name || '-'}`,
    )

    const entry = {
      id: num,
      code: (roles.exam?.name || `H${num}`).replace(/\.pdf$/i, ''),
      folderId,
      driveUrl: `https://drive.google.com/drive/folders/${folderId}`,
      files: {},
    }

    const jobs = [
      ['exam', roles.exam, 'exam.pdf', 50_000],
      ['answers', roles.answers, 'answers.pdf', 1_000],
      ['listening', roles.listening, 'listening.pdf', 1_000],
      ['audio', roles.audio, 'audio.mp3', 50_000],
    ]

    for (const [role, file, localName, minSize] of jobs) {
      if (!file) continue
      const dest = join(dir, localName)
      entry.files[role] = {
        driveId: file.id,
        sourceName: file.name,
        path: `/exams/${num}/${localName}`,
        size: Number(file.size || 0),
      }
      if (existsSync(dest) && statSync(dest).size >= minSize) {
        console.log(`  skip ${localName}`)
        continue
      }
      process.stdout.write(`  download ${localName} … `)
      try {
        await downloadDriveFile(file.id, dest)
        const size = statSync(dest).size
        if (size < minSize) {
          console.log(`FAILED (too small: ${size})`)
        } else {
          console.log(`OK (${Math.round(size / 1024)} KB)`)
        }
      } catch (err) {
        console.log(`FAILED (${err.message})`)
      }
    }

    catalog.push(entry)
  }

  writeFileSync(META_OUT, JSON.stringify(catalog, null, 2) + '\n')
  console.log(`\nWrote ${META_OUT}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
