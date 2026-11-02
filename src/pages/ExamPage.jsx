import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowLeft, ExternalLink, Pause, Play } from 'lucide-react'
import TextbookViewer from '../components/TextbookViewer'
import { PdfDocumentProvider, usePdfDocument } from '../context/PdfDocumentContext'
import { useAudio } from '../context/AudioContext'
import {
  availableExamDocs,
  getExam,
  getExamAudioPath,
  getExamPdfPath,
} from '../data/hsk1Exams'

function ExamViewer({ page, onPageChange }) {
  const { numPages, pdfReady } = usePdfDocument()
  const total = numPages || 1
  if (!pdfReady) return null
  return <TextbookViewer page={page} totalPages={total} onPageChange={onPageChange} />
}

export default function ExamPage() {
  const { examId } = useParams()
  const exam = getExam(examId)
  const docs = useMemo(() => (exam ? availableExamDocs(exam) : []), [exam])
  const [docKey, setDocKey] = useState('exam')
  /** Nhớ trang theo từng tab (đề / đáp án / tài liệu nghe). */
  const [pagesByDoc, setPagesByDoc] = useState({ exam: 1, answers: 1, listening: 1 })
  const { playTrack, selectTrack, stopTrack, activeTrack, isPlaying } = useAudio()

  useEffect(() => {
    if (!exam) return
    const first = availableExamDocs(exam)[0]?.key || 'exam'
    setDocKey(first)
    setPagesByDoc({ exam: 1, answers: 1, listening: 1 })
  }, [exam])

  useEffect(() => () => stopTrack(), [stopTrack])

  const page = pagesByDoc[docKey] ?? 1
  const pdfPath = exam ? getExamPdfPath(exam, docKey) : null
  const audioPath = exam ? getExamAudioPath(exam) : null
  const trackId = exam ? `exam-${exam.id}-audio` : null
  const audioActive = Boolean(activeTrack === trackId)

  const onDocChange = useCallback((key) => {
    setDocKey(key)
  }, [])

  const onPageChange = useCallback(
    (next) => {
      setPagesByDoc((prev) => ({ ...prev, [docKey]: next }))
    },
    [docKey],
  )

  const handleAudio = useCallback(() => {
    if (!audioPath || !trackId) return
    playTrack(trackId, audioPath, `${exam.code} · Nghe`)
  }, [audioPath, trackId, playTrack, exam])

  useEffect(() => {
    if (!audioPath || !trackId) return
    selectTrack(trackId, audioPath, `${exam.code} · Nghe`)
  }, [audioPath, trackId, selectTrack, exam])

  if (!exam) {
    return <Navigate to="/exams" replace />
  }

  if (!pdfPath) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
        <p className="text-sm text-slate-600">Chưa có file PDF cho đề này.</p>
        <Link to="/exams" className="text-sm font-semibold text-teal-700 hover:underline">
          Quay lại danh sách
        </Link>
      </div>
    )
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="shrink-0 border-b border-slate-200 bg-white px-3 py-2 md:px-4">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2">
          <Link
            to="/exams"
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-sm text-slate-600 hover:bg-slate-100"
          >
            <ArrowLeft size={16} />
            Đề
          </Link>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-slate-900">
              {exam.title}
              <span className="ml-2 font-normal text-slate-500">{exam.code}</span>
            </p>
          </div>
          {audioPath && (
            <button
              type="button"
              onClick={handleAudio}
              className="inline-flex items-center gap-1.5 rounded-full bg-teal-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-teal-700"
            >
              {audioActive && isPlaying ? <Pause size={14} /> : <Play size={14} />}
              {audioActive && isPlaying ? 'Tạm dừng' : 'Nghe'}
            </button>
          )}
          <a
            href={exam.driveUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs text-slate-500 hover:text-teal-700"
          >
            Drive
            <ExternalLink size={12} />
          </a>
        </div>

        <div className="mx-auto mt-2 flex max-w-6xl gap-1 overflow-x-auto pb-1">
          {docs.map((d) => {
            const active = d.key === docKey
            return (
              <button
                key={d.key}
                type="button"
                onClick={() => onDocChange(d.key)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-teal-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {d.label}
              </button>
            )
          })}
        </div>
      </div>

      <div
        className={`min-h-0 flex-1 ${
          audioActive
            ? 'pb-[calc(var(--audio-bar-h)+env(safe-area-inset-bottom,0px))]'
            : ''
        }`}
      >
        <PdfDocumentProvider key={pdfPath} pdfPath={pdfPath} loadingLabel={`Đang mở ${exam.code}…`}>
          <ExamViewer page={page} onPageChange={onPageChange} />
        </PdfDocumentProvider>
      </div>
    </div>
  )
}
